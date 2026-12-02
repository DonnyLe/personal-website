"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigation } from "@/lib/navigation";
import { FrameCounter } from "./FrameCounter";

const sections = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
];

function goToSection(id: string) {
  history.replaceState({ ...history.state }, "", "/work#" + id);
  const target = document.getElementById(id);
  target?.scrollIntoView();
  target?.focus({ preventScroll: true });
}

export function WorkControls() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [shortcut, setShortcut] = useState("⌘K");
  const leave = useNavigation(state => state.back);

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("Ctrl K");
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const panel = dialog.current;
        if (panel?.open) panel.close();
        else { setQuery(""); panel?.showModal(); }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const actions = [...sections, { id: "park", label: "Back to the park" }]
    .filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase()));

  function choose(id: string) {
    dialog.current?.close();
    if (id === "park") leave();
    else goToSection(id);
  }

  return <>
    <header className="work-header">
      <a className="back-link" href="/#hero" onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); leave();
      }}><span aria-hidden="true">←</span> Back to the park</a>
      <nav aria-label="Work sections" className="work-nav">
        {sections.map(item => <a key={item.id} href={"#" + item.id} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); goToSection(item.id);
        }}>{item.label}</a>)}
      </nav>
      <div className="flex items-center gap-5">
        <FrameCounter view="work" />
        <button type="button" aria-label="Open navigation commands" aria-haspopup="dialog" className="command-trigger"
          onClick={() => { setQuery(""); dialog.current?.showModal(); }}>{shortcut}</button>
      </div>
    </header>
    <dialog ref={dialog} aria-labelledby="commands-heading" className="palette"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="palette-inner" onKeyDown={event => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".command-option"));
        if (!buttons.length) return;
        const index = buttons.findIndex(button => button === document.activeElement);
        const next = event.key === "ArrowDown" ? index + 1 : index < 0 ? buttons.length - 1 : index - 1;
        buttons[(next + buttons.length) % buttons.length].focus();
      }}>
        <div className="flex items-center justify-between gap-4">
          <h2 id="commands-heading">Go to</h2>
          <button className="palette-close" aria-label="Close navigation commands" onClick={() => dialog.current?.close()}>Esc</button>
        </div>
        <input type="search" aria-label="Search destinations" placeholder="Search destinations…"
          autoFocus value={query} onChange={event => setQuery(event.target.value)}
          onKeyDown={event => { if (event.key === "Enter" && actions.length) choose(actions[0].id); }} />
        {actions.map(item => <button key={item.id} type="button" className="command-option"
          onClick={() => choose(item.id)}>{item.label}</button>)}
        {!actions.length && <p role="status">No matching destinations.</p>}
      </div>
    </dialog>
  </>;
}
