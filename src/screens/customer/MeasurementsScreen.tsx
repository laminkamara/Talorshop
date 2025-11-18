import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../../components';
import { colors, spacing, typography, borderRadius, shadows } from '../../theme';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Measurement } from '../../types';

export const MeasurementsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { measurements, addMeasurement, updateMeasurement, refreshMeasurements } = useApp();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [measurementName, setMeasurementName] = useState('');
  const [formData, setFormData] = useState<Record<string, number>>({});

  const measurementFields = [
    { key: 'shoulder', label: 'Shoulder', unit: 'in' },
    { key: 'chest', label: 'Chest', unit: 'in' },
    { key: 'waist', label: 'Waist', unit: 'in' },
    { key: 'hips', label: 'Hips', unit: 'in' },
    { key: 'sleeveLength', label: 'Sleeve Length', unit: 'in' },
    { key: 'shirtLength', label: 'Shirt Length', unit: 'in' },
    { key: 'inseam', label: 'Inseam', unit: 'in' },
    { key: 'outseam', label: 'Outseam', unit: 'in' },
    { key: 'neck', label: 'Neck', unit: 'in' },
    { key: 'thighCircumference', label: 'Thigh Circumference', unit: 'in' },
    { key: 'calfCircumference', label: 'Calf Circumference', unit: 'in' },
    { key: 'wristCircumference', label: 'Wrist Circumference', unit: 'in' },
    { key: 'bicepCircumference', label: 'Bicep Circumference', unit: 'in' },
    { key: 'forearmCircumference', label: 'Forearm Circumference', unit: 'in' },
  ];

  useEffect(() => {
    if (user) {
      refreshMeasurements();
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) {
      Alert.alert('Error', 'Please login to save measurements');
      return;
    }

    setIsSaving(true);
    try {
      const values: Record<string, number> = {};
      measurementFields.forEach(field => {
        if (formData[field.key] && formData[field.key] > 0) {
          values[field.key] = formData[field.key];
        }
      });

      if (Object.keys(values).length === 0) {
        Alert.alert('Error', 'Please enter at least one measurement');
        setIsSaving(false);
        return;
      }

      await addMeasurement({
        user_id: user.id,
        name: measurementName || 'My Measurements',
        source: 'manual',
        values: values,
      });

      Alert.alert('Success', 'Measurements saved successfully!');
      setIsEditing(false);
      setFormData({});
      setMeasurementName('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save measurements');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async (measurementId: string) => {
    setIsSaving(true);
    try {
      const values: Record<string, number> = {};
      measurementFields.forEach(field => {
        if (formData[field.key] && formData[field.key] > 0) {
          values[field.key] = formData[field.key];
        }
      });

      await updateMeasurement(measurementId, {
        name: measurementName || 'My Measurements',
        values: values,
      });

      Alert.alert('Success', 'Measurements updated successfully!');
      setIsEditing(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update measurements');
    } finally {
      setIsSaving(false);
    }
  };

  const loadMeasurement = (measurement: Measurement) => {
    if (measurement.values) {
      setFormData(measurement.values);
      setMeasurementName(measurement.name || '');
      setIsEditing(true);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Measurements</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.content}>
        <Input
          label="Measurement Set Name (Optional)"
          placeholder="e.g., Tailored Suit Fit"
          value={measurementName}
          onChangeText={setMeasurementName}
          containerStyle={styles.nameInput}
        />

        <Text style={styles.subtitle}>Body Measurements</Text>
        
        <View style={styles.form}>
          {measurementFields.map(field => (
            <View key={field.key} style={styles.inputGroup}>
              <Text style={styles.label}>{field.label}</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="0.0"
                  value={formData[field.key]?.toString() || ''}
                  onChangeText={(value: string) => {
                    const numValue = parseFloat(value) || 0;
                    setFormData({ ...formData, [field.key]: numValue });
                  }}
                  keyboardType="decimal-pad"
                  placeholderTextColor={colors.gray}
                />
                <Text style={styles.unit}>{field.unit}</Text>
              </View>
            </View>
          ))}
        </View>

        <Button
          title={isSaving ? "Saving..." : "Save Measurements"}
          onPress={handleSave}
          loading={isSaving}
          style={styles.saveButton}
        />

        {/* Saved Measurements List */}
        {measurements.length > 0 && (
          <View style={styles.savedSection}>
            <Text style={styles.sectionTitle}>Saved Measurements</Text>
            {measurements.map((measurement) => (
              <View key={measurement.id} style={styles.savedItem}>
                <View style={styles.savedInfo}>
                  <Text style={styles.savedName}>{measurement.name || 'Unnamed Measurement'}</Text>
                  <Text style={styles.savedDate}>
                    {new Date(measurement.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.savedActions}>
                  <TouchableOpacity
                    onPress={() => loadMeasurement(measurement)}
                    style={styles.iconButton}
                  >
                    <Ionicons name="create-outline" size={24} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    ...shadows.small,
  },
  backButton: {
    marginRight: spacing.sm,
  },
  title: {
    ...typography.h4,
    color: colors.textPrimary,
    flex: 1,
  },
  headerRight: {
    width: 24,
  },
  content: {
    padding: spacing.lg,
  },
  nameInput: {
    marginBottom: spacing.lg,
  },
  subtitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  form: {
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    ...typography.h4,
    color: colors.textPrimary,
  },
  unit: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  saveButton: {
    backgroundColor: '#6B9BD1',
    marginTop: spacing.md,
  },
  savedSection: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    fontWeight: 'bold',
  },
  savedItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  savedInfo: {
    flex: 1,
  },
  savedName: {
    ...typography.body1,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  savedDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  savedActions: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
});
