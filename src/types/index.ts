export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'customer' | 'admin';
  profile_image_url?: string | null;
  address?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Order {
  id: string;
  order_number?: string | null;
  customer_id: string;
  admin_id?: string | null;
  catalog_id?: string | null;
  measurement_id?: string | null;
  customer_name: string;
  customer_phone?: string | null;
  items: OrderItem[] | any; // JSONB from database
  total_price: number;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled' | 'accepted';
  notes?: string | null;
  delivery_address?: string | null;
  estimated_delivery?: string | null;
  actual_delivery?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id?: string;
  name: string;
  quantity: number;
  price: number;
  measurement_id?: string | null;
  fabric?: string;
  design?: string;
  notes?: string;
}

export interface Measurement {
  id: string;
  user_id: string;
  name?: string | null; // Measurement set name
  source?: string; // 'ai' | 'manual'
  images?: any; // JSONB
  values: any; // JSONB - contains all measurement fields
  confidence?: number | null;
  height_cm?: number | null;
  status?: string; // 'pending' | 'completed' | 'error'
  error?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  customer_name: string;
  date: string; // Date format
  time: string; // Time format
  service: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  price: number;
  images?: any; // JSONB array
  stock_quantity: number;
  is_available: boolean;
  status?: string | null;
  tags?: string[] | null;
  specifications?: any; // JSONB
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name?: string | null;
  content: string;
  type?: string; // 'text' | 'image' | 'voice'
  media_url?: string | null;
  is_read: boolean;
  is_delivered: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title?: string | null;
  message?: string | null;
  category?: string | null;
  type?: string | null; // 'order' | 'message' | 'payment' | 'system'
  data?: any; // JSONB
  is_read: boolean;
  action_url?: string | null;
  image_url?: string | null;
  created_at: string;
}
