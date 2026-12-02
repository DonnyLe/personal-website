// Dolores Park, looking northeast from the top of the park. Coordinates are pixels in the 2000×1500
// reference photo (see heroFrame.ts). Distant elements are sized from the photo; park elements use
// real sizes in metres.

export type BuildingKind = "box" | "setback" | "crowned" | "salesforce" | "pyramid" | "slant" | "ribbed";
export type FacadeKind = "stone" | "glass" | "gold" | "dark";

export type SkylineBuilding = {
  px: number;
  /** Width in photo pixels. */
  width: number;
  /** Roof (or spire tip) height in photo pixels. */
  top: number;
  distance: number;
  kind: BuildingKind;
  facade: FacadeKind;
  note?: string;
};

/** Hidden behind the neighborhood rooftops. */
export const SKYLINE_BASE_PY = 800;

export const skyline: SkylineBuilding[] = [
  // Civic Center and Van Ness, far left.
  { px: 58, width: 22, top: 712, distance: 8200, kind: "box", facade: "stone" },
  { px: 94, width: 26, top: 700, distance: 8300, kind: "setback", facade: "glass" },
  { px: 128, width: 18, top: 718, distance: 8400, kind: "box", facade: "stone" },
  { px: 172, width: 20, top: 712, distance: 8400, kind: "crowned", facade: "stone" },
  { px: 204, width: 14, top: 724, distance: 8300, kind: "box", facade: "stone" },
  { px: 232, width: 24, top: 706, distance: 8500, kind: "setback", facade: "stone" },
  // Mid-Market.
  { px: 410, width: 14, top: 722, distance: 8800, kind: "box", facade: "stone" },
  { px: 445, width: 12, top: 728, distance: 8800, kind: "box", facade: "glass" },
  { px: 478, width: 16, top: 716, distance: 8900, kind: "crowned", facade: "stone" },
  { px: 522, width: 30, top: 732, distance: 9000, kind: "box", facade: "stone" },
  { px: 575, width: 40, top: 735, distance: 9000, kind: "setback", facade: "stone" },
  { px: 615, width: 18, top: 726, distance: 9100, kind: "box", facade: "glass" },
  { px: 648, width: 34, top: 700, distance: 9200, kind: "slant", facade: "dark", note: "10 Van Ness" },
  { px: 690, width: 18, top: 722, distance: 9400, kind: "box", facade: "stone" },
  { px: 722, width: 40, top: 716, distance: 9500, kind: "setback", facade: "stone" },
  // Financial District.
  { px: 760, width: 22, top: 708, distance: 9700, kind: "box", facade: "gold" },
  { px: 793, width: 24, top: 694, distance: 9800, kind: "crowned", facade: "glass" },
  { px: 818, width: 15, top: 704, distance: 10200, kind: "pyramid", facade: "stone", note: "Transamerica Pyramid" },
  { px: 845, width: 20, top: 722, distance: 9900, kind: "box", facade: "stone" },
  { px: 885, width: 30, top: 698, distance: 10000, kind: "ribbed", facade: "dark", note: "555 California" },
  { px: 915, width: 16, top: 726, distance: 10100, kind: "box", facade: "glass" },
  { px: 940, width: 22, top: 718, distance: 10100, kind: "crowned", facade: "stone" },
  { px: 968, width: 18, top: 728, distance: 10200, kind: "box", facade: "gold" },
  { px: 995, width: 24, top: 716, distance: 10200, kind: "setback", facade: "glass" },
  { px: 1025, width: 18, top: 726, distance: 10300, kind: "box", facade: "stone" },
  { px: 1052, width: 30, top: 730, distance: 10100, kind: "box", facade: "glass" },
  { px: 1070, width: 18, top: 738, distance: 9900, kind: "box", facade: "gold" },
  // Transbay and Rincon Hill.
  { px: 1090, width: 30, top: 678, distance: 10000, kind: "salesforce", facade: "glass", note: "Salesforce Tower" },
  { px: 1126, width: 24, top: 710, distance: 10100, kind: "slant", facade: "gold", note: "181 Fremont" },
  { px: 1150, width: 14, top: 728, distance: 10100, kind: "box", facade: "glass" },
  { px: 1172, width: 16, top: 722, distance: 10200, kind: "box", facade: "stone" },
  { px: 1190, width: 22, top: 718, distance: 10200, kind: "crowned", facade: "gold", note: "Millennium Tower" },
  { px: 1220, width: 14, top: 734, distance: 10300, kind: "box", facade: "glass" },
  { px: 1246, width: 16, top: 730, distance: 10300, kind: "box", facade: "stone" },
  { px: 1263, width: 12, top: 738, distance: 10300, kind: "box", facade: "glass" },
  { px: 1283, width: 20, top: 712, distance: 10400, kind: "crowned", facade: "glass", note: "One Rincon Hill" },
  { px: 1302, width: 10, top: 740, distance: 10400, kind: "box", facade: "stone" },
];

