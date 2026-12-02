"use client";

import Link from "next/link";
import { useNavigation } from "@/lib/navigation";

/** Plain HTML link to /work#experience that also records where the visitor left from. */
export function ParkLink({ skip = false }: { skip?: boolean }) {
  const id = skip ? "skip-to-work" : "hero-experience";
  return <Link href="/work#experience" id={id} className={skip ? "skip-link" : "experience-link"}
    onNavigate={() => useNavigation.getState().enterWork(id)}>
    {skip ? "Skip to work" : <>View experience <span aria-hidden="true">↗</span></>}
  </Link>;
}
