import { supabase } from '../lib/supabase';
import { Order, OrderItem } from '../types';

export const ordersService = {
  // Get all orders for a customer
  async getCustomerOrders(customerId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get all orders (admin)
  async getAllOrders(): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get order by ID
  async getOrderById(orderId: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error) throw error;
    return data;
  },

  // Create new order
  async createOrder(order: {
    customer_id: string;
    customer_name: string;
    customer_phone?: string;
    items: OrderItem[];
    total_price: number;
    measurement_id?: string;
    catalog_id?: string;
    notes?: string;
    delivery_address?: string;
  }): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_id: order.customer_id,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        items: order.items,
        total_price: order.total_price,
        measurement_id: order.measurement_id,
        catalog_id: order.catalog_id,
        notes: order.notes,
        delivery_address: order.delivery_address,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update order
  async updateOrder(orderId: string, updates: Partial<Order>): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update order status
  async updateOrderStatus(
    orderId: string,
    status: 'pending' | 'in-progress' | 'completed' | 'cancelled' | 'accepted'
  ): Promise<Order> {
    return this.updateOrder(orderId, { status });
  },

  // Delete order
  async deleteOrder(orderId: string): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (error) throw error;
  },

  // Get orders by status
  async getOrdersByStatus(status: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },
};

