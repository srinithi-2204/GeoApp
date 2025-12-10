import React, {memo} from 'react';
import {StyleSheet, View} from 'react-native';
import {Marker} from 'react-native-maps';
import {LocationPoint} from '@data/models';

export interface UserMarkerProps {
  location: LocationPoint;
  heading?: number | null;
  accuracy?: number;
  showAccuracyCircle?: boolean;
  color?: string;
  size?: number;
}

export const UserMarker: React.FC<UserMarkerProps> = memo(
  ({
    location,
    heading,
    color = '#4285F4',
    size = 24,
  }) => {
    const rotation = heading ?? 0;

    return (
      <Marker
        coordinate={{
          latitude: location.latitude,
          longitude: location.longitude,
        }}
        anchor={{x: 0.5, y: 0.5}}
        flat={true}
        rotation={rotation}>
        <View style={[styles.container, {width: size, height: size}]}>
          <View
            style={[
              styles.outerCircle,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: color + '30',
              },
            ]}
          />
          <View
            style={[
              styles.innerCircle,
              {
                width: size * 0.5,
                height: size * 0.5,
                borderRadius: (size * 0.5) / 2,
                backgroundColor: color,
              },
            ]}
          />
          {heading !== null && heading !== undefined && (
            <View
              style={[
                styles.headingIndicator,
                {
                  borderLeftWidth: size * 0.2,
                  borderRightWidth: size * 0.2,
                  borderBottomWidth: size * 0.4,
                  borderBottomColor: color,
                  top: -size * 0.15,
                },
              ]}
            />
          )}
        </View>
      </Marker>
    );
  },
);

UserMarker.displayName = 'UserMarker';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    position: 'absolute',
  },
  innerCircle: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headingIndicator: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});

export default UserMarker;
