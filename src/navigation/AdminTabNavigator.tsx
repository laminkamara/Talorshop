import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import {
  AdminDashboardScreen,
  AdminOrdersScreen,
  AdminCustomersScreen,
  AdminAnalyticsScreen,
  AdminCatalogScreen,
} from '../screens/admin';
import { ProfileScreen } from '../screens/customer/ProfileScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

export const AdminTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'AdminOrders') {
            iconName = focused ? 'bag' : 'bag-outline';
          } else if (route.name === 'AdminCatalog') {
            iconName = focused ? 'albums' : 'albums-outline';
          } else if (route.name === 'AdminCustomers') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray,
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.white,
        },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={AdminDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="AdminOrders" 
        component={AdminOrdersScreen}
        options={{ title: 'Orders' }}
      />
      <Tab.Screen 
        name="AdminCatalog" 
        component={AdminCatalogScreen}
        options={{ title: 'Catalog' }}
      />
      <Tab.Screen 
        name="AdminCustomers" 
        component={AdminCustomersScreen}
        options={{ title: 'Customers' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};
