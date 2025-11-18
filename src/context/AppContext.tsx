import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, Measurement, Booking } from '../types';
import { useAuth } from './AuthContext';
import {
  ordersService,
  measurementsService,
  bookingsService,
} from '../services';

interface AppContextType {
  orders: Order[];
  measurements: Measurement[];
  bookings: Booking[];
  isLoading: boolean;
  refreshOrders: () => Promise<void>;
  refreshMeasurements: () => Promise<void>;
  refreshBookings: () => Promise<void>;
  addOrder: (order: Omit<Order, 'id' | 'created_at' | 'updated_at' | 'order_number'>) => Promise<Order>;
  updateOrder: (orderId: string, updates: Partial<Order>) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  addMeasurement: (measurement: Omit<Measurement, 'id' | 'created_at' | 'updated_at'>) => Promise<Measurement>;
  updateMeasurement: (measurementId: string, updates: Partial<Measurement>) => Promise<void>;
  addBooking: (booking: Omit<Booking, 'id' | 'created_at' | 'updated_at'>) => Promise<Booking>;
  updateBooking: (bookingId: string, updates: Partial<Booking>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadInitialData();
    } else {
      setOrders([]);
      setMeasurements([]);
      setBookings([]);
      setIsLoading(false);
    }
  }, [user]);

  const loadInitialData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      await Promise.all([
        refreshOrders(),
        refreshMeasurements(),
        refreshBookings(),
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshOrders = async () => {
    if (!user) return;

    try {
      const data = user.role === 'admin'
        ? await ordersService.getAllOrders()
        : await ordersService.getCustomerOrders(user.id);
      setOrders(data);
    } catch (error) {
      console.error('Error refreshing orders:', error);
      throw error;
    }
  };

  const refreshMeasurements = async () => {
    if (!user) return;

    try {
      const data = await measurementsService.getUserMeasurements(user.id);
      setMeasurements(data);
    } catch (error) {
      console.error('Error refreshing measurements:', error);
      throw error;
    }
  };

  const refreshBookings = async () => {
    if (!user) return;

    try {
      const data = user.role === 'admin'
        ? await bookingsService.getAllBookings()
        : await bookingsService.getCustomerBookings(user.id);
      setBookings(data);
    } catch (error) {
      console.error('Error refreshing bookings:', error);
      throw error;
    }
  };

  const addOrder = async (
    order: Omit<Order, 'id' | 'created_at' | 'updated_at' | 'order_number'>
  ): Promise<Order> => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newOrder = await ordersService.createOrder({
        customer_id: order.customer_id,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone || null,
        items: Array.isArray(order.items) ? order.items : [],
        total_price: order.total_price,
        measurement_id: order.measurement_id || undefined,
        catalog_id: order.catalog_id || undefined,
        notes: order.notes || undefined,
        delivery_address: order.delivery_address || undefined,
      });

      setOrders([newOrder, ...orders]);
      return newOrder;
    } catch (error) {
      console.error('Error adding order:', error);
      throw error;
    }
  };

  const updateOrder = async (orderId: string, updates: Partial<Order>): Promise<void> => {
    try {
      await ordersService.updateOrder(orderId, updates);
      await refreshOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      throw error;
    }
  };

  const deleteOrder = async (orderId: string): Promise<void> => {
    try {
      await ordersService.deleteOrder(orderId);
      setOrders(orders.filter(order => order.id !== orderId));
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  };

  const addMeasurement = async (
    measurement: Omit<Measurement, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Measurement> => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newMeasurement = await measurementsService.createMeasurement({
        user_id: measurement.user_id,
        name: measurement.name || undefined,
        source: measurement.source || 'manual',
        values: measurement.values,
        images: measurement.images || undefined,
        height_cm: measurement.height_cm || undefined,
        confidence: measurement.confidence || undefined,
      });

      setMeasurements([newMeasurement, ...measurements]);
      return newMeasurement;
    } catch (error) {
      console.error('Error adding measurement:', error);
      throw error;
    }
  };

  const updateMeasurement = async (
    measurementId: string,
    updates: Partial<Measurement>
  ): Promise<void> => {
    try {
      await measurementsService.updateMeasurement(measurementId, updates);
      await refreshMeasurements();
    } catch (error) {
      console.error('Error updating measurement:', error);
      throw error;
    }
  };

  const addBooking = async (
    booking: Omit<Booking, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Booking> => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newBooking = await bookingsService.createBooking({
        customer_id: booking.customer_id,
        customer_name: booking.customer_name,
        date: booking.date,
        time: booking.time,
        service: booking.service,
        notes: booking.notes || undefined,
      });

      setBookings([newBooking, ...bookings]);
      return newBooking;
    } catch (error) {
      console.error('Error adding booking:', error);
      throw error;
    }
  };

  const updateBooking = async (bookingId: string, updates: Partial<Booking>): Promise<void> => {
    try {
      await bookingsService.updateBooking(bookingId, updates);
      await refreshBookings();
    } catch (error) {
      console.error('Error updating booking:', error);
      throw error;
    }
  };

  return (
    <AppContext.Provider
      value={{
        orders,
        measurements,
        bookings,
        isLoading,
        refreshOrders,
        refreshMeasurements,
        refreshBookings,
        addOrder,
        updateOrder,
        deleteOrder,
        addMeasurement,
        updateMeasurement,
        addBooking,
        updateBooking,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
