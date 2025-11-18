// Storage service for Supabase Storage
import { supabase } from '../lib/supabase';

export const storageService = {
  // Upload image to Supabase Storage
  async uploadImage(
    bucket: string,
    path: string,
    file: { uri: string; type?: string; name?: string }
  ): Promise<string> {
    try {
      // Convert file URI to blob
      const response = await fetch(file.uri);
      const blob = await response.blob();

      // Get file extension from URI or name
      const fileExt = file.name?.split('.').pop() || 'jpg';
      const fileName = `${path}.${fileExt}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, blob, {
          contentType: file.type || `image/${fileExt}`,
          upsert: true,
        });

      if (error) throw error;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      return urlData.publicUrl;
    } catch (error: any) {
      console.error('Error uploading image:', error);
      throw new Error(`Failed to upload image: ${error.message}`);
    }
  },

  // Delete image from Supabase Storage
  async deleteImage(bucket: string, path: string): Promise<void> {
    try {
      const { error } = await supabase.storage.from(bucket).remove([path]);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error deleting image:', error);
      throw new Error(`Failed to delete image: ${error.message}`);
    }
  },

  // Get public URL for an image
  getPublicUrl(bucket: string, path: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },
};

