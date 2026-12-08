/**
 * Canonical ordered list of per-track 3D symbol shapes.
 *
 * Kept in a lightweight module so the manifest shape cycle and the deck.gl mesh
 * builder share one source of truth. Adding a shape here widens
 * {@link LosTrackSymbolShape}, which makes the mesh and size maps fail to
 * compile until they handle it.
 */
export const LOS_TRACK_SYMBOL_SHAPES = [
  'sphere',
  'cube',
  'cone',
  'cylinder',
  'icosphere',
] as const;

export type LosTrackSymbolShape = (typeof LOS_TRACK_SYMBOL_SHAPES)[number];
