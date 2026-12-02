// ─────────────────────────────────────────────────────────────────────────────
// All editable portfolio content lives in this file.
//
// PLACEHOLDER convention: any field set to `null` (or an empty list) is a detail
// that hasn't been supplied yet. Each one is marked with a `// PLACEHOLDER` note.
// The public site hides unconfigured fields instead of showing dummy text.
//
// Text wrapped with `placeholder("…")` renders visibly on /work in a dashed
// style so you can see what still needs writing. Replace it with a plain string.
// ─────────────────────────────────────────────────────────────────────────────

import { placeholder } from "@/lib/placeholder";

export type Job = {
  company: string;
  role: string;
  location: string;
  /** Used for reverse-chronological sorting, "YYYY-MM". */
  start: string;
  dates: string;
  /** One concrete result, always visible. */
  result: string;
};

export type Project = {
  title: string;
  date: string | null;
  role: string;
  stack: string[];
  description: string;
  url: string | null;
};

export type Photo = { src: string; alt: string; caption: string; settings?: string };
export type Link = { label: string; href: string };

export const site = {
  name: "Donny Le",
  role: "Software engineer",
  tagline: "Software engineer building web products and data systems.",

  about: placeholder("A concise introduction: what you build, what you care about, and what you’re looking for next."), // PLACEHOLDER

  education: {
    // PLACEHOLDER
    school: placeholder("School"),
    degree: placeholder("Degree · concentration"),
    detail: placeholder("Minor · graduation date"),
  },

  /** Shown in the open notebook on the blanket. */
  notebook: {
    greeting: "Hi, I’m Donny.",
    body: "Hi, I’m Donny. I study computer science at Northeastern. At Notability, I worked on the live cursors you see when someone else is editing a note. I love that a tiny detail on screen can have a whole system behind it. Outside of work, I usually have a camera or a Rubik’s cube somewhere in my bag. My best solve is seven seconds.",
    link: "See my experience ↗",
  },

  parks: {
    day: {
      name: "Dolores Park",
      city: "San Francisco",
      region: "CA",
      short: "SF",
      image: "/parks/day.webp",
      alt: "The hillside lawn and palms of Dolores Park overlooking the San Francisco skyline.",
    },
    night: {
      name: "Brooklyn Bridge Park",
      city: "New York",
      region: "NY",
      short: "NYC",
      image: "/parks/night.webp",
      alt: "The illuminated Brooklyn Bridge above the East River and Lower Manhattan at night.",
    },
  },

  jobs: [
    {
      company: "Intuit",
      role: "Software Engineering Intern",
      location: "New York, NY",
      start: "2026-06",
      dates: "Jun–Sep 2026",
      result:
        "Worked across five or more services on the automated sales tax migration, enabling monetization for about 90,000 customers.",
    },
    {
      company: "Notability",
      role: "Web Engineering Co-op",
      location: "San Francisco, CA",
      start: "2026-01",
      dates: "Jan–May 2026",
      result:
        "Built WebSocket presence and live cursors for collaborative notes, with presence used by about 24,000 monthly users.",
    },
    {
      company: "Travelers",
      role: "Software Engineering Intern",
      location: "Hartford, CT",
      start: "2025-06",
      dates: "Jun–Aug 2025",
      result: "Built a test-authoring tool that reduced test creation time from three days to three hours.",
    },
    {
      company: "CarGurus",
      role: "Frontend Co-op",
      location: "Boston, MA",
      start: "2025-01",
      dates: "Jan–May 2025",
      result: "Shipped a buyer interstitial projected to generate about 8,800 additional leads annually.",
    },
  ] satisfies Job[] as Job[],

  projects: [
    // PLACEHOLDER: replace with real projects
    {
      title: placeholder("Project name"),
      date: placeholder("Season Year"),
      role: placeholder("Role"),
      stack: [placeholder("Stack")],
      description: placeholder("One or two sentences on what you built and why it mattered."),
      url: null,
    },
    {
      title: placeholder("Project name"),
      date: placeholder("Season Year"),
      role: placeholder("Role"),
      stack: [placeholder("Stack")],
      description: placeholder("One or two sentences on what you built and why it mattered."),
      url: null,
    },
  ] as Project[],

  // PLACEHOLDER: photos for the camera contact sheet and lightbox (files in public/photos/).
  photos: [] as Photo[],

  /** Passport stamps, tied to the work in each city. */
  trips: [
    { city: "Hartford", work: "Travelers", year: "2025" },
    { city: "Boston", work: "CarGurus", year: "2025" },
    { city: "San Francisco", work: "Notability", year: "2026" },
    { city: "New York", work: "Intuit", year: "2026" },
  ],

  books: {
    current: null as { title: string; author: string } | null, // PLACEHOLDER: current book
    shelf: [] as { title: string; author: string }[], // PLACEHOLDER: short shelf
  },

  films: [] as { title: string; year: string }[], // PLACEHOLDER: favorite films

  tennis: { line: null as string | null }, // PLACEHOLDER: a short personal line or stat

  cube: {
    bestSeconds: 7,
    timerUrl: null as string | null, // PLACEHOLDER: link to the cube timer
  },

  music: {
    nowPlaying: null as { title: string; artist: string; url: string | null } | null, // PLACEHOLDER
  },

  resume: null as string | null, // PLACEHOLDER: put a PDF in public/ and set e.g. "/donny-le-resume.pdf"

  contact: [] as Link[], // PLACEHOLDER: e.g. { label: "GitHub", href: "https://github.com/…" }
};

/** Jobs sorted newest first, regardless of their order above. */
export const jobsByRecency = [...site.jobs].sort((a, b) => b.start.localeCompare(a.start));
