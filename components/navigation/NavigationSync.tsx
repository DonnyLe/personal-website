"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useNavigation } from "@/state/navigation";

/** Keeps the view-state machine in step with the URL, Back/Forward, and Esc. */
export function NavigationSync() {
  const pathname = usePathname();
  const router = useRouter();
  const loaded = useRef(false);

  useEffect(() => {
    useNavigation.setState({
      navigate: (href) => router.replace(href),
      city: document.documentElement.dataset.city === "night" ? "night" : "day",
    });
  }, [router]);

  useEffect(() => {
    const { sync } = useNavigation.getState();
    sync(loaded.current ? "pop" : "load");
    loaded.current = true;
    // Next restores the route on popstate. Wait a frame so its DOM commits first.
    let id = 0;
    const restore = () => {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => sync("pop"));
    };
    window.addEventListener("popstate", restore);
    window.addEventListener("pageshow", restore);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      const { view, back } = useNavigation.getState();
      if (view === "hero") return;
      event.preventDefault();
      back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}
