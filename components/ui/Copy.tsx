import { isPlaceholder, unmark } from "@/lib/placeholder";

export function Copy({ text }: { text: string }) {
  if (!isPlaceholder(text)) return <>{text}</>;
  return (
    <span className="placeholder" title="Placeholder: edit content/site.ts">
      {unmark(text)}
    </span>
  );
}
