import React, {memo} from 'react';
import {StyleSheet, TouchableOpacity, View, Text} from 'react-native';

export interface CompassButtonProps {
  heading: number;
  onPress?: () => void;
  size?: number;
  style?: object;
}

export const CompassButton: React.FC<CompassButtonProps> = memo(
  ({heading, onPress, size = 44, style}) => {
    const rotation = -heading;

    return (
      <TouchableOpacity
        style={[styles.container, {width: size, height: size}, style]}
        onPress={onPress}
        activeOpacity={0.7}>
        <View
          style={[
            styles.compass,
            {
              width: size - 8,
              height: size - 8,
              transform: [{rotate: `${rotation}deg`}],
            },
          ]}>
          <View style={styles.northIndicator}>
            <Text style={styles.northText}>N</Text>
          </View>
          <View style={styles.needle}>
            <View style={styles.needleNorth} />
            <View style={styles.needleSouth} />
          </View>
        </View>
      </TouchableOpacity>
    );
  },
);

CompassButton.displayName = 'CompassButton';

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  compass: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  northIndicator: {
    position: 'absolute',
    top: 2,
  },
  northText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#F44336',
  },
  needle: {
    alignItems: 'center',
  },
  needleNorth: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#F44336',
  },
  needleSouth: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#9E9E9E',
  },
});

export default CompassButton;
