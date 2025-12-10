import React, {memo} from 'react';
import {StyleSheet, View, Text} from 'react-native';
import {Marker} from 'react-native-maps';

export interface ClusterData {
  id: string;
  latitude: number;
  longitude: number;
  count: number;
  riderIds: string[];
}

export interface RiderClusterProps {
  cluster: ClusterData;
  onPress?: (cluster: ClusterData) => void;
}

const getClusterSize = (count: number): number => {
  if (count < 5) return 40;
  if (count < 10) return 50;
  if (count < 20) return 60;
  return 70;
};

const getClusterColor = (count: number): string => {
  if (count < 5) return '#4CAF50';
  if (count < 10) return '#FF9800';
  if (count < 20) return '#F44336';
  return '#9C27B0';
};

export const RiderCluster: React.FC<RiderClusterProps> = memo(
  ({cluster, onPress}) => {
    const size = getClusterSize(cluster.count);
    const color = getClusterColor(cluster.count);

    const handlePress = () => {
      onPress?.(cluster);
    };

    return (
      <Marker
        coordinate={{
          latitude: cluster.latitude,
          longitude: cluster.longitude,
        }}
        anchor={{x: 0.5, y: 0.5}}
        onPress={handlePress}>
        <View
          style={[
            styles.cluster,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color + '20',
            },
          ]}>
          <View
            style={[
              styles.innerCluster,
              {
                width: size * 0.7,
                height: size * 0.7,
                borderRadius: (size * 0.7) / 2,
                backgroundColor: color,
              },
            ]}>
            <Text style={styles.count}>{cluster.count}</Text>
          </View>
        </View>
      </Marker>
    );
  },
);

RiderCluster.displayName = 'RiderCluster';

const styles = StyleSheet.create({
  cluster: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCluster: {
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
  count: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default RiderCluster;
