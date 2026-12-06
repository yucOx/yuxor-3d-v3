// Where everything stands in "Ay Profesörü — Goddard vs New York Times" (metres, ground y = 0).
// Four sets: Goddard's Clark lab (interior), the Times editorial floor (interior), the snowy Auburn farm
// (exterior; doubles as the night V-2 site) and the Cape Canaveral pad. The lens stands on the +z side
// looking -z, so world +x is screen RIGHT. Shared by sets.ts (geometry), world.ts (rockets + window cards)
// and story.ts (camera + marks).
export type V3 = [number, number, number];

/** set origins (sets sit far apart; during an xfade two canvases render side by side) */
export const O = {
  lab: [0, 0, 0] as V3,
  news: [200, 0, 0] as V3,
  farm: [-200, 0, 0] as V3,
  pad: [400, 0, 0] as V3,
} as const;
export type SetName = keyof typeof O;
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, O[s][1] + y, O[s][2] + z];

// ---- the lab (local): Goddard's room at Clark, one desk, a bench, the moon window ----
export const LAB = { x0: -4.2, x1: 4.2, z0: -3.4, z1: 3.4, h: 3.3 } as const;
export const DESK = { x0: -2.3, x1: -0.3, z0: -2.3, z1: -1.3, h: 0.78 } as const;
export const BENCH = { x0: -4.2, x1: -3.6, z0: -3.2, z1: 0.8, h: 0.92 } as const;
export const BOARD = { x: 4.2, y0: 1.0, y1: 2.7, z0: -2.6, z1: -0.2 } as const; // chalkboard on the right wall
export const WIN = { y0: 1.15, y1: 2.75, x0: 0.7, x1: 2.9, z: -3.4 } as const; // the moon window, back wall
export const CHAIR = at("lab", -1.3, 0, -2.6);
export const TELESCOPE = at("lab", 1.9, 0, -2.4);
export const GD = at("lab", -1.3, 0, -2.2); // seated on the seat front edge, clear of the chair back
export const GD_BENCH = at("lab", -2.6, 0, -0.9); // working at the bench
export const LEDGER = at("lab", -0.85, DESK.h, -1.9);
export const LAMP = at("lab", -1.9, DESK.h, -1.75);

// ---- the newsroom (local): the Times editorial floor, the editor's desk up front ----
export const NEWS = { x0: -7, x1: 7, z0: -5.2, z1: 5, h: 4.1 } as const;
export const EDDESK = { x0: -1.2, x1: 1.2, z0: -3.1, z1: -1.7, h: 0.82 } as const;
export const ED = at("news", 0, 0, -3.9); // the editor behind his desk, facing +z
export const NWIN = { y0: 1.2, y1: 3.1, x0: -3.4, x1: 3.4, z: -5.2 } as const; // the city window behind him
export const STAFF_DESKS: V3[] = [at("news", -4.6, 0, -0.6), at("news", 4.6, 0, -0.6), at("news", -4.6, 0, 2.0), at("news", 4.6, 0, 2.0)];
export const STAFF: V3[] = [at("news", -4.2, 0, -1.25), at("news", 4.6, 0, -1.25), at("news", -5.2, 0, 1.3), at("news", 4.0, 0, 1.2)]; // behind their desks
export const PRESS = { x0: -7, x1: -4.9, z0: -4.4, z1: 4.4 } as const; // the linotype row along the left wall

// ---- the farm (local): Auburn, March 1926; doubles as the night V-2 site ----
export const FARM = { x0: -34, x1: 34, z0: -26, z1: 18 } as const;
export const FRAME = at("farm", 0, 0, -6); // the launch frame
export const NELL = at("farm", 0, 0, -6); // Nell stands on the frame, nose up
export const CABBAGE = at("farm", 7, 0, 3); // where Nell lands
export const BARN = at("farm", -17, 0, -11);
export const GD_FARM = at("farm", 1.6, 0, 2.2);
export const EST_FARM = at("farm", 3.4, 0, 3.3);
export const V2 = at("farm", -26, 0, -2); // the night visitor, out of the launch cameras sight-line
export const TREES: V3[] = [at("farm", -25, 0, -7), at("farm", 22, 0, -9), at("farm", 17, 0, -16), at("farm", -13, 0, -18)];

// ---- the pad (local): Canaveral, July dawn ----
export const PAD = { x0: -150, x1: 150, z0: -130, z1: 190 } as const; // wide enough for the full-stack camera
export const APRON = { x0: -14, x1: 14, z0: -26, z1: -2, h: 0.5 } as const;
export const SATURN = at("pad", 0, APRON.h, -14);
export const GANTRY = at("pad", -11, APRON.h, -14);
export const BLOCKHOUSE = at("pad", 26, 0, 10);
export const TOWERS: V3[] = [at("pad", -30, 0, 0), at("pad", 28, 0, -4)];
