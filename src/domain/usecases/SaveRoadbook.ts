import RoadbookService from '@domain/services/RoadbookService';
import RideRepository from '@data/repositories/ride.repository';
import {Roadbook, ExportFormat} from '@data/models';

export interface SaveRoadbookResult {
  success: boolean;
  roadbook: Roadbook | null;
  error?: string;
}

export interface ExportRoadbookResult {
  success: boolean;
  content: string;
  format: ExportFormat;
  error?: string;
}

export const saveRoadbook = (rideId: string): SaveRoadbookResult => {
  try {
    const ride = RideRepository.getRideById(rideId);

    if (!ride) {
      return {
        success: false,
        roadbook: null,
        error: 'Ride not found',
      };
    }

    if (ride.status !== 'completed') {
      return {
        success: false,
        roadbook: null,
        error: 'Can only create roadbook from completed rides',
      };
    }

    const hasPath = ride.days.some(day => day.path.length > 0);
    if (!hasPath) {
      return {
        success: false,
        roadbook: null,
        error: 'Ride has no recorded path',
      };
    }

    const roadbook = RoadbookService.createFromRide(ride);

    RoadbookService.saveRoadbook(roadbook);

    return {
      success: true,
      roadbook,
    };
  } catch (error) {
    console.error('[SaveRoadbook] Error:', error);
    return {
      success: false,
      roadbook: null,
      error: error instanceof Error ? error.message : 'Failed to save roadbook',
    };
  }
};

export const exportRoadbook = (
  roadbookId: string,
  format: ExportFormat,
): ExportRoadbookResult => {
  try {
    const roadbook = RoadbookService.getRoadbookById(roadbookId);

    if (!roadbook) {
      return {
        success: false,
        content: '',
        format,
        error: 'Roadbook not found',
      };
    }

    let content: string;

    switch (format) {
      case 'gpx':
        content = RoadbookService.exportToGPX(roadbook);
        break;
      case 'kml':
        content = RoadbookService.exportToKML(roadbook);
        break;
      case 'json':
        content = RoadbookService.exportToJSON(roadbook);
        break;
      default:
        return {
          success: false,
          content: '',
          format,
          error: `Unsupported export format: ${format}`,
        };
    }

    if (!roadbook.exportedFormats.includes(format)) {
      roadbook.exportedFormats.push(format);
      RoadbookService.saveRoadbook(roadbook);
    }

    return {
      success: true,
      content,
      format,
    };
  } catch (error) {
    console.error('[ExportRoadbook] Error:', error);
    return {
      success: false,
      content: '',
      format,
      error: error instanceof Error ? error.message : 'Failed to export roadbook',
    };
  }
};

export default saveRoadbook;
