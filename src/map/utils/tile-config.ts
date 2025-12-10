export interface TileProvider {
  name: string;
  urlTemplate: string;
  subdomains?: string[];
  attribution: string;
  maxZoom: number;
  minZoom: number;
}

export const TILE_PROVIDERS: Record<string, TileProvider> = {
  osm: {
    name: 'OpenStreetMap',
    urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
    minZoom: 1,
  },
  osmDE: {
    name: 'OpenStreetMap DE',
    urlTemplate: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
    minZoom: 1,
  },
  osmFR: {
    name: 'OpenStreetMap FR',
    urlTemplate: 'https://a.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
    minZoom: 1,
  },
  cartoLight: {
    name: 'Carto Light',
    urlTemplate: 'https://cartodb-basemaps-a.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png',
    attribution: '© CARTO',
    maxZoom: 19,
    minZoom: 1,
  },
  cartoDark: {
    name: 'Carto Dark',
    urlTemplate: 'https://cartodb-basemaps-a.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png',
    attribution: '© CARTO',
    maxZoom: 19,
    minZoom: 1,
  },
  cyclosm: {
    name: 'CyclOSM',
    urlTemplate: 'https://a.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
    attribution: '© CyclOSM',
    maxZoom: 19,
    minZoom: 1,
  },
  openTopoMap: {
    name: 'OpenTopoMap',
    urlTemplate: 'https://tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '© OpenTopoMap',
    maxZoom: 17,
    minZoom: 1,
  },
};

export type TileProviderKey = keyof typeof TILE_PROVIDERS;

export const getTileProvider = (key: TileProviderKey): TileProvider => {
  return TILE_PROVIDERS[key] || TILE_PROVIDERS.osm;
};

export const getDefaultTileProvider = (): TileProvider => {
  return TILE_PROVIDERS.osm;
};

export const calculateTileCoordinates = (
  latitude: number,
  longitude: number,
  zoom: number,
): {x: number; y: number; z: number} => {
  const n = Math.pow(2, zoom);
  const x = Math.floor(((longitude + 180) / 360) * n);
  const latRad = (latitude * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n,
  );

  return {x, y, z: zoom};
};

export const calculateBoundsFromTile = (
  x: number,
  y: number,
  z: number,
): {north: number; south: number; east: number; west: number} => {
  const n = Math.pow(2, z);

  const west = (x / n) * 360 - 180;
  const east = ((x + 1) / n) * 360 - 180;

  const north = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
  const south = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 1)) / n))) * 180) / Math.PI;

  return {north, south, east, west};
};
