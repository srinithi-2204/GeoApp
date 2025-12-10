import React, {memo} from 'react';
import {StyleSheet, View, Text, TouchableOpacity} from 'react-native';

export interface RideStats {
  distance: number;
  duration: number;
  avgSpeed: number;
  currentSpeed: number;
}

export interface AfterStartViewProps {
  stats: RideStats;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onFinish: () => void;
  isLoading?: boolean;
}

const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
};

const formatSpeed = (mps: number): string => {
  const kmh = mps * 3.6;
  return `${kmh.toFixed(1)} km/h`;
};

export const AfterStartView: React.FC<AfterStartViewProps> = memo(
  ({stats, isPaused, onPause, onResume, onFinish, isLoading = false}) => {
    return (
      <View style={styles.container}>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatDistance(stats.distance)}</Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatDuration(stats.duration)}</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatSpeed(stats.currentSpeed)}</Text>
            <Text style={styles.statLabel}>Speed</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatSpeed(stats.avgSpeed)}</Text>
            <Text style={styles.statLabel}>Avg Speed</Text>
          </View>
        </View>

        {isPaused && (
          <View style={styles.pausedBanner}>
            <Text style={styles.pausedText}>PAUSED</Text>
          </View>
        )}

        <View style={styles.actions}>
          {isPaused ? (
            <TouchableOpacity
              style={[styles.resumeButton, isLoading && styles.buttonDisabled]}
              onPress={onResume}
              disabled={isLoading}>
              <Text style={styles.resumeButtonText}>Resume</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.pauseButton, isLoading && styles.buttonDisabled]}
              onPress={onPause}
              disabled={isLoading}>
              <Text style={styles.pauseButtonText}>Pause</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.finishButton, isLoading && styles.buttonDisabled]}
            onPress={onFinish}
            disabled={isLoading}>
            <Text style={styles.finishButtonText}>Finish</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

AfterStartView.displayName = 'AfterStartView';

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  statItem: {
    width: '50%',
    alignItems: 'center',
    paddingVertical: 10,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  pausedBanner: {
    backgroundColor: '#FFF3E0',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  pausedText: {
    color: '#F57C00',
    fontSize: 14,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  pauseButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  pauseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resumeButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  resumeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  finishButton: {
    flex: 1,
    backgroundColor: '#F44336',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default AfterStartView;
