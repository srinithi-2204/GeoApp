import Supercluster from 'supercluster';
import {Rider} from '@data/models';
import {ClusterData} from '@map/components/RiderCluster';
import {APP_CONFIG} from '@config/app.config';

export interface ClusterOptions {
  radius?: number;
  minPoints?: number;
  maxZoom?: number;
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    riderId: string;
    cluster?: boolean;
    cluster_id?: number;
    point_count?: number;
  };
}

export interface ClusterResult {
  clusters: ClusterData[];
  points: Rider[];
}

class RiderClusterManager {
  private supercluster: Supercluster;
  private options: ClusterOptions;

  constructor(options: ClusterOptions = {}) {
    this.options = {
      radius: options.radius ?? APP_CONFIG.map.clusterRadius,
      minPoints: options.minPoints ?? APP_CONFIG.map.clusterMinPoints,
      maxZoom: options.maxZoom ?? 16,
    };

    this.supercluster = new Supercluster({
      radius: this.options.radius,
      maxZoom: this.options.maxZoom,
      minPoints: this.options.minPoints,
    });
  }

  loadRiders(riders: Rider[]): void {
    const features: GeoJSONFeature[] = riders
      .filter(rider => rider.currentLocation)
      .map(rider => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [
            rider.currentLocation!.longitude,
            rider.currentLocation!.latitude,
          ],
        },
        properties: {
          riderId: rider.id,
        },
      }));

    this.supercluster.load(features as Supercluster.PointFeature<GeoJSONFeature['properties']>[]);
  }

  getClusters(
    bounds: {
      west: number;
      south: number;
      east: number;
      north: number;
    },
    zoom: number,
    riders: Rider[],
  ): ClusterResult {
    const bbox: [number, number, number, number] = [
      bounds.west,
      bounds.south,
      bounds.east,
      bounds.north,
    ];

    const rawClusters = this.supercluster.getClusters(bbox, Math.floor(zoom));

    const clusters: ClusterData[] = [];
    const points: Rider[] = [];

    const riderMap = new Map(riders.map(r => [r.id, r]));

    rawClusters.forEach((feature) => {
      if (feature.properties.cluster) {
        const clusterId = feature.properties.cluster_id!;
        const leaves = this.supercluster.getLeaves(clusterId, Infinity);
        const riderIds = leaves.map(
          (leaf) => (leaf.properties as GeoJSONFeature['properties']).riderId,
        );

        clusters.push({
          id: `cluster-${clusterId}`,
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
          count: feature.properties.point_count!,
          riderIds,
        });
      } else {
        const riderId = (feature.properties as GeoJSONFeature['properties']).riderId;
        const rider = riderMap.get(riderId);
        if (rider) {
          points.push(rider);
        }
      }
    });

    return {clusters, points};
  }

  getClusterExpansionZoom(clusterId: number): number {
    return this.supercluster.getClusterExpansionZoom(clusterId);
  }

  getClusterChildren(clusterId: number): Supercluster.ClusterFeature<GeoJSONFeature['properties']>[] | Supercluster.PointFeature<GeoJSONFeature['properties']>[] {
    return this.supercluster.getChildren(clusterId);
  }
}

let clusterManager: RiderClusterManager | null = null;

export const getClusterManager = (options?: ClusterOptions): RiderClusterManager => {
  if (!clusterManager) {
    clusterManager = new RiderClusterManager(options);
  }
  return clusterManager;
};

export const clusterRiders = (
  riders: Rider[],
  bounds: {west: number; south: number; east: number; north: number},
  zoom: number,
  options?: ClusterOptions,
): ClusterResult => {
  const manager = getClusterManager(options);
  manager.loadRiders(riders);
  return manager.getClusters(bounds, zoom, riders);
};

export const resetClusterManager = (): void => {
  clusterManager = null;
};

export default RiderClusterManager;
