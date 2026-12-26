import { articleColors, articleColorPattern } from "@/lib/article-colors";

type ArticleLine = {
  kind: "paragraph" | "heading" | "subheading" | "bullet" | "numbered";
  text: string;
  colorClass?: string;
};

function parseLine(line: string): ArticleLine {
  const color = articleColorPattern.exec(line);
  const content = color ? line.slice(color[0].length) : line;
  const colorClass = color ? articleColors[color[1] as keyof typeof articleColors].className : undefined;
  const marker = /^(#{1,2}|-|\d+\.) (.+)$/.exec(content);
  if (!marker) return { kind: "paragraph", text: content, colorClass };

  const [, prefix, text] = marker;
  if (prefix === "#") return { kind: "heading", text, colorClass };
  if (prefix === "##") return { kind: "subheading", text, colorClass };
  return { kind: prefix === "-" ? "bullet" : "numbered", text, colorClass };
}

export default function ArticleContent({ content }: { content: string }) {
  const blocks: ArticleLine[][] = [];
  let currentBlock: ArticleLine[] | undefined;

  for (const sourceLine of content.split(/\r?\n/)) {
    if (!sourceLine.trim()) {
      currentBlock = undefined;
      continue;
    }

    const line = parseLine(sourceLine);
    const isHeading = line.kind === "heading" || line.kind === "subheading";
    if (isHeading || currentBlock?.[0].kind !== line.kind) {
      currentBlock = [];
      blocks.push(currentBlock);
    }
    currentBlock?.push(line);
  }

  return (
    <div className="space-y-4 break-words">
      {blocks.map((block, index) => {
        const [first] = block;
        if (first.kind === "heading" || first.kind === "subheading") {
          const Heading = first.kind === "heading" ? "h2" : "h3";
          const size = first.kind === "heading" ? "text-2xl font-bold" : "text-xl font-semibold";
          return <Heading key={index} className={`${size} ${first.colorClass ?? ""}`}>{first.text}</Heading>;
        }

        if (first.kind === "bullet" || first.kind === "numbered") {
          const List = first.kind === "bullet" ? "ul" : "ol";
          return (
            <List key={index} className={List === "ul" ? "list-disc pl-6" : "list-decimal pl-6"}>
              {block.map((line, position) => (
                <li key={position} className={line.colorClass}>{line.text}</li>
              ))}
            </List>
          );
        }

        return (
          <p key={index} className="whitespace-pre-line">
            {block.map((line, position) => (
              <span key={position} className={line.colorClass}>
                {position > 0 && "\n"}{line.text}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
