"use client";

import { useRef } from "react";
import ArticleContent from "./ArticleContent";
import { articleColors, articleColorPattern } from "@/lib/article-colors";

const formats = [
  { label: "Paragraph", prefix: "" },
  { label: "Heading", prefix: "# " },
  { label: "Subheading", prefix: "## " },
  { label: "Bullet list", prefix: "- " },
  { label: "Numbered list", prefix: "1. " },
];

export default function ArticleEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const editor = useRef<HTMLTextAreaElement>(null);

  function updateLine(transform: (line: string) => string) {
    const input = editor.current;
    if (!input) return;

    const start = input.selectionStart === 0 ? 0 : value.lastIndexOf("\n", input.selectionStart - 1) + 1;
    const nextBreak = value.indexOf("\n", input.selectionStart);
    const end = nextBreak === -1 ? value.length : nextBreak;
    const line = transform(value.slice(start, end));
    onChange(value.slice(0, start) + line + value.slice(end));
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + line.length, start + line.length);
    });
  }

  function formatLine(prefix: string) {
    updateLine((line) => {
      const color = articleColorPattern.exec(line)?.[0] ?? "";
      const text = line.slice(color.length).replace(/^(?:#{1,2}|-|\d+\.)(?: |$)/, "");
      return color + prefix + text;
    });
  }

  return (
    <div className="md:col-span-2 space-y-2">
      <label htmlFor="article-content">Article content</label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Article formatting">
        {formats.map(({ label, prefix }) => (
          <button key={label} type="button" className="btn secondary" onClick={() => formatLine(prefix)}>
            {label}
          </button>
        ))}
        <label>
          Text color
          <select
            value=""
            onChange={(event) => {
              const color = event.target.value;
              updateLine((line) => {
                const text = line.replace(articleColorPattern, "");
                return color === "default" ? text : `[${color}] ${text}`;
              });
            }}
          >
            <option value="" disabled>Choose color</option>
            <option value="default">Default</option>
            {Object.entries(articleColors).map(([color, { label }]) => (
              <option key={color} value={color}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      <p id="article-content-help" className="text-sm">
        Place the cursor on a line to format it or change its color. Use the same list format on consecutive lines to group them.
      </p>
      <textarea
        id="article-content"
        aria-describedby="article-content-help"
        ref={editor}
        required
        rows={9}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value.trim() && (
        <details className="card">
          <summary className="cursor-pointer">Article preview</summary>
          <div className="mt-4"><ArticleContent content={value} /></div>
        </details>
      )}
    </div>
  );
}
