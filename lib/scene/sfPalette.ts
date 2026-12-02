// Dolores Park at golden hour, after the reference photo: peach and coral sky over pale blue, the park
// already in cool shade while downtown still catches gold. No purple anywhere, so the pink-to-blue sky
// passes through cream rather than lavender.

export const sfPalette = {
  sky: {
    horizon: "#f2d2bd",
    glow: "#f0ae98",
    mid: "#f1d9c6",
    top: "#b4c9da",
    zenith: "#8fb0cd",
    cloud: "#f4b9a4",
    wisp: "#f8e9dc",
  },
  haze: "#e4d6c9",
  light: {
    sun: "#ffc99c",
    sky: "#c9d7e2",
    ground: "#4d6b37",
    rim: "#ffe2c4",
  },
  hills: { near: "#909eaa", far: "#aab3ba" },

  stone: ["#d3c4aa", "#c6b79c", "#bcae96", "#dccdb3", "#c4b8a3"],
  glass: { low: "#5d717c", high: "#a9bac2" },
  goldGlass: { low: "#bf8a3e", high: "#f6cd82" },
  glassBase: "#8d9ea8",
  goldBase: "#d2a965",
  darkStone: "#4b443f",
  darkGlass: { low: "#3e4b50", high: "#7c8f93" },
  salesforce: "#e6d6c0",

  house: ["#f1e8d4", "#f4efe4", "#e8d8b9", "#ddd0b4", "#eadcc0", "#d9dec9", "#e9cfae", "#cbd8d4", "#dfc89e"],
  houseGlass: { low: "#4f666c", high: "#93a9ab" },
  cityGround: "#8f9c80",

  grass: {
    shadow: "#2c4a1d",
    base: "#4a7d22",
    sage: "#578d27",
    olive: "#62852a",
    light: "#78a833",
    tip: "#90b843",
  },
  path: "#ddd2b9",
  street: "#8c8f86",

  foliage: ["#2b3d22", "#364b27", "#45592d", "#5a6c36"],
  frond: ["#3e5626", "#4c652b", "#5d7533", "#7d8a3f"],
  deadFrond: "#9a8458",
  trunk: "#8b7455",
  palmTrunk: "#9a8565",

  tower: { stone: "#eddcbc", trim: "#d8c29b", dome: "#c4895a", shadow: "#4d4c46" },
  roofTile: "#b97a55",
  coral: "#d9644a",
  concrete: "#c9c2b2",

  muni: { body: "#cfd2cc", band: "#2f3b40", roof: "#9da2a0", stripe: "#3a4a52" },
  cars: ["#e9e7e1", "#3a4248", "#8f9ba1", "#6f7f6a", "#b9ae96", "#2e3236"],

  skin: ["#efcfae", "#d7a77c", "#b9845a", "#8f5f3d", "#f3d9bf"],
  hair: ["#2a2420", "#4a3726", "#7c5e3e", "#1d1d1d", "#a7865a"],
  clothes: [
    "#2e3d4f",
    "#3a3a38",
    "#e9dfc8",
    "#8ea07a",
    "#a35d3b",
    "#c69a45",
    "#5d7891",
    "#23252a",
    "#f1efe8",
    "#6c7c5a",
  ],
  bottoms: ["#2e3d4f", "#3a3a38", "#5d7891", "#23252a", "#e9dfc8", "#6c7c5a"],
  blanket: ["#2f4d63", "#3d6b6a", "#c9a24f", "#e8e1d0", "#5a6f45"],
  blanketStripe: "#f2ece0",
  shadow: "#24402f",
} as const;
