import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components';
import { colors, spacing, typography, borderRadius, shadows } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { measurementsService } from '../../services/measurements';

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, logout, updateProfile } = useAuth();
  const { measurements, refreshMeasurements } = useApp();

  useEffect(() => {
    if (user) {
      refreshMeasurements();
    }
  }, [user]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleDeleteMeasurement = async (measurementId: string) => {
    Alert.alert(
      'Delete Measurement',
      'Are you sure you want to delete this measurement?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await measurementsService.deleteMeasurement(measurementId);
              await refreshMeasurements();
              Alert.alert('Success', 'Measurement deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete measurement');
            }
          },
        },
      ]
    );
  };

  const handleEditMeasurement = (measurementId: string) => {
    navigation.navigate('Measurements', { measurementId });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            {user?.profile_image_url ? (
              <Text style={styles.avatarText}>
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </Text>
            ) : (
              <Ionicons name="person" size={48} color={colors.white} />
            )}
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Ionicons name="camera" size={20} color={colors.white} />
          </TouchableOpacity>
        </View>
        <Text style={styles.name}>{user?.name || 'User'}</Text>
        <Text style={styles.email}>{user?.email || ''}</Text>
        {user?.phone && <Text style={styles.phone}>{user.phone}</Text>}
      </View>

      <View style={styles.actionsContainer}>
        <Button
          title="Edit Profile"
          onPress={() => navigation.navigate('EditProfile')}
          variant="primary"
          style={styles.actionButton}
        />
        <Button
          title="View Measurements"
          onPress={() => navigation.navigate('Measurements')}
          variant="outline"
          style={styles.actionButton}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Saved Measurements</Text>
        
        {measurements.length > 0 ? (
          measurements.map(measurement => (
            <View key={measurement.id} style={styles.measurementItem}>
              <View style={styles.measurementInfo}>
                <Text style={styles.measurementName}>
                  {measurement.name || 'Unnamed Measurement'}
                </Text>
                <Text style={styles.measurementDate}>
                  {new Date(measurement.created_at).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.measurementActions}>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => handleEditMeasurement(measurement.id)}
                >
                  <Ionicons name="create-outline" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => handleDeleteMeasurement(measurement.id)}
                >
                  <Ionicons name="trash-outline" size={24} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No saved measurements</Text>
        )}

        <Button
          title="Add New Measurement"
          onPress={() => navigation.navigate('Measurements')}
          variant="outline"
          style={styles.addMeasurementButton}
        />
      </View>

      <View style={styles.logoutContainer}>
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="text"
          style={styles.logoutButton}
          textStyle={styles.logoutText}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.white,
    padding: spacing.xl,
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    ...typography.h1,
    color: colors.white,
  },
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#A8B3E8',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  name: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  email: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  phone: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  actionsContainer: {
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  actionButton: {
    marginBottom: spacing.md,
  },
  section: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    fontWeight: 'bold',
  },
  measurementItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  measurementInfo: {
    flex: 1,
  },
  measurementName: {
    ...typography.body1,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  measurementDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  measurementActions: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  addMeasurementButton: {
    marginTop: spacing.md,
  },
  logoutContainer: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  logoutButton: {
    backgroundColor: 'transparent',
  },
  logoutText: {
    color: colors.error,
  },
  emptyText: {
    ...typography.body2,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
