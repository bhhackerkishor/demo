import React from "react";

interface MarkdownProps {
  content: string;
}

export function Markdown({ content }: MarkdownProps) {
  if (!content) return null;

  // Split text by lines to parse structures
  const lines = content.split("\n");

  const renderedNodes = lines.map((line, index) => {
    const trimmed = line.trim();

    // 1. Heading 1 (e.g. "# Heading")
    if (trimmed.startsWith("# ")) {
      return (
        <h1 key={index} className="text-xl sm:text-2xl font-extrabold text-white mt-6 mb-3 border-b border-white/5 pb-2">
          {parseInlineFormatting(trimmed.substring(2))}
        </h1>
      );
    }

    // 2. Heading 2 (e.g. "## Heading")
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={index} className="text-lg sm:text-xl font-bold text-white mt-5 mb-2.5">
          {parseInlineFormatting(trimmed.substring(3))}
        </h2>
      );
    }

    // 3. Heading 3 (e.g. "### Heading")
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={index} className="text-md sm:text-lg font-semibold text-primary mt-4 mb-2">
          {parseInlineFormatting(trimmed.substring(4))}
        </h3>
      );
    }

    // 4. Bullet Points (e.g. "* bullet" or "- bullet")
    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      return (
        <ul key={index} className="list-disc pl-5 space-y-1 my-1.5 text-xs sm:text-sm text-space-text">
          <li>{parseInlineFormatting(trimmed.substring(2))}</li>
        </ul>
      );
    }

    // 5. Code Block (e.g. "```js ... ```" - simple block handler)
    if (trimmed.startsWith("```")) {
      return null; // For simplicity in line-by-line, we prune raw backticks or render container below
    }

    // Empty lines
    if (trimmed.length === 0) {
      return <div key={index} className="h-2" />;
    }

    // Default Paragraph rendering
    return (
      <p key={index} className="text-xs sm:text-sm text-space-text leading-relaxed my-2">
        {parseInlineFormatting(trimmed)}
      </p>
    );
  });

  return <div className="markdown-body select-text">{renderedNodes}</div>;
}

/**
 * Parses inline formatting like **bold** and `code` inside strings
 */
function parseInlineFormatting(text: string): React.ReactNode[] {
  // Regex to match bold (**text**) and code (`code`)
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  const parts = text.split(regex);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-extrabold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-xs text-primary shadow-[0_0_8px_rgba(6,182,212,0.1)]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
export default Markdown;
