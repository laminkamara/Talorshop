import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components';
import { colors, spacing, typography, borderRadius } from '../../theme';

export const AIMeasurementScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const handleCapture = () => {
    // In a real app, this would open the camera
    navigation.navigate('Measurements');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.cameraCircle}>
            <Ionicons name="camera" size={80} color={colors.darkGray} />
          </View>
        </View>

        <Text style={styles.title}>Capture Your Front Image</Text>
        <Text style={styles.instructions}>
          Stand straight with your arms relaxed at your sides. Ensure good lighting and a clear background for accurate measurement.
        </Text>

        <Button
          title="Capture Front Image"
          onPress={handleCapture}
          size="large"
          style={styles.captureButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: spacing.xl * 2,
  },
  cameraCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  instructions: {
    ...typography.body1,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl * 2,
    lineHeight: 24,
  },
  captureButton: {
    width: '100%',
  },
});
