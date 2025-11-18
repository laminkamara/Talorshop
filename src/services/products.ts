import { supabase } from '../lib/supabase';
import { Product } from '../types';
import { storageService } from './storage';

export const productsService = {
  // Get all products
  async getAllProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('catalogs')
      .select('*')
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get product by ID
  async getProductById(productId: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('catalogs')
      .select('*')
      .eq('id', productId)
      .single();

    if (error) throw error;
    return data;
  },

  // Get products by category
  async getProductsByCategory(category: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('catalogs')
      .select('*')
      .eq('category', category)
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Search products
  async searchProducts(query: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('catalogs')
      .select('*')
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Create product (admin)
  async createProduct(product: {
    title: string;
    description?: string;
    category?: string;
    price: number;
    stock_quantity: number;
    images?: any;
    tags?: string[];
    specifications?: any;
    imageFile?: { uri: string; type?: string; name?: string };
  }): Promise<Product> {
    let imageUrls = product.images || [];
    const { imageFile, ...productData } = product;

    // First create the product to get the ID
    const { data: createdProduct, error: createError } = await supabase
      .from('catalogs')
      .insert({
        ...productData,
        images: imageUrls,
        is_available: true,
        status: 'active',
      })
      .select()
      .single();

    if (createError) throw createError;

    // Upload image if provided (using the actual product ID)
    if (imageFile && createdProduct) {
      try {
        const imageUrl = await storageService.uploadImage(
          'catalog-images',
          `products/${createdProduct.id}`,
          imageFile
        );
        imageUrls = [imageUrl];

        // Update product with image URL
        const { data: updatedProduct, error: updateError } = await supabase
          .from('catalogs')
          .update({ images: imageUrls })
          .eq('id', createdProduct.id)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating product with image:', updateError);
          return createdProduct;
        }

        return updatedProduct;
      } catch (error) {
        console.error('Error uploading image:', error);
        // Return product without image if upload fails
        return createdProduct;
      }
    }

    return createdProduct;
  },

  // Update product (admin)
  async updateProduct(
    productId: string,
    updates: Partial<Product> & { imageFile?: { uri: string; type?: string; name?: string } }
  ): Promise<Product> {
    let imageUrls = updates.images;

    // Upload new image if provided
    if (updates.imageFile) {
      try {
        const imageUrl = await storageService.uploadImage(
          'catalog-images',
          `products/${productId}`,
          updates.imageFile
        );
        imageUrls = [imageUrl];
      } catch (error) {
        console.error('Error uploading image:', error);
        // Continue without updating image if upload fails
      }
    }

    const { imageFile, ...updateData } = updates;

    const { data, error } = await supabase
      .from('catalogs')
      .update({
        ...updateData,
        images: imageUrls !== undefined ? imageUrls : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq('id', productId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete product (admin)
  async deleteProduct(productId: string): Promise<void> {
    const { error } = await supabase
      .from('catalogs')
      .delete()
      .eq('id', productId);

    if (error) throw error;
  },
};

