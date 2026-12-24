"""Извлечение вопросов из DOCX в src/data/questions.json.

Формат документа: один абзац = один вопрос. Жирный run — «N. текст вопроса»,
далее через разрывы строк (<w:br/>) идут варианты «A) … E)».
По правилу набора правильным всегда является вариант А (первый).
Блоки: по 50 вопросов подряд (в документе явных блоков нет).

Запуск:  python3 extract_questions.py <файл.docx> [src/data/questions.json]
"""
import json, re, sys, zipfile
from lxml import etree

W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
w = lambda t: '{%s}%s' % (W, t)
BLOCK_SIZE = 50
LETTERS = 'abcde'
SRC_LABELS = 'ABCDE'

src = sys.argv[1] if len(sys.argv) > 1 else 'source.docx'
dst = sys.argv[2] if len(sys.argv) > 2 else 'src/data/questions.json'

esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')  # RichText раскодирует обратно

body = etree.fromstring(zipfile.ZipFile(src).read('word/document.xml')).find(w('body'))
issues = []
qs = []
for pi, p in enumerate(body.findall(w('p')), 1):
    # разбиваем абзац на строки по <w:br/>
    lines, cur = [], ''
    for r in p.findall(w('r')):
        for ch in r:
            if ch.tag == w('t'): cur += ch.text or ''
            elif ch.tag == w('tab'): cur += ' '
            elif ch.tag == w('br'): lines.append(cur); cur = ''
    lines.append(cur)
    lines = [re.sub(r'[\s\u00a0]+', ' ', l).strip() for l in lines]
    lines = [l for l in lines if l]
    if not lines: continue
    m = re.match(r'^(\d+)\.\s*(.+)$', lines[0])
    if not m:
        issues.append((pi, 'нет номера вопроса', lines[0][:60])); continue
    num, qtext = int(m.group(1)), m.group(2)
    opts = []
    for l in lines[1:]:
        mo = re.match(r'^([A-EА-Е])\)\s*(.*)$', l)   # латиница и кириллица
        if mo: opts.append((mo.group(1), mo.group(2).strip()))
        else: issues.append((num, 'строка без метки варианта', l[:60]))
    qs.append(dict(num=num, question=qtext, opts=opts))

# ---- проверки
if [q['num'] for q in qs] != list(range(1, len(qs) + 1)):
    issues.append((0, 'нумерация не последовательна', None))
for q in qs:
    n = q['num']
    labels = [o[0] for o in q['opts']]
    if labels != list(SRC_LABELS): issues.append((n, 'метки вариантов', labels))
    for l, t in q['opts']:
        if not t: issues.append((n, 'пустой вариант', l))
    if not q['question']: issues.append((n, 'пустой вопрос', None))
    ts = [t for _, t in q['opts']]
    if len(set(ts)) != len(ts): issues.append((n, 'повторяющиеся тексты вариантов', ts))
print('вопросов:', len(qs), '| проблем:', len(issues))
for i in issues: print('  ', i)

data = []
for q in qs:
    n = q['num']
    data.append(dict(
        id=n, blockId=(n - 1) // BLOCK_SIZE + 1, question=esc(q['question']),
        answers=[dict(id='q%d-%s' % (n, LETTERS[k]), text=esc(t)) for k, (_, t) in enumerate(q['opts'])],
        correctAnswerId='q%d-a' % n,   # правило набора: правильный — всегда вариант А
    ))
json.dump(data, open(dst, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('записано в', dst)
