import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components';
import { colors, spacing, typography, borderRadius, shadows } from '../../theme';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ordersService } from '../../services/orders';
import { measurementsService } from '../../services/measurements';
import { Order, Measurement } from '../../types';

export const OrderDetailsScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const orderId = route.params?.orderId;
  const { user } = useAuth();
  const { updateOrder } = useApp();
  const [order, setOrder] = useState<Order | null>(null);
  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrderDetails();
  }, [orderId]);

  const loadOrderDetails = async () => {
    if (!orderId) return;

    setIsLoading(true);
    try {
      const orderData = await ordersService.getOrderById(orderId);
      setOrder(orderData);

      if (orderData?.measurement_id) {
        const measurementData = await measurementsService.getMeasurementById(orderData.measurement_id);
        setMeasurement(measurementData);
      }
    } catch (error) {
      console.error('Error loading order details:', error);
      Alert.alert('Error', 'Failed to load order details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!order) return;
    try {
      await updateOrder(order.id, { status: 'accepted' });
      Alert.alert('Success', 'Order accepted');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to accept order');
    }
  };

  const handleDecline = async () => {
    if (!order) return;
    try {
      await updateOrder(order.id, { status: 'cancelled' });
      Alert.alert('Success', 'Order declined');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to decline order');
    }
  };

  const handleMarkCompleted = async () => {
    if (!order) return;
    try {
      await updateOrder(order.id, { status: 'completed' });
      Alert.alert('Success', 'Order marked as completed');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update order');
    }
  };

  const formatMeasurements = () => {
    if (!measurement?.values) return [];
    
    const values = measurement.values;
    const measurements: { type: string; value: string }[] = [];
    
    // Extract measurement values from JSONB
    if (values.chest) measurements.push({ type: 'Chest', value: `${values.chest} cm` });
    if (values.waist) measurements.push({ type: 'Waist', value: `${values.waist} cm` });
    if (values.hips) measurements.push({ type: 'Hips', value: `${values.hips} cm` });
    if (values.shoulder) measurements.push({ type: 'Shoulder', value: `${values.shoulder} cm` });
    if (values.sleeveLength) measurements.push({ type: 'Sleeve Length', value: `${values.sleeveLength} cm` });
    if (values.shirtLength) measurements.push({ type: 'Shirt Length', value: `${values.shirtLength} cm` });
    if (values.inseam) measurements.push({ type: 'Inseam', value: `${values.inseam} cm` });
    
    return measurements;
  };

  const getFirstItemName = () => {
    if (!order) return 'Order Item';
    if (Array.isArray(order.items) && order.items.length > 0) {
      return order.items[0].name || 'Custom Order';
    }
    return 'Custom Order';
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  const measurements = formatMeasurements();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Customer Info */}
        <View style={styles.customerCard}>
          <View style={styles.customerHeader}>
            <View style={styles.customerAvatar}>
              <Ionicons name="person" size={32} color={colors.white} />
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{order.customer_name}</Text>
              {order.customer_phone && (
                <View style={styles.contactRow}>
                  <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.contactText}>{order.customer_phone}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Order Info */}
        <View style={styles.orderInfoCard}>
          <Text style={styles.orderTitle}>{getFirstItemName()}</Text>
          <View style={styles.orderMeta}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
              <Text style={styles.statusText}>{order.status}</Text>
            </View>
            <Text style={styles.orderId}>
              Order {order.order_number || order.id.substring(0, 8)}
            </Text>
          </View>
          <Text style={styles.orderPrice}>${order.total_price.toFixed(2)}</Text>
        </View>

        {/* Measurements */}
        {measurements.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Measurements</Text>
            </View>
            <View style={styles.measurementsTable}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableHeaderText}>Type</Text>
                <Text style={styles.tableHeaderText}>Value</Text>
              </View>
              {measurements.map((measurement, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{measurement.type}</Text>
                  <Text style={styles.tableCellValue}>{measurement.value}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Order Notes */}
        {order.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Notes</Text>
            <Text style={styles.notesText}>{order.notes}</Text>
          </View>
        )}

        {/* Action Buttons - Only show for admin */}
        {user?.role === 'admin' && (
          <View style={styles.actionsContainer}>
            {order.status === 'pending' && (
              <>
                <Button
                  title="Accept Order"
                  onPress={handleAccept}
                  style={styles.acceptButton}
                />
                <Button
                  title="Decline Order"
                  onPress={handleDecline}
                  variant="outline"
                  style={styles.declineButton}
                  textStyle={styles.declineText}
                />
              </>
            )}
            {order.status === 'in-progress' && (
              <Button
                title="Mark as Completed"
                onPress={handleMarkCompleted}
                variant="outline"
                style={styles.completeButton}
              />
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return '#F5E6D3';
    case 'in-progress':
      return '#D4E4F7';
    case 'completed':
      return '#D4F4DD';
    case 'accepted':
      return '#F5DEB3';
    default:
      return colors.lightGray;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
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
  headerTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    flex: 1,
  },
  headerRight: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  customerCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6B9BD1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  contactText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  orderInfoCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  orderTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  orderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  orderId: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  orderPrice: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    fontWeight: 'bold',
  },
  measurementsTable: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  tableHeaderText: {
    ...typography.body2,
    color: colors.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tableCell: {
    ...typography.body2,
    color: colors.textPrimary,
    flex: 1,
  },
  tableCellValue: {
    ...typography.body2,
    color: colors.textPrimary,
    flex: 1,
    fontWeight: '600',
  },
  notesText: {
    ...typography.body2,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  actionsContainer: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    marginBottom: spacing.xl,
  },
  acceptButton: {
    backgroundColor: '#6B9BD1',
    marginBottom: spacing.md,
  },
  declineButton: {
    borderColor: '#E57373',
    marginBottom: spacing.md,
  },
  declineText: {
    color: '#E57373',
  },
  completeButton: {
    borderColor: colors.success,
  },
  errorText: {
    ...typography.body1,
    color: colors.error,
  },
});
