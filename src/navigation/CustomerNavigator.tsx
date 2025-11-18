import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { CustomerTabNavigator } from './CustomerTabNavigator';
import { MeasurementsScreen } from '../screens/customer/MeasurementsScreen';
import { AIMeasurementScreen } from '../screens/customer/AIMeasurementScreen';
import { MessagesScreen } from '../screens/customer/MessagesScreen';
import { NotificationsScreen } from '../screens/customer/NotificationsScreen';
import { CatalogScreen } from '../screens/customer/CatalogScreen';
import { OrderDetailsScreen } from '../screens/customer/OrderDetailsScreen';

const Stack = createStackNavigator();

export const CustomerNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CustomerTabs" 
        component={CustomerTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Measurements" 
        component={MeasurementsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="AIMeasurement" 
        component={AIMeasurementScreen}
        options={{ 
          title: 'AI Body Measurement',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen 
        name="Messages" 
        component={MessagesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Catalog" 
        component={CatalogScreen}
        options={{ 
          title: 'Catalog',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen 
        name="OrderDetails" 
        component={OrderDetailsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
