import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Card } from '../../components';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { useApp } from '../../context/AppContext';

const { width } = Dimensions.get('window');

export const AdminAnalyticsScreen: React.FC = () => {
  const { orders } = useApp();

  const today = new Date();
  const thisMonth = today.getMonth();
  const thisYear = today.getFullYear();

  const monthlyOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt);
    return orderDate.getMonth() === thisMonth && orderDate.getFullYear() === thisYear;
  });

  const monthlyRevenue = monthlyOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const avgOrderValue = monthlyOrders.length > 0 ? monthlyRevenue / monthlyOrders.length : 0;

  const statusBreakdown = {
    pending: orders.filter(o => o.status === 'pending').length,
    inProgress: orders.filter(o => o.status === 'in-progress').length,
    completed: orders.filter(o => o.status === 'completed').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  const metrics = [
    { label: 'Total Orders', value: orders.length, icon: '📦', color: colors.primary },
    { label: 'Monthly Orders', value: monthlyOrders.length, icon: '📅', color: colors.info },
    { label: 'Monthly Revenue', value: `$${monthlyRevenue.toFixed(2)}`, icon: '💰', color: colors.success },
    { label: 'Avg Order Value', value: `$${avgOrderValue.toFixed(2)}`, icon: '📊', color: colors.secondary },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.metricsGrid}>
        {metrics.map((metric, index) => (
          <Card key={index} style={styles.metricCard}>
            <Text style={styles.metricIcon}>{metric.icon}</Text>
            <Text style={[styles.metricValue, { color: metric.color }]}>{metric.value}</Text>
            <Text style={styles.metricLabel}>{metric.label}</Text>
          </Card>
        ))}
      </View>

      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Order Status Breakdown</Text>
        <View style={styles.statusList}>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { backgroundColor: colors.warning }]} />
            <Text style={styles.statusLabel}>Pending</Text>
            <Text style={styles.statusValue}>{statusBreakdown.pending}</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { backgroundColor: colors.info }]} />
            <Text style={styles.statusLabel}>In Progress</Text>
            <Text style={styles.statusValue}>{statusBreakdown.inProgress}</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
            <Text style={styles.statusLabel}>Completed</Text>
            <Text style={styles.statusValue}>{statusBreakdown.completed}</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, { backgroundColor: colors.error }]} />
            <Text style={styles.statusLabel}>Cancelled</Text>
            <Text style={styles.statusValue}>{statusBreakdown.cancelled}</Text>
          </View>
        </View>
      </Card>

      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Top Services</Text>
        <View style={styles.serviceList}>
          <View style={styles.serviceItem}>
            <Text style={styles.serviceName}>Custom Suit</Text>
            <View style={styles.serviceBar}>
              <View style={[styles.serviceProgress, { width: '80%' }]} />
            </View>
            <Text style={styles.serviceCount}>45</Text>
          </View>
          <View style={styles.serviceItem}>
            <Text style={styles.serviceName}>Alterations</Text>
            <View style={styles.serviceBar}>
              <View style={[styles.serviceProgress, { width: '60%' }]} />
            </View>
            <Text style={styles.serviceCount}>32</Text>
          </View>
          <View style={styles.serviceItem}>
            <Text style={styles.serviceName}>Wedding Dress</Text>
            <View style={styles.serviceBar}>
              <View style={[styles.serviceProgress, { width: '40%' }]} />
            </View>
            <Text style={styles.serviceCount}>21</Text>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
  },
  metricCard: {
    width: (width - spacing.md * 3) / 2,
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  metricIcon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  metricValue: {
    ...typography.h3,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  chartCard: {
    margin: spacing.md,
    marginTop: 0,
  },
  chartTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  statusList: {
    gap: spacing.md,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.sm,
  },
  statusLabel: {
    ...typography.body1,
    color: colors.textPrimary,
    flex: 1,
  },
  statusValue: {
    ...typography.h4,
    color: colors.primary,
  },
  serviceList: {
    gap: spacing.md,
  },
  serviceItem: {
    marginBottom: spacing.md,
  },
  serviceName: {
    ...typography.body1,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  serviceBar: {
    height: 8,
    backgroundColor: colors.lightGray,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  serviceProgress: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  serviceCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
