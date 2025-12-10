import React, {memo} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';

export interface RecenterButtonProps {
  onPress?: () => void;
  isFollowing?: boolean;
  size?: number;
  style?: object;
}

export const RecenterButton: React.FC<RecenterButtonProps> = memo(
  ({onPress, isFollowing = false, size = 44, style}) => {
    return (
      <TouchableOpacity
        style={[styles.container, {width: size, height: size}, style]}
        onPress={onPress}
        activeOpacity={0.7}>
        <View style={styles.iconContainer}>
          <View
            style={[
              styles.outerCircle,
              isFollowing && styles.outerCircleActive,
            ]}
          />
          <View
            style={[
              styles.innerCircle,
              isFollowing && styles.innerCircleActive,
            ]}
          />
          <View style={styles.crosshair}>
            <View style={[styles.crosshairLine, styles.crosshairHorizontal]} />
            <View style={[styles.crosshairLine, styles.crosshairVertical]} />
          </View>
        </View>
      </TouchableOpacity>
    );
  },
);

RecenterButton.displayName = 'RecenterButton';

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
  iconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#666',
  },
  outerCircleActive: {
    borderColor: '#4285F4',
  },
  innerCircle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#666',
  },
  innerCircleActive: {
    backgroundColor: '#4285F4',
  },
  crosshair: {
    position: 'absolute',
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crosshairLine: {
    position: 'absolute',
    backgroundColor: '#666',
  },
  crosshairHorizontal: {
    width: 24,
    height: 1,
  },
  crosshairVertical: {
    width: 1,
    height: 24,
  },
});

export default RecenterButton;
