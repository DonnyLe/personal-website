"use client";

import { create } from "zustand";

import { type City, fallbackOf, isParkView, type ParkView, resolveBuilt, type View } from "@/lib/views";

/**
 * The single view-state machine.
 *
 * The URL is authoritative for the resting view. Each history entry carries a
 * `park` record saying which view it shows, which view pushed it in this tab
 * (`from`), and which element to refocus when the visitor comes back to it.
 * That provenance survives refresh and Forward, so Back always knows whether
 * to step back through history or fall back to a sensible parent view.
 */
type Entry = { view: View; from: View | null; focus?: string };
type Transition = { from: View; to: View; direction: "forward" | "back" };
type SyncReason = "load" | "pop";

type Navigation = {
  view: View;
  /** The view this resting view was entered from in this tab, or null for a direct link. */
  from: View | null;
  /** Set while a view change is in flight. Later phases animate during it. */
  transition: Transition | null;
  city: City;
  sound: boolean;
  /** Registered by NavigationSync so the store can do soft cross-route navigation. */
  navigate: ((href: string) => void) | null;

  open: (view: ParkView, trigger?: string) => void;
  enterWork: (trigger: string) => void;
  back: () => void;
  sync: (reason: SyncReason) => void;
  setCity: (city: City) => void;
  toggleSound: () => void;
};

let pendingWork: { from: View } | null = null;

function readEntry(): Entry | null {
  const park = history.state?.park;
  return park && typeof park.view === "string" ? park : null;
}

function writeEntry(entry: Entry, url?: string) {
  history.replaceState({ ...history.state, park: entry }, "", url);
}

/** Remember which control the visitor used to leave, so returning can refocus it. */
function rememberFocus(trigger: string | undefined) {
  const entry = readEntry();
  if (entry && trigger) writeEntry({ ...entry, focus: trigger });
}

function restoreFocus(id: string | undefined) {
  if (!id) return;
  requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
}

export const useNavigation = create<Navigation>((set, get) => ({
  view: "hero",
  from: null,
  transition: null,
  // Matches server HTML; NavigationSync adopts the pre-paint <html data-city> after hydration.
  city: "day",
  sound: false,
  navigate: null,

  open(view, trigger) {
    const { view: current, transition } = get();
    const target = resolveBuilt(view);
    if (transition || current === target || current === "work") return;
    rememberFocus(trigger);
    history.pushState({ park: { view: target, from: current } satisfies Entry }, "", "/#" + target);
    set({ view: target, from: current, transition: { from: current, to: target, direction: "forward" } });
    // Phase 1 has no animation yet; later phases clear this when the timeline completes.
    set({ transition: null });
  },

  // Called from the "View experience" links just before Next pushes /work.
  enterWork(trigger) {
    const { view, transition } = get();
    if (view === "work" || transition) return;
    rememberFocus(trigger);
    pendingWork = { from: view };
    set({ transition: { from: view, to: "work", direction: "forward" } });
  },

  back() {
    const { view, from, transition, navigate } = get();
    if (transition) return;
    const target = from ?? fallbackOf(view);
    if (!target) return;
    set({ transition: { from: view, to: target, direction: "back" } });
    if (from) {
      // We pushed this entry ourselves, so the previous entry is the origin.
      history.back();
      return;
    }
    // Direct link: replace this entry with the fallback instead of leaving the site.
    if (view === "work") {
      if (navigate) navigate("/#" + target);
      else location.replace("/#" + target);
    } else {
      writeEntry({ view: target, from: null }, "/#" + target);
      set({ view: target, from: null, transition: null });
    }
  },

  sync(reason) {
    const entry = readEntry();
    if (location.pathname.replace(/\/$/, "") === "/work") {
      let next = entry;
      if (!next || next.view !== "work") {
        next = { view: "work", from: pendingWork?.from ?? null };
        writeEntry(next);
      }
      pendingWork = null;
      set({ view: "work", from: next.from, transition: null });
      return;
    }

    const hash = location.hash.slice(1);
    const requested: ParkView = isParkView(hash) ? hash : "hero";
    const view = resolveBuilt(requested);
    let next = entry;
    if (!next || next.view !== view || hash !== view) {
      next = { view, from: next?.view === view ? next.from : null, focus: next?.focus };
      writeEntry(next, "/#" + view);
    }
    pendingWork = null;
    set({ view, from: next.from, transition: null });
    if (reason === "pop") restoreFocus(next.focus);
  },

  setCity(city) {
    document.documentElement.dataset.city = city;
    try {
      sessionStorage.setItem("city", city);
    } catch {}
    set({ city });
  },

  toggleSound() {
    set((state) => ({ sound: !state.sound }));
  },
}));