/** East Bay hills, right of downtown, as a silhouette profile. */
export const hills: [px: number, py: number][] = [
  [1270, 768],
  [1320, 752],
  [1380, 745],
  [1440, 741],
  [1500, 748],
  [1560, 737],
  [1620, 741],
  [1700, 746],
  [1780, 742],
  [1860, 745],
  [1960, 749],
  [2100, 746],
  [2300, 752],
  [2500, 755],
];

export type PalmSpec = { px: number; py: number; kind: "canary" | "fan"; height: number };

export const palms: PalmSpec[] = [
  { px: 400, py: 868, kind: "fan", height: 17 },
  { px: 545, py: 905, kind: "canary", height: 16 },
  { px: 640, py: 905, kind: "canary", height: 13 },
  { px: 480, py: 1000, kind: "canary", height: 11 },
  { px: 560, py: 985, kind: "canary", height: 11.5 },
  { px: 610, py: 962, kind: "canary", height: 12 },
  { px: 665, py: 1000, kind: "canary", height: 10.5 },
  { px: 700, py: 990, kind: "canary", height: 11 },
  { px: 728, py: 1004, kind: "canary", height: 10 },
  { px: 860, py: 1002, kind: "canary", height: 11 },
  { px: 880, py: 952, kind: "canary", height: 16 },
  { px: 905, py: 1048, kind: "canary", height: 12 },
  { px: 985, py: 1052, kind: "canary", height: 11.5 },
  { px: 1022, py: 1000, kind: "canary", height: 13 },
  { px: 1092, py: 1068, kind: "canary", height: 11 },
  { px: 1150, py: 1062, kind: "canary", height: 12 },
  { px: 1185, py: 1002, kind: "canary", height: 12 },
  { px: 1232, py: 1080, kind: "canary", height: 10.5 },
  { px: 1262, py: 992, kind: "canary", height: 12 },
  { px: 1342, py: 982, kind: "canary", height: 11 },
  { px: 1442, py: 932, kind: "canary", height: 12 },
  { px: 1455, py: 902, kind: "fan", height: 20 },
  { px: 1490, py: 946, kind: "fan", height: 24 },
  { px: 1520, py: 962, kind: "fan", height: 18 },
  { px: 1536, py: 950, kind: "fan", height: 25 },
  { px: 1590, py: 955, kind: "fan", height: 24 },
  { px: 1622, py: 906, kind: "fan", height: 21 },
];

export type TreeSpec = { px: number; py: number; height: number; spread: number };

export const trees: TreeSpec[] = [
  { px: -260, py: 990, height: 15, spread: 15 },
  { px: -120, py: 905, height: 15, spread: 16 },
  { px: 40, py: 885, height: 14, spread: 16 },
  { px: 140, py: 862, height: 17, spread: 19 },
  { px: 232, py: 872, height: 12, spread: 14 },
  { px: 286, py: 892, height: 10, spread: 11 },
  { px: 760, py: 900, height: 10, spread: 10 },
  { px: 1130, py: 985, height: 9, spread: 9 },
  // Screens the left end of the street, where the streetcar disappears.
  { px: 1062, py: 930, height: 14, spread: 16 },
  { px: 1118, py: 936, height: 12, spread: 14 },
  { px: 1300, py: 962, height: 12, spread: 12 },
  { px: 1400, py: 985, height: 10, spread: 10 },
  { px: 1645, py: 1002, height: 9, spread: 10 },
  { px: 1705, py: 935, height: 18, spread: 16 },
  { px: 1805, py: 955, height: 26, spread: 24 },
  { px: 1905, py: 962, height: 20, spread: 18 },
  { px: 1975, py: 995, height: 15, spread: 14 },
  { px: 2120, py: 985, height: 18, spread: 18 },
  { px: 2290, py: 1050, height: 14, spread: 15 },
];

