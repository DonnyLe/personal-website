"use client";

import Link from "next/link";

import { useNavigation } from "@/state/navigation";

const variants = {
  hero: { id: "hero-experience", className: "experience-link", label: "View experience" },
  loader: { id: "loader-experience", className: "experience-link loader-link", label: "View experience" },
  skip: { id: "skip-to-work", className: "skip-link", label: "Skip to work" },
} as const;

/** The one-click recruiter path to /work#experience. Plain HTML, so it works before any 3D loads. */
export function ExperienceLink({ variant = "hero" }: { variant?: keyof typeof variants }) {
  const { id, className, label } = variants[variant];
  return (
    <Link
      href="/work#experience"
      id={id}
      className={className}
      onNavigate={() => useNavigation.getState().enterWork(id)}
    >
      {label}
      {variant !== "skip" && <span aria-hidden="true"> ↗</span>}
    </Link>
  );
}
