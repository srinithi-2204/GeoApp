import React, {useRef, useState, useCallback, useEffect} from 'react';
import {StyleSheet, View, Alert} from 'react-native';
import {useSelector} from 'react-redux';
import {Polyline} from 'react-native-maps';
import {
  MapWrapper,
  MapWrapperRef,
  UserMarker,
  ActiveRiderMarker,
  WaypointMarker,
  RecenterButton,
  SOSButton,
} from '@map/components';
import {pathToPolylineCoordinates} from '@map/utils';
import {useLiveTracking, useAutoPause, usePermissions} from '@core/hooks';
import {
  selectActiveRiders,
  selectCurrentDayWaypoints,
} from '@state/store';
import BeforeStartView from './BeforeStartView';
import AfterStartView from './AfterStartView';
import RideSummaryBar from './RideSummaryBar';
import MembersSheet from './MembersSheet';
import {sosService} from '@api/rides';

export interface RideZoneProps {
  rideName?: string;
  leaderId?: string;
}

export const RideZone: React.FC<RideZoneProps> = ({
  rideName = 'My Ride',
  leaderId = 'user-1',
}) => {
  const mapRef = useRef<MapWrapperRef>(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [showMembersSheet, setShowMembersSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    isTracking,
    isPaused,
    stats,
    path,
    lastLocation,
    currentRide,
    start,
    pause,
    resume,
    finish,
  } = useLiveTracking();

  const {autoPauseStatus} = useAutoPause({
    enabled: true,
    onAutoPause: () => {
      console.log('Auto-paused due to inactivity');
    },
    onAutoResume: () => {
      console.log('Auto-resumed');
    },
  });

  const {hasAllPermissions, requestPermissions} = usePermissions();

  const activeRiders = useSelector(selectActiveRiders);
  const waypoints = useSelector(selectCurrentDayWaypoints);

  useEffect(() => {
    if (isFollowing && lastLocation) {
      mapRef.current?.animateToCoordinate({
        latitude: lastLocation.latitude,
        longitude: lastLocation.longitude,
      });
    }
  }, [isFollowing, lastLocation]);

  const handleStartRide = async () => {
    if (!hasAllPermissions) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          'Permissions Required',
          'Location permissions are required to track your ride.',
        );
        return;
      }
    }

    setIsLoading(true);
    const result = await start(rideName, leaderId, {
      autoPauseEnabled: true,
    });
    setIsLoading(false);

    if (!result.success) {
      Alert.alert('Error', result.error || 'Failed to start ride');
    }
  };

  const handlePauseRide = async () => {
    setIsLoading(true);
    const result = await pause();
    setIsLoading(false);

    if (!result.success) {
      Alert.alert('Error', result.error || 'Failed to pause ride');
    }
  };

  const handleResumeRide = async () => {
    setIsLoading(true);
    const result = await resume();
    setIsLoading(false);

    if (!result.success) {
      Alert.alert('Error', result.error || 'Failed to resume ride');
    }
  };

  const handleFinishRide = async () => {
    Alert.alert(
      'Finish Ride',
      'Are you sure you want to finish this ride?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Finish',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            const result = await finish();
            setIsLoading(false);

            if (result.success) {
              Alert.alert(
                'Ride Completed',
                `Distance: ${(result.stats?.distance || 0 / 1000).toFixed(2)} km`,
              );
            } else {
              Alert.alert('Error', result.error || 'Failed to finish ride');
            }
          },
        },
      ],
    );
  };

  const handleRecenter = useCallback(() => {
    if (lastLocation) {
      mapRef.current?.animateToCoordinate({
        latitude: lastLocation.latitude,
        longitude: lastLocation.longitude,
      });
      setIsFollowing(true);
    }
  }, [lastLocation]);

  const handleSOS = useCallback(async () => {
    if (!lastLocation || !currentRide) {
      return;
    }

    await sosService.sendAlert({
      rideId: currentRide.id,
      riderId: leaderId,
      location: {
        latitude: lastLocation.latitude,
        longitude: lastLocation.longitude,
        accuracy: lastLocation.accuracy,
        timestamp: lastLocation.timestamp,
      },
      type: 'emergency',
    });
  }, [lastLocation, currentRide, leaderId]);

  const handleMapRegionChange = useCallback(() => {
    setIsFollowing(false);
  }, []);

  const polylineCoordinates = pathToPolylineCoordinates(path);

  return (
    <View style={styles.container}>
      <MapWrapper
        ref={mapRef}
        showsUserLocation={false}
        onRegionChange={handleMapRegionChange}>
        {polylineCoordinates.length > 1 && (
          <Polyline
            coordinates={polylineCoordinates}
            strokeColor="#4CAF50"
            strokeWidth={4}
          />
        )}

        {lastLocation && (
          <UserMarker
            location={lastLocation}
            heading={lastLocation.heading}
            color="#4285F4"
          />
        )}

        {activeRiders.map(rider => (
          <ActiveRiderMarker
            key={rider.id}
            rider={rider}
            onPress={() => {
              if (rider.currentLocation) {
                mapRef.current?.animateToCoordinate({
                  latitude: rider.currentLocation.latitude,
                  longitude: rider.currentLocation.longitude,
                });
              }
            }}
          />
        ))}

        {waypoints.map(waypoint => (
          <WaypointMarker key={waypoint.id} waypoint={waypoint} />
        ))}
      </MapWrapper>

      <View style={styles.topControls}>
        {isTracking && (
          <RideSummaryBar
            distance={stats.distance}
            duration={stats.duration}
            riderCount={activeRiders.length + 1}
            onMembersPress={() => setShowMembersSheet(true)}
          />
        )}
      </View>

      <View style={styles.sideControls}>
        <RecenterButton
          onPress={handleRecenter}
          isFollowing={isFollowing}
        />
        {isTracking && (
          <SOSButton
            onSOS={handleSOS}
            disabled={!lastLocation}
            style={styles.sosButton}
          />
        )}
      </View>

      <View style={styles.bottomControls}>
        {!isTracking ? (
          <BeforeStartView
            rideName={rideName}
            waypoints={waypoints}
            members={activeRiders}
            onStartRide={handleStartRide}
            isLoading={isLoading}
          />
        ) : (
          <AfterStartView
            stats={stats}
            isPaused={isPaused}
            onPause={handlePauseRide}
            onResume={handleResumeRide}
            onFinish={handleFinishRide}
            isLoading={isLoading}
          />
        )}
      </View>

      {showMembersSheet && (
        <View style={styles.sheetOverlay}>
          <MembersSheet
            members={activeRiders}
            onClose={() => setShowMembersSheet(false)}
            onMemberPress={rider => {
              if (rider.currentLocation) {
                mapRef.current?.animateToCoordinate({
                  latitude: rider.currentLocation.latitude,
                  longitude: rider.currentLocation.longitude,
                });
              }
              setShowMembersSheet(false);
            }}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  sideControls: {
    position: 'absolute',
    right: 16,
    top: '40%',
    gap: 12,
  },
  sosButton: {
    marginTop: 8,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  sheetOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    height: '100%',
    justifyContent: 'flex-end',
  },
});

export default RideZone;
