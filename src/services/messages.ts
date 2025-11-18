import { supabase } from '../lib/supabase';
import { Message } from '../types';

export const messagesService = {
  // Get messages for a conversation
  async getConversationMessages(conversationId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get or create conversation
  async getOrCreateConversation(
    participantIds: string[],
    orderId?: string
  ): Promise<string> {
    // Sort participant IDs to create consistent conversation ID
    const sortedIds = [...participantIds].sort();
    const conversationId = sortedIds.join('_');

    // Check if conversation exists
    const { data: existing } = await supabase
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .single();

    if (existing) {
      return conversationId;
    }

    // Create new conversation
    const { error } = await supabase.from('conversations').insert({
      id: conversationId,
      participants: participantIds,
      order_id: orderId,
      type: orderId ? 'order' : 'general',
    });

    if (error) throw error;
    return conversationId;
  },

  // Send message
  async sendMessage(message: {
    conversation_id: string;
    sender_id: string;
    sender_name?: string;
    content: string;
    type?: string;
    media_url?: string;
  }): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        ...message,
        type: message.type || 'text',
        is_read: false,
        is_delivered: true,
      })
      .select()
      .single();

    if (error) throw error;

    // Update conversation last_message and last_updated
    await supabase
      .from('conversations')
      .update({
        last_message: message.content,
        last_updated: new Date().toISOString(),
      })
      .eq('id', message.conversation_id);

    return data;
  },

  // Mark message as read
  async markAsRead(messageId: string): Promise<void> {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('id', messageId);

    if (error) throw error;
  },

  // Mark all messages in conversation as read
  async markConversationAsRead(conversationId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId);

    if (error) throw error;
  },
};

