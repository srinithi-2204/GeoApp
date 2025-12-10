import React, {memo, useState} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Alert,
  ActivityIndicator,
} from 'react-native';

export interface SOSButtonProps {
  onSOS?: () => Promise<void>;
  disabled?: boolean;
  size?: number;
  style?: object;
}

export const SOSButton: React.FC<SOSButtonProps> = memo(
  ({onSOS, disabled = false, size = 60, style}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [pressCount, setPressCount] = useState(0);

    const handlePress = () => {
      if (disabled || isLoading) {
        return;
      }

      if (pressCount === 0) {
        setPressCount(1);
        Alert.alert(
          'Emergency SOS',
          'Press again to confirm sending SOS alert to all riders.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => setPressCount(0),
            },
            {
              text: 'Confirm',
              style: 'destructive',
              onPress: handleConfirm,
            },
          ],
        );
      }
    };

    const handleConfirm = async () => {
      if (!onSOS) {
        setPressCount(0);
        return;
      }

      setIsLoading(true);
      try {
        await onSOS();
        Alert.alert('SOS Sent', 'Emergency alert has been sent to all riders.');
      } catch (error) {
        Alert.alert('Error', 'Failed to send SOS alert. Please try again.');
      } finally {
        setIsLoading(false);
        setPressCount(0);
      }
    };

    return (
      <TouchableOpacity
        style={[
          styles.container,
          {width: size, height: size, borderRadius: size / 2},
          disabled && styles.disabled,
          style,
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
        disabled={disabled || isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <View style={styles.content}>
            <Text style={[styles.sosText, {fontSize: size * 0.3}]}>SOS</Text>
          </View>
        )}
        <View
          style={[
            styles.pulse,
            {
              width: size + 10,
              height: size + 10,
              borderRadius: (size + 10) / 2,
            },
          ]}
        />
      </TouchableOpacity>
    );
  },
);

SOSButton.displayName = 'SOSButton';

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F44336',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F44336',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  disabled: {
    backgroundColor: '#BDBDBD',
    shadowColor: '#000',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  pulse: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#F44336',
    opacity: 0.3,
  },
});

export default SOSButton;
