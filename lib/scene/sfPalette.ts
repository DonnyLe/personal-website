// Dolores Park by day: cream-to-pale-blue sky, saturated sage and olive grass, warm stone buildings,
// cool teal shadows and one coral accent (the footbridge). No purple anywhere.

export const sfPalette = {
  sky: {
    horizon: "#efe8d2",
    glow: "#f3dcbb",
    mid: "#dce6dc",
    top: "#b7d2df",
    zenith: "#93bad3",
    cloud: "#fbf3e2",
  },
  haze: "#e2e5d8",
  light: {
    sun: "#fff0d4",
    sky: "#d4e6ec",
    ground: "#5f8a70",
    rim: "#fff4d8",
  },
  hills: { near: "#a9bdbf", far: "#c0cdca" },

  stone: ["#eadbbd", "#e3cfa9", "#d9c39c", "#efe3c9", "#e6d5b5"],
  glass: { low: "#7e9aa3", high: "#c9dadb" },
  goldGlass: { low: "#c99a52", high: "#f4d79a" },
  glassBase: "#a8bcbd",
  goldBase: "#dcc08a",
  darkStone: "#5d4f44",
  darkGlass: { low: "#3e4b50", high: "#7c8f93" },
  salesforce: "#ece4d2",

  house: ["#f1e8d4", "#f4efe4", "#e8d8b9", "#ddd0b4", "#eadcc0", "#d9dec9", "#e9cfae", "#cbd8d4", "#dfc89e"],
  houseGlass: { low: "#4f666c", high: "#93a9ab" },
  cityGround: "#8f9c80",

  grass: {
    shadow: "#3d5a24",
    base: "#5f8a2c",
    sage: "#7f9f45",
    olive: "#8a9a3a",
    light: "#a9c457",
    tip: "#cbdb72",
  },
  path: "#ddd2b9",
  street: "#8c8f86",

  foliage: ["#3c5b2b", "#4a6b2f", "#58793a", "#6d8b3f"],
  frond: ["#4e6f2f", "#5d7f36", "#6b8c3c", "#7b9944"],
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
