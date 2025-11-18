import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { AdminTabNavigator } from './AdminTabNavigator';
import { MessagesScreen } from '../screens/customer/MessagesScreen';
import { NotificationsScreen } from '../screens/customer/NotificationsScreen';

const Stack = createStackNavigator();

export const AdminNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="AdminTabs" 
        component={AdminTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Messages" 
        component={MessagesScreen}
        options={{ 
          title: 'Messages',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{ 
          title: 'Notifications',
          headerBackTitle: 'Back',
        }}
      />
    </Stack.Navigator>
  );
};
