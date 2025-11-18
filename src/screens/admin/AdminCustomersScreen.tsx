import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Input } from '../../components';
import { colors, spacing, typography, borderRadius, shadows } from '../../theme';
import { usersService } from '../../services/users';
import { ordersService } from '../../services/orders';
import { User } from '../../types';

interface CustomerWithOrders extends User {
  orderCount: number;
}

export const AdminCustomersScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState<CustomerWithOrders[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const customerUsers = await usersService.getCustomers();
      
      // Get order count for each customer
      const customersWithOrders = await Promise.all(
        customerUsers.map(async (customer) => {
          const orderCount = await usersService.getUserOrderCount(customer.id);
          return { ...customer, orderCount };
        })
      );

      setCustomers(customersWithOrders);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Input
          placeholder="Search customers..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="search-outline"
          containerStyle={styles.searchInput}
        />
      </View>

      <ScrollView style={styles.scrollView}>
        {filteredCustomers.length > 0 ? (
          filteredCustomers.map(customer => (
            <Card
              key={customer.id}
              onPress={() => console.log('Customer Details', customer.id)}
            >
              <View style={styles.customerRow}>
                <View style={styles.avatar}>
                  {customer.profile_image_url ? (
                    <Text style={styles.avatarText}>
                      {customer.name?.charAt(0).toUpperCase() || 'U'}
                    </Text>
                  ) : (
                    <Ionicons name="person" size={32} color={colors.white} />
                  )}
                </View>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{customer.name}</Text>
                  <Text style={styles.customerEmail}>{customer.email}</Text>
                  {customer.phone && (
                    <Text style={styles.customerPhone}>{customer.phone}</Text>
                  )}
                </View>
                <View style={styles.customerStats}>
                  <Text style={styles.ordersCount}>{customer.orderCount || 0}</Text>
                  <Text style={styles.ordersLabel}>Orders</Text>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color={colors.lightGray} />
            <Text style={styles.emptyText}>No customers found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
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
    backgroundColor: colors.white,
    padding: spacing.md,
    ...shadows.small,
  },
  searchInput: {
    marginBottom: 0,
  },
  scrollView: {
    flex: 1,
    padding: spacing.md,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.h3,
    color: colors.white,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    ...typography.h4,
    color: colors.textPrimary,
  },
  customerEmail: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  customerPhone: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  customerStats: {
    alignItems: 'center',
  },
  ordersCount: {
    ...typography.h3,
    color: colors.primary,
  },
  ordersLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl * 2,
  },
  emptyText: {
    ...typography.body1,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});
