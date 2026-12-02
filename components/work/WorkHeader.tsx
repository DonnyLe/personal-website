"use client";

import Link from "next/link";

import { CommandPalette } from "@/components/ui/CommandPalette";
import { FrameCounter } from "@/components/ui/FrameCounter";
import { useNavigation } from "@/state/navigation";

const sections = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
];

const PARK = "park";

function isPlainClick(event: React.MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

// Section jumps replace the entry so they don't fill Back with scroll positions.
function goToSection(id: string) {
  history.replaceState({ ...history.state }, "", "/work#" + id);
  const target = document.getElementById(id);
  target?.scrollIntoView();
  target?.focus({ preventScroll: true });
}

export function WorkHeader() {
  const back = useNavigation((state) => state.back);

  return (
    <header className="work-header">
      <Link
        className="back-link"
        href="/#hero"
        onClick={(event) => {
          if (!isPlainClick(event)) return;
          event.preventDefault();
          back();
        }}
      >
        <span aria-hidden="true">←</span> Back to the park
      </Link>
      <nav aria-label="Work sections" className="work-nav">
        {sections.map((section) => (
          <a
            key={section.id}
            href={"#" + section.id}
            onClick={(event) => {
              if (!isPlainClick(event)) return;
              event.preventDefault();
              goToSection(section.id);
            }}
          >
            {section.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-5">
        <FrameCounter view="work" />
        <CommandPalette
          commands={[...sections, { id: PARK, label: "Back to the park" }]}
          onChoose={(id) => (id === PARK ? back() : goToSection(id))}
        />
      </div>
    </header>
  );
}
