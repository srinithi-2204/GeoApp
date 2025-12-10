import React, {memo, useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {Roadbook, RoadbookDay, ExportFormat} from '@data/models';
import {exportRoadbook} from '@domain/usecases/SaveRoadbook';

export interface RoadbookDetailsProps {
  roadbook: Roadbook;
  onExport?: (format: ExportFormat, content: string) => void;
  onBack?: () => void;
}

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
};

const formatDuration = (ms: number): string => {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

const formatSpeed = (mps: number): string => {
  return `${(mps * 3.6).toFixed(1)} km/h`;
};

const DayCard: React.FC<{day: RoadbookDay}> = memo(({day}) => (
  <View style={styles.dayCard}>
    <View style={styles.dayHeader}>
      <Text style={styles.dayTitle}>Day {day.dayNumber}</Text>
      <Text style={styles.dayDate}>{day.date}</Text>
    </View>

    <View style={styles.dayStats}>
      <View style={styles.dayStat}>
        <Text style={styles.dayStatValue}>{formatDistance(day.distance)}</Text>
        <Text style={styles.dayStatLabel}>Distance</Text>
      </View>
      <View style={styles.dayStat}>
        <Text style={styles.dayStatValue}>{formatDuration(day.duration)}</Text>
        <Text style={styles.dayStatLabel}>Duration</Text>
      </View>
      <View style={styles.dayStat}>
        <Text style={styles.dayStatValue}>{formatSpeed(day.avgSpeed)}</Text>
        <Text style={styles.dayStatLabel}>Avg Speed</Text>
      </View>
    </View>

    <View style={styles.dayElevation}>
      <Text style={styles.elevationText}>
        Elevation: +{Math.round(day.elevationGain)}m / -{Math.round(day.elevationLoss)}m
      </Text>
    </View>

    {day.waypoints.length > 0 && (
      <View style={styles.dayWaypoints}>
        <Text style={styles.waypointsTitle}>
          Waypoints ({day.waypoints.filter(w => w.isVisited).length}/{day.waypoints.length})
        </Text>
        {day.waypoints.map(wp => (
          <View key={wp.id} style={styles.waypointItem}>
            <View
              style={[
                styles.waypointDot,
                {backgroundColor: wp.isVisited ? '#4CAF50' : '#E0E0E0'},
              ]}
            />
            <Text style={styles.waypointName}>{wp.name}</Text>
          </View>
        ))}
      </View>
    )}
  </View>
));

DayCard.displayName = 'DayCard';

export const RoadbookDetails: React.FC<RoadbookDetailsProps> = memo(
  ({roadbook, onExport, onBack}) => {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async (format: ExportFormat) => {
      setIsExporting(true);
      const result = exportRoadbook(roadbook.id, format);
      setIsExporting(false);

      if (result.success) {
        onExport?.(format, result.content);
        Alert.alert('Export Successful', `Roadbook exported as ${format.toUpperCase()}`);
      } else {
        Alert.alert('Export Failed', result.error || 'Unknown error');
      }
    };

    const {summary} = roadbook;

    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          {onBack && (
            <TouchableOpacity style={styles.backButton} onPress={onBack}>
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.title}>{roadbook.name}</Text>
          <Text style={styles.subtitle}>
            Created {new Date(roadbook.createdAt).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatDistance(summary.totalDistance)}
              </Text>
              <Text style={styles.summaryLabel}>Total Distance</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatDuration(summary.totalDuration)}
              </Text>
              <Text style={styles.summaryLabel}>Total Duration</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatSpeed(summary.avgSpeed)}
              </Text>
              <Text style={styles.summaryLabel}>Avg Speed</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatSpeed(summary.maxSpeed)}
              </Text>
              <Text style={styles.summaryLabel}>Max Speed</Text>
            </View>
          </View>

          <View style={styles.elevationSummary}>
            <Text style={styles.elevationLabel}>
              Total Elevation: +{Math.round(summary.totalElevationGain)}m / -
              {Math.round(summary.totalElevationLoss)}m
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Days ({summary.totalDays})</Text>
          {roadbook.days.map(day => (
            <DayCard key={day.dayNumber} day={day} />
          ))}
        </View>

        <View style={styles.exportSection}>
          <Text style={styles.sectionTitle}>Export</Text>
          <View style={styles.exportButtons}>
            <TouchableOpacity
              style={styles.exportButton}
              onPress={() => handleExport('gpx')}
              disabled={isExporting}>
              <Text style={styles.exportButtonText}>GPX</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportButton}
              onPress={() => handleExport('kml')}
              disabled={isExporting}>
              <Text style={styles.exportButtonText}>KML</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportButton}
              onPress={() => handleExport('json')}
              disabled={isExporting}>
              <Text style={styles.exportButtonText}>JSON</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    );
  },
);

RoadbookDetails.displayName = 'RoadbookDetails';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingTop: 40,
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonText: {
    fontSize: 16,
    color: '#4CAF50',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  summaryItem: {
    width: '50%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  elevationSummary: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  elevationLabel: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 16,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  dayDate: {
    fontSize: 13,
    color: '#666',
  },
  dayStats: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayStat: {
    flex: 1,
    alignItems: 'center',
  },
  dayStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  dayStatLabel: {
    fontSize: 11,
    color: '#666',
  },
  dayElevation: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  elevationText: {
    fontSize: 12,
    color: '#666',
  },
  dayWaypoints: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  waypointsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  waypointItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  waypointDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  waypointName: {
    fontSize: 13,
    color: '#666',
  },
  exportSection: {
    margin: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  exportButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 40,
  },
});

export default RoadbookDetails;
