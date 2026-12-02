import { COORDINATE_SYSTEM } from '@deck.gl/core';
import type { Color, LayerExtension } from '@deck.gl/core';
import { SimpleMeshLayer } from '@deck.gl/mesh-layers';
import {
  ConeGeometry,
  CubeGeometry,
  CylinderGeometry,
  IcoSphereGeometry,
  SphereGeometry,
} from '@luma.gl/engine';
import type { LosArrowFeature } from './build3dLosArrowLayers';
import { compute3dVelocitySizeZoomScale } from '../velocity/velocityZoom';
import type { LosTrackSymbolShape } from './losTrackSymbolShapes';

export type { LosTrackSymbolShape } from './losTrackSymbolShapes';

/** Shared unit meshes; the per-instance scale sets the world size. */
const SPHERE_MESH = new SphereGeometry();
const CUBE_MESH = new CubeGeometry();
const CONE_MESH = new ConeGeometry();
// CylinderGeometry defaults to an open tube; both caps are required so it reads
// as a solid track symbol.
const CYLINDER_MESH = new CylinderGeometry({
  radius: 1,
  height: 1,
  topCap: true,
  bottomCap: true,
});
// The default 20-face icosahedron is too coarse at this size.
const ICOSPHERE_MESH = new IcoSphereGeometry({ iterations: 2 });

const SHAPE_MESHES: Record<
  LosTrackSymbolShape,
  SphereGeometry | CubeGeometry | ConeGeometry | CylinderGeometry | IcoSphereGeometry
> = {
  sphere: SPHERE_MESH,
  cube: CUBE_MESH,
  cone: CONE_MESH,
  cylinder: CYLINDER_MESH,
  icosphere: ICOSPHERE_MESH,
};

/**
 * Per-shape visual-size correction at the same nominal radius.
 *
 * A cube's corners reach √3·r and its three lit faces read bulkier than a
 * sphere of radius r, so it is drawn at 0.82× to match the sphere's projected
 * area (a unit cube projects to ~1.5× the area of an inscribed sphere). The
 * cone's triangular silhouette plus base already reads close to the sphere, so
 * it keeps the full radius.
 */
const SHAPE_SIZE_SCALE: Record<LosTrackSymbolShape, number> = {
  sphere: 1,
  cube: 0.82,
  cone: 1,
  // The capped cylinder reads slightly bulkier than the sphere at the same
  // radius, so it is drawn a little smaller.
  cylinder: 0.8,
  icosphere: 1,
};

/**
 * World size (map meters) of one track shape: the zoom-banded radius times the
 * per-shape visual-size correction.
 *
 * This is the `size` the builder adds to the anchor height and applies to the
 * unit mesh, so it is also the shape's vertical centre (half-height) above the
 * anchor. Shared with the selection ring so its centre cannot drift.
 */
export const getTrackSymbolSizeMeters = (
  shape: LosTrackSymbolShape,
  radiusMeters: number,
  zoom: number,
): number =>
  radiusMeters * compute3dVelocitySizeZoomScale(zoom) * (SHAPE_SIZE_SCALE[shape] ?? 1);

export interface Build3dLosTrackSymbolLayerProps {
  /** Sublayer id; the map passes `${pointLayerPrefix}-shape`. */
  id: string;
  /** Features of one track; every feature gets the same shape. */
  data: LosArrowFeature[];
  /** Shape drawn for every feature of this track. */
  shape: LosTrackSymbolShape;
  /** Shared selection-aware colour accessor. */
  getColor: (feature: LosArrowFeature) => Color;
  /**
   * Anchor accessor `[lon, lat, z]` **without** the vertical lift; the builder
   * adds the scaled radius to z so the shape's base sits on the point
   * elevation.
   */
  getPosition: (feature: LosArrowFeature) => [number, number, number];
  /** Current view zoom; drives the floor-only 3D size band. */
  zoom: number;
  /** World radius in map meters, before the zoom band. */
  radiusMeters?: number;
  pickable?: boolean;
  /** Extra update triggers, e.g. `{ getColor: [selectedId, hoveredId] }`. */
  updateTriggers?: Record<string, unknown[]>;
  /** Layer extensions, e.g. `new TerrainExtension()`. */
  extensions?: LayerExtension[];
  /** Terrain draw mode provided by `TerrainExtension`. */
  terrainDrawMode?: 'offset' | 'drape';
}

/**
 * Builds the per-track shape layer used by the `Track shapes` view.
 *
 * One `SimpleMeshLayer` of unit sphere / cube / cone / cylinder / icosphere
 * meshes scaled to `radiusMeters ×` the floor-only 3D zoom band (no
 * `ARROW_MAP_SIZE_SCALE`). Every shape is lifted by the scaled radius so the
 * sphere bottom, cube bottom and vertical-mesh bases all rest on the anchor.
 * The cone and cylinder are scaled to height `2r` on their local +Y axis and
 * orientated at roll `90`, which maps that axis to world up.
 *
 * @param props - Builder props (see {@link Build3dLosTrackSymbolLayerProps}).
 * @returns The track shape sublayer.
 */
export const build3dLosTrackSymbolLayer = ({
  id,
  data,
  shape,
  getColor,
  getPosition,
  zoom,
  radiusMeters = 1.6,
  pickable = true,
  updateTriggers,
  extensions,
  terrainDrawMode,
}: Build3dLosTrackSymbolLayerProps): SimpleMeshLayer<LosArrowFeature> => {
  const size = getTrackSymbolSizeMeters(shape, radiusMeters, zoom);
  // Cone and cylinder are base-anchored vertical meshes, unlike the centred
  // sphere/cube/icosphere, so they share the taller scale and roll lift.
  const isVerticalMesh = shape === 'cone' || shape === 'cylinder';

  const triggers = updateTriggers ?? {};

  return new SimpleMeshLayer<LosArrowFeature>({
    id,
    data,
    mesh: SHAPE_MESHES[shape] ?? SPHERE_MESH,
    pickable,
    coordinateSystem: COORDINATE_SYSTEM.LNGLAT,
    getPosition: (feature) => {
      const [longitude, latitude, height] = getPosition(feature);
      return [longitude, latitude, height + size];
    },
    // The cone and cylinder meshes have a unit height along local +Y, so the
    // local Y scale of 2×size gives a height of 2×size and the X/Z scale of
    // size gives the same footprint as the sphere and cube.
    getScale: (): [number, number, number] =>
      isVerticalMesh ? [size, size * 2, size] : [size, size, size],
    ...(isVerticalMesh ? { getOrientation: (): [number, number, number] => [0, 0, 90] } : {}),
    getColor,
    material: { ambient: 0.35, diffuse: 0.6, shininess: 0, specularColor: [0, 0, 0] },
    updateTriggers: {
      ...triggers,
      getColor: [...(triggers.getColor ?? [])],
      // Re-evaluate the geometry when the floor-only 3D band changes.
      getPosition: [...(triggers.getPosition ?? []), size],
      getScale: [...(triggers.getScale ?? []), size],
    },
    ...(extensions ? { extensions, terrainDrawMode } : {}),
  });
};

export default build3dLosTrackSymbolLayer;