export type Pose = "sit" | "stand" | "lie";
export type PersonSpec = { px: number; py: number; pose: Pose; facing?: number };
export type GroupSpec = {
  blanket?: { px: number; py: number; color: number };
  people: PersonSpec[];
  dog?: [number, number];
};

// Groups traced from the photo. Facing 0 is toward the skyline, away from the viewer.
export const groups: GroupSpec[] = [
  {
    blanket: { px: 535, py: 1288, color: 0 },
    people: [
      { px: 508, py: 1268, pose: "sit" },
      { px: 568, py: 1266, pose: "sit", facing: -0.4 },
    ],
  },
  {
    blanket: { px: 296, py: 1266, color: 1 },
    people: [
      { px: 262, py: 1246, pose: "sit", facing: 0.5 },
      { px: 322, py: 1244, pose: "sit", facing: -0.6 },
    ],
  },
  {
    blanket: { px: 448, py: 1168, color: 1 },
    people: [
      { px: 398, py: 1156, pose: "sit" },
      { px: 432, py: 1142, pose: "sit", facing: 2.4 },
      { px: 472, py: 1150, pose: "lie" },
    ],
  },
  {
    people: [
      { px: 500, py: 1102, pose: "sit" },
      { px: 532, py: 1104, pose: "sit" },
      { px: 566, py: 1106, pose: "sit", facing: -0.8 },
    ],
  },
  {
    people: [
      { px: 788, py: 1300, pose: "stand", facing: 0.3 },
      { px: 836, py: 1222, pose: "sit", facing: 1.2 },
      { px: 870, py: 1248, pose: "stand", facing: -2.2 },
      { px: 888, py: 1296, pose: "stand", facing: 3.0 },
    ],
    dog: [915, 1298],
  },
  {
    blanket: { px: 1002, py: 1152, color: 3 },
    people: [
      { px: 985, py: 1150, pose: "stand", facing: 1.5 },
      { px: 1040, py: 1118, pose: "sit" },
      { px: 1080, py: 1162, pose: "stand", facing: -1.2 },
      { px: 1110, py: 1140, pose: "stand", facing: 2.8 },
      { px: 1135, py: 1150, pose: "stand", facing: -2.5 },
    ],
  },
  {
    blanket: { px: 1660, py: 1132, color: 2 },
    people: [
      { px: 1622, py: 1124, pose: "sit", facing: 0.4 },
      { px: 1652, py: 1128, pose: "sit" },
      { px: 1684, py: 1122, pose: "sit", facing: -1.5 },
      { px: 1706, py: 1128, pose: "sit", facing: -2.4 },
    ],
  },
  {
    people: [
      { px: 650, py: 1112, pose: "sit" },
      { px: 676, py: 1120, pose: "sit", facing: -0.5 },
    ],
  },
  {
    blanket: { px: 205, py: 1104, color: 4 },
    people: [
      { px: 172, py: 1096, pose: "sit" },
      { px: 238, py: 1106, pose: "lie" },
    ],
  },
  {
    people: [
      { px: 1860, py: 1082, pose: "stand", facing: 1.0 },
      { px: 1962, py: 1062, pose: "stand", facing: -0.3 },
    ],
  },
  {
    blanket: { px: -150, py: 1220, color: 0 },
    people: [
      { px: -180, py: 1200, pose: "sit" },
      { px: -120, py: 1205, pose: "sit" },
    ],
  },
  { blanket: { px: 2180, py: 1180, color: 2 }, people: [{ px: 2150, py: 1165, pose: "sit", facing: -0.6 }] },
];

/** The paved path that curves through the lower park. */
export const pathPoints: [px: number, py: number][] = [
  [770, 1016],
  [830, 1036],
  [940, 1056],
  [1090, 1070],
  [1270, 1080],
  [1440, 1088],
  [1580, 1092],
  [1700, 1080],
  [1860, 1068],
  [2120, 1058],
  [2400, 1052],
];

/** Footbridge ends, in photo pixels. */
export const footbridge = { from: [1372, 996] as const, to: [1540, 1060] as const };

export const missionHigh = { px: 365, top: 670, distance: 1000 };
export const basilica = { px: 286, top: 718, distance: 1150 };

/** Golden hour: the sun is low in the west, behind and left of the camera. */
export const sunDirection: [x: number, y: number, z: number] = [-0.88, 0.17, 0.44];
