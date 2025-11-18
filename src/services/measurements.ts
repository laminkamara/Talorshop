import { supabase } from '../lib/supabase';
import { Measurement } from '../types';

export const measurementsService = {
  // Get all measurements for a user
  async getUserMeasurements(userId: string): Promise<Measurement[]> {
    const { data, error } = await supabase
      .from('measurements')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get measurement by ID
  async getMeasurementById(measurementId: string): Promise<Measurement | null> {
    const { data, error } = await supabase
      .from('measurements')
      .select('*')
      .eq('id', measurementId)
      .single();

    if (error) throw error;
    return data;
  },

  // Create measurement
  async createMeasurement(measurement: {
    user_id: string;
    name?: string;
    source?: string;
    values: any;
    images?: any;
    height_cm?: number;
    confidence?: number;
  }): Promise<Measurement> {
    const { data, error } = await supabase
      .from('measurements')
      .insert({
        ...measurement,
        status: 'completed',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update measurement
  async updateMeasurement(
    measurementId: string,
    updates: Partial<Measurement>
  ): Promise<Measurement> {
    const { data, error } = await supabase
      .from('measurements')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', measurementId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete measurement
  async deleteMeasurement(measurementId: string): Promise<void> {
    const { error } = await supabase
      .from('measurements')
      .delete()
      .eq('id', measurementId);

    if (error) throw error;
  },
};

