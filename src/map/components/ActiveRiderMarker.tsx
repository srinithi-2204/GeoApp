import React, {memo} from 'react';
import {StyleSheet, View, Text} from 'react-native';
import {Marker, Callout} from 'react-native-maps';
import {Rider} from '@data/models';

export interface ActiveRiderMarkerProps {
  rider: Rider;
  onPress?: (rider: Rider) => void;
  showCallout?: boolean;
}

const STATUS_COLORS: Record<Rider['status'], string> = {
  active: '#4CAF50',
  paused: '#FF9800',
  offline: '#9E9E9E',
  sos: '#F44336',
};

export const ActiveRiderMarker: React.FC<ActiveRiderMarkerProps> = memo(
  ({rider, onPress, showCallout = true}) => {
    if (!rider.currentLocation) {
      return null;
    }

    const statusColor = STATUS_COLORS[rider.status];
    const isLeader = rider.role === 'leader';
    const initials = rider.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const handlePress = () => {
      onPress?.(rider);
    };

    const formatSpeed = (speed: number) => {
      return `${(speed * 3.6).toFixed(1)} km/h`;
    };

    return (
      <Marker
        coordinate={{
          latitude: rider.currentLocation.latitude,
          longitude: rider.currentLocation.longitude,
        }}
        anchor={{x: 0.5, y: 0.5}}
        onPress={handlePress}>
        <View style={styles.container}>
          <View
            style={[
              styles.marker,
              {
                backgroundColor: statusColor,
                borderWidth: isLeader ? 3 : 2,
                borderColor: isLeader ? '#FFD700' : '#FFFFFF',
              },
            ]}>
            <Text style={styles.initials}>{initials}</Text>
          </View>
          {rider.status === 'sos' && (
            <View style={styles.sosBadge}>
              <Text style={styles.sosText}>SOS</Text>
            </View>
          )}
        </View>
        {showCallout && (
          <Callout tooltip>
            <View style={styles.callout}>
              <Text style={styles.calloutName}>{rider.name}</Text>
              <Text style={styles.calloutRole}>
                {isLeader ? 'Leader' : 'Member'}
              </Text>
              {rider.stats.currentSpeed > 0 && (
                <Text style={styles.calloutSpeed}>
                  {formatSpeed(rider.stats.currentSpeed)}
                </Text>
              )}
            </View>
          </Callout>
        )}
      </Marker>
    );
  },
);

ActiveRiderMarker.displayName = 'ActiveRiderMarker';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  marker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  initials: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  sosBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#F44336',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sosText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  callout: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  calloutName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  calloutRole: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  calloutSpeed: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
});

export default ActiveRiderMarker;
