import React, {memo} from 'react';
import {StyleSheet, View, Text} from 'react-native';
import {Marker, Callout} from 'react-native-maps';
import {Waypoint, WAYPOINT_COLORS} from '@data/models';

export interface WaypointMarkerProps {
  waypoint: Waypoint;
  onPress?: (waypoint: Waypoint) => void;
  showOrder?: boolean;
  showCallout?: boolean;
}

export const WaypointMarker: React.FC<WaypointMarkerProps> = memo(
  ({waypoint, onPress, showOrder = true, showCallout = true}) => {
    const color = WAYPOINT_COLORS[waypoint.type];
    const isVisited = waypoint.isVisited;

    const handlePress = () => {
      onPress?.(waypoint);
    };

    return (
      <Marker
        coordinate={{
          latitude: waypoint.latitude,
          longitude: waypoint.longitude,
        }}
        anchor={{x: 0.5, y: 1}}
        onPress={handlePress}>
        <View style={styles.container}>
          <View
            style={[
              styles.pin,
              {
                backgroundColor: isVisited ? '#9E9E9E' : color,
              },
            ]}>
            {showOrder && (
              <Text style={styles.orderText}>{waypoint.order + 1}</Text>
            )}
          </View>
          <View
            style={[
              styles.pinTail,
              {
                borderTopColor: isVisited ? '#9E9E9E' : color,
              },
            ]}
          />
          {isVisited && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
        </View>
        {showCallout && (
          <Callout tooltip>
            <View style={styles.callout}>
              <Text style={styles.calloutTitle}>{waypoint.name}</Text>
              <Text style={styles.calloutType}>
                {waypoint.type.charAt(0).toUpperCase() + waypoint.type.slice(1)}
              </Text>
              {waypoint.description && (
                <Text style={styles.calloutDescription} numberOfLines={2}>
                  {waypoint.description}
                </Text>
              )}
              {isVisited && waypoint.visitedAt && (
                <Text style={styles.visitedText}>
                  Visited at {new Date(waypoint.visitedAt).toLocaleTimeString()}
                </Text>
              )}
            </View>
          </Callout>
        )}
      </Marker>
    );
  },
);

WaypointMarker.displayName = 'WaypointMarker';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  pin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  orderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
  checkmark: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  callout: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    minWidth: 150,
    maxWidth: 200,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  calloutType: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  calloutDescription: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  visitedText: {
    fontSize: 10,
    color: '#4CAF50',
    marginTop: 4,
    fontStyle: 'italic',
  },
});

export default WaypointMarker;
