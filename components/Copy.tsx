import { isPlaceholder, unmark } from "@/content/site";

/** Renders site.ts text, styling unfilled `placeholder(...)` values visibly. */
export function Copy({ text }: { text: string }) {
  if (!isPlaceholder(text)) return <>{text}</>;
  return <span className="placeholder" title="Placeholder: edit content/site.ts">{unmark(text)}</span>;
}
