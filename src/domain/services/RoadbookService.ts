import {
  Roadbook,
  RoadbookDay,
  RouteSegment,
  Ride,
  LocationPoint,
  createRoadbook,
} from '@data/models';
import {LocalDB, STORAGE_KEYS} from '@data/storage';
import {calculateDistance} from '@utils/distance';

const MOVING_SPEED_THRESHOLD = 2;
const MIN_SEGMENT_DURATION = 30000;

class RoadbookService {
  private static instance: RoadbookService;

  private constructor() {}

  static getInstance(): RoadbookService {
    if (!RoadbookService.instance) {
      RoadbookService.instance = new RoadbookService();
    }
    return RoadbookService.instance;
  }

  createFromRide(ride: Ride): Roadbook {
    const roadbookDays: RoadbookDay[] = ride.days.map(day => {
      const segments = this.calculateSegments(day.path);
      const {elevationGain, elevationLoss} = this.calculateElevation(day.path);
      const maxSpeed = this.calculateMaxSpeed(day.path);
      const avgSpeed = day.duration > 0
        ? day.distance / (day.duration / 1000)
        : 0;

      return {
        dayNumber: day.dayNumber,
        date: day.date,
        distance: day.distance,
        duration: day.duration,
        avgSpeed,
        maxSpeed,
        elevationGain,
        elevationLoss,
        path: day.path,
        waypoints: day.waypoints,
        segments,
      };
    });

    const roadbookId = `roadbook-${ride.id}-${Date.now()}`;
    return createRoadbook(roadbookId, ride.id, ride.name, roadbookDays);
  }

  private calculateSegments(path: LocationPoint[]): RouteSegment[] {
    if (path.length < 2) {
      return [];
    }

    const segments: RouteSegment[] = [];
    let segmentStart = 0;
    let isMoving = this.isPointMoving(path[0]);

    for (let i = 1; i < path.length; i++) {
      const currentMoving = this.isPointMoving(path[i]);

      if (currentMoving !== isMoving) {
        const segmentPath = path.slice(segmentStart, i);
        const duration = path[i - 1].timestamp - path[segmentStart].timestamp;

        if (duration >= MIN_SEGMENT_DURATION) {
          segments.push(this.createSegment(
            segments.length,
            segmentStart,
            i - 1,
            segmentPath,
            isMoving ? 'moving' : 'stopped',
          ));
        }

        segmentStart = i;
        isMoving = currentMoving;
      }
    }

    const finalPath = path.slice(segmentStart);
    if (finalPath.length > 1) {
      segments.push(this.createSegment(
        segments.length,
        segmentStart,
        path.length - 1,
        finalPath,
        isMoving ? 'moving' : 'stopped',
      ));
    }

    return segments;
  }

  private isPointMoving(point: LocationPoint): boolean {
    if (point.speed === null) {
      return true;
    }
    return point.speed * 3.6 >= MOVING_SPEED_THRESHOLD;
  }

  private createSegment(
    index: number,
    startIndex: number,
    endIndex: number,
    path: LocationPoint[],
    type: 'moving' | 'stopped',
  ): RouteSegment {
    const distance = calculateDistance(path);
    const duration = path[path.length - 1].timestamp - path[0].timestamp;
    const avgSpeed = duration > 0 ? distance / (duration / 1000) : 0;

    return {
      id: `segment-${index}`,
      startIndex,
      endIndex,
      distance,
      duration,
      avgSpeed,
      type,
    };
  }

  private calculateElevation(path: LocationPoint[]): {elevationGain: number; elevationLoss: number} {
    let gain = 0;
    let loss = 0;

    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1].altitude;
      const curr = path[i].altitude;

      if (prev !== null && curr !== null) {
        const diff = curr - prev;
        if (diff > 0) {
          gain += diff;
        } else {
          loss += Math.abs(diff);
        }
      }
    }

    return {elevationGain: gain, elevationLoss: loss};
  }

  private calculateMaxSpeed(path: LocationPoint[]): number {
    let maxSpeed = 0;

    for (const point of path) {
      if (point.speed !== null && point.speed > maxSpeed) {
        maxSpeed = point.speed;
      }
    }

    return maxSpeed;
  }

  saveRoadbook(roadbook: Roadbook): void {
    const roadbooks = this.getAllRoadbooks();
    const existingIndex = roadbooks.findIndex(rb => rb.id === roadbook.id);

    if (existingIndex !== -1) {
      roadbooks[existingIndex] = roadbook;
    } else {
      roadbooks.push(roadbook);
    }

    LocalDB.set(STORAGE_KEYS.ROADBOOKS, roadbooks);
  }

  getAllRoadbooks(): Roadbook[] {
    return LocalDB.get<Roadbook[]>(STORAGE_KEYS.ROADBOOKS) || [];
  }

  getRoadbookById(id: string): Roadbook | null {
    const roadbooks = this.getAllRoadbooks();
    return roadbooks.find(rb => rb.id === id) || null;
  }

  getRoadbooksByRide(rideId: string): Roadbook[] {
    const roadbooks = this.getAllRoadbooks();
    return roadbooks.filter(rb => rb.rideId === rideId);
  }

  deleteRoadbook(id: string): void {
    const roadbooks = this.getAllRoadbooks();
    const filtered = roadbooks.filter(rb => rb.id !== id);
    LocalDB.set(STORAGE_KEYS.ROADBOOKS, filtered);
  }

  exportToGPX(roadbook: Roadbook): string {
    let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GeoApp">
  <metadata>
    <name>${roadbook.name}</name>
    <time>${new Date(roadbook.createdAt).toISOString()}</time>
  </metadata>`;

    for (const day of roadbook.days) {
      gpx += `
  <trk>
    <name>Day ${day.dayNumber}</name>
    <trkseg>`;

      for (const point of day.path) {
        gpx += `
      <trkpt lat="${point.latitude}" lon="${point.longitude}">`;
        if (point.altitude !== null) {
          gpx += `
        <ele>${point.altitude}</ele>`;
        }
        gpx += `
        <time>${new Date(point.timestamp).toISOString()}</time>
      </trkpt>`;
      }

      gpx += `
    </trkseg>
  </trk>`;
    }

    gpx += `
</gpx>`;

    return gpx;
  }

  exportToKML(roadbook: Roadbook): string {
    let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${roadbook.name}</name>`;

    for (const day of roadbook.days) {
      const coordinates = day.path
        .map(p => `${p.longitude},${p.latitude}${p.altitude ? ',' + p.altitude : ''}`)
        .join(' ');

      kml += `
    <Placemark>
      <name>Day ${day.dayNumber}</name>
      <LineString>
        <coordinates>${coordinates}</coordinates>
      </LineString>
    </Placemark>`;
    }

    kml += `
  </Document>
</kml>`;

    return kml;
  }

  exportToJSON(roadbook: Roadbook): string {
    return JSON.stringify(roadbook, null, 2);
  }
}

export default RoadbookService.getInstance();
