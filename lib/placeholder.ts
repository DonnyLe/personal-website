const MARK = "⁣";

export const placeholder = (hint: string) => MARK + hint;
export const isPlaceholder = (text: string | null | undefined) => !!text?.startsWith(MARK);
export const unmark = (text: string) => text.replace(MARK, "");
