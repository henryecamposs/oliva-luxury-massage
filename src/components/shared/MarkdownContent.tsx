// Fecha y hora: 2026-12-19 15:59:00-04:00
// Renderizador seguro de Markdown ligero a elementos React (sin innerHTML).
import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-olive-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function MarkdownContent({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyBase}`} className="list-disc pl-6 space-y-2 text-[15.5px] leading-relaxed text-olive-600">
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
      return;
    }
    flushList(idx);
    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${idx}`} className="font-serif text-xl font-semibold text-olive-900 pt-3">
          {line.slice(4)}
        </h3>
      );
      return;
    }
    if (line.startsWith('## ')) {
      blocks.push(
        <h2 key={`h2-${idx}`} className="font-serif text-2xl font-semibold text-olive-900 pt-4">
          {line.slice(3)}
        </h2>
      );
      return;
    }
    blocks.push(
      <p key={`p-${idx}`} className="text-[15.5px] leading-[1.75] text-olive-600">
        {renderInline(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-4">{blocks}</div>;
}
