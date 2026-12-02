"use client";

import { useEffect, useRef, useState } from "react";

export type Command = { id: string; label: string };

export function CommandPalette({ commands, onChoose }: { commands: Command[]; onChoose: (id: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [shortcut, setShortcut] = useState("⌘K");

  const open = () => {
    setQuery("");
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("Ctrl K");
    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else {
        setQuery("");
        dialog.current?.showModal();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const matches = commands.filter((command) => command.label.toLowerCase().includes(query.trim().toLowerCase()));

  function choose(id: string) {
    close();
    onChoose(id);
  }

  function moveFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".command-option"));
    if (!options.length) return;
    const index = options.findIndex((option) => option === document.activeElement);
    const next = event.key === "ArrowDown" ? index + 1 : index < 0 ? options.length - 1 : index - 1;
    options[(next + options.length) % options.length].focus();
  }

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation commands"
        aria-haspopup="dialog"
        className="command-trigger"
        onClick={open}
      >
        {shortcut}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="commands-heading"
        className="palette"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="palette-inner" onKeyDown={moveFocus}>
          <div className="flex items-center justify-between gap-4">
            <h2 id="commands-heading">Go to</h2>
            <button className="palette-close" aria-label="Close navigation commands" onClick={close}>
              Esc
            </button>
          </div>
          <input
            type="search"
            aria-label="Search destinations"
            placeholder="Search destinations…"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches.length) choose(matches[0].id);
            }}
          />
          {matches.map((command) => (
            <button key={command.id} type="button" className="command-option" onClick={() => choose(command.id)}>
              {command.label}
            </button>
          ))}
          {!matches.length && <p role="status">No matching destinations.</p>}
        </div>
      </dialog>
    </>
  );
}
