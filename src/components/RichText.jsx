import { Fragment } from 'react';

const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Текст из базы содержит только разметку <sub>/<sup> (остальные < > & экранированы). Рендерим без dangerouslySetInnerHTML. */
export default function RichText({ text }) {
  let mode = null;
  return (
    <>
      {String(text)
        .split(/(<\/?su[bp]>)/)
        .map((part, i) => {
          if (part === '<sub>') { mode = 'sub'; return null; }
          if (part === '<sup>') { mode = 'sup'; return null; }
          if (part === '</sub>' || part === '</sup>') { mode = null; return null; }
          const t = decode(part);
          if (!t) return null;
          if (mode === 'sub') return <sub key={i}>{t}</sub>;
          if (mode === 'sup') return <sup key={i}>{t}</sup>;
          return <Fragment key={i}>{t}</Fragment>;
        })}
    </>
  );
}
