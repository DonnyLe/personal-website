"use client";

import Link from "next/link";

import { useNavigation } from "@/state/navigation";

export function ExperienceLink({ variant = "hero" }: { variant?: "hero" | "skip" }) {
  const id = variant === "skip" ? "skip-to-work" : "hero-experience";
  return (
    <Link
      href="/work#experience"
      id={id}
      className={variant === "skip" ? "skip-link" : "experience-link"}
      onNavigate={() => useNavigation.getState().enterWork(id)}
    >
      {variant === "skip" ? (
        "Skip to work"
      ) : (
        <>
          View experience <span aria-hidden="true">↗</span>
        </>
      )}
    </Link>
  );
}
