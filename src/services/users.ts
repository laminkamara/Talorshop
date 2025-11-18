import { supabase } from '../lib/supabase';
import { User } from '../types';

export const usersService = {
  // Get all users (admin only)
  async getAllUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get customers only
  async getCustomers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'customer')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get user by ID
  async getUserById(userId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  // Get user order count
  async getUserOrderCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', userId);

    if (error) throw error;
    return count || 0;
  },

  // Get admin user ID (first admin user found)
  async getAdminUserId(): Promise<string | null> {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin')
      .eq('is_active', true)
      .limit(1)
      .single();

    if (error) {
      console.error('Error fetching admin user ID:', error);
      return null;
    }
    return data?.id || null;
  },
};

