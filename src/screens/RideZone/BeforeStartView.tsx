import React, {memo} from 'react';
import {StyleSheet, View, Text, TouchableOpacity} from 'react-native';
import {Waypoint, Rider} from '@data/models';

export interface BeforeStartViewProps {
  rideName: string;
  waypoints: Waypoint[];
  members: Rider[];
  onStartRide: () => void;
  onAddWaypoint?: () => void;
  onInviteMembers?: () => void;
  isLoading?: boolean;
}

export const BeforeStartView: React.FC<BeforeStartViewProps> = memo(
  ({
    rideName,
    waypoints,
    members,
    onStartRide,
    onAddWaypoint,
    onInviteMembers,
    isLoading = false,
  }) => {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{rideName || 'New Ride'}</Text>
          <Text style={styles.subtitle}>Ready to start your ride?</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{waypoints.length}</Text>
            <Text style={styles.statLabel}>Waypoints</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{members.length}</Text>
            <Text style={styles.statLabel}>Riders</Text>
          </View>
        </View>

        <View style={styles.actions}>
          {onAddWaypoint && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onAddWaypoint}>
              <Text style={styles.secondaryButtonText}>Add Waypoint</Text>
            </TouchableOpacity>
          )}

          {onInviteMembers && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onInviteMembers}>
              <Text style={styles.secondaryButtonText}>Invite Riders</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.startButton, isLoading && styles.startButtonDisabled]}
          onPress={onStartRide}
          disabled={isLoading}>
          <Text style={styles.startButtonText}>
            {isLoading ? 'Starting...' : 'Start Ride'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  },
);

BeforeStartView.displayName = 'BeforeStartView';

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
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  secondaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  secondaryButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default BeforeStartView;
