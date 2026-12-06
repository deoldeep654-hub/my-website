import React from "react";

function renderInline(text: string): React.ReactNode[] {
  // Handle **bold** and *italic* cleanly
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#0F172A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  function flushList(keyBase: number) {
    if (!listItems) return;
    if (listItems.ordered) {
      elements.push(
        <ol key={`ol-${keyBase}`}>
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul key={`ul-${keyBase}`}>
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = null;
  }

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    if (line === "---") {
      flushList(index);
      elements.push(<hr key={`hr-${index}`} />);
      return;
    }

    if (line.startsWith("## ")) {
      flushList(index);
      elements.push(<h2 key={`h2-${index}`}>{renderInline(line.slice(3))}</h2>);
      return;
    }

    if (line.startsWith("### ")) {
      flushList(index);
      elements.push(<h3 key={`h3-${index}`}>{renderInline(line.slice(4))}</h3>);
      return;
    }

    if (line.startsWith("> ")) {
      flushList(index);
      elements.push(
        <blockquote key={`bq-${index}`}>{renderInline(line.slice(2))}</blockquote>
      );
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!listItems || listItems.ordered) {
        flushList(index);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(line.slice(2));
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(index);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(index);
    elements.push(<p key={`p-${index}`}>{renderInline(line)}</p>);
  });

  flushList(lines.length);

  return <div className="editorial-body">{elements}</div>;
}
