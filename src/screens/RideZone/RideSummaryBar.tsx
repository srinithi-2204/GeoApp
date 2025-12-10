import React, {memo} from 'react';
import {StyleSheet, View, Text, TouchableOpacity} from 'react-native';

export interface RideSummaryBarProps {
  distance: number;
  duration: number;
  riderCount: number;
  onMembersPress?: () => void;
}

const formatDuration = (ms: number): string => {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};

export const RideSummaryBar: React.FC<RideSummaryBarProps> = memo(
  ({distance, duration, riderCount, onMembersPress}) => {
    return (
      <View style={styles.container}>
        <View style={styles.stat}>
          <Text style={styles.value}>{formatDistance(distance)}</Text>
          <Text style={styles.label}>Distance</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.stat}>
          <Text style={styles.value}>{formatDuration(duration)}</Text>
          <Text style={styles.label}>Duration</Text>
        </View>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.stat} onPress={onMembersPress}>
          <Text style={styles.value}>{riderCount}</Text>
          <Text style={styles.label}>Riders</Text>
        </TouchableOpacity>
      </View>
    );
  },
);

RideSummaryBar.displayName = 'RideSummaryBar';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    margin: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  label: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 4,
  },
});

export default RideSummaryBar;
