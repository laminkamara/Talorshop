import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius, shadows } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { messagesService } from '../../services/messages';
import { usersService } from '../../services/users';
import { supabase } from '../../lib/supabase';
import { Message } from '../../types';

export const MessagesScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { user } = useAuth();
  const orderId = route.params?.orderId;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (user) {
      initializeConversation();
    }

    // Subscribe to new messages
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: conversationId ? `conversation_id=eq.${conversationId}` : undefined,
        },
        (payload) => {
          loadMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, conversationId]);

  const initializeConversation = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Get admin user ID from database
      const adminId = await usersService.getAdminUserId();
      
      if (!adminId) {
        console.error('No admin user found');
        Alert.alert('Error', 'Unable to find admin user. Please contact support.');
        return;
      }

      const participantIds = [user.id, adminId];
      const convId = await messagesService.getOrCreateConversation(participantIds, orderId || undefined);
      setConversationId(convId);
      await loadMessages();
    } catch (error) {
      console.error('Error initializing conversation:', error);
      Alert.alert('Error', 'Failed to initialize conversation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!conversationId) return;

    try {
      const data = await messagesService.getConversationMessages(conversationId);
      setMessages(data);
      
      // Mark messages as read
      if (user) {
        await messagesService.markConversationAsRead(conversationId, user.id);
      }

      // Scroll to bottom
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || !conversationId || !user || isSending) return;

    setIsSending(true);
    try {
      await messagesService.sendMessage({
        conversation_id: conversationId,
        sender_id: user.id,
        sender_name: user.name,
        content: inputText.trim(),
        type: 'text',
      });
      setInputText('');
      await loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isUserMessage = (senderId: string) => {
    return senderId === user?.id;
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {orderId ? `Chat for Order ${orderId}` : 'Chat with Tailor'}
        </Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.map((message) => {
          const isUser = isUserMessage(message.sender_id);
          return (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                isUser ? styles.userMessageWrapper : styles.tailorMessageWrapper,
              ]}
            >
              {!isUser && (
                <View style={styles.avatar}>
                  <Ionicons name="person" size={20} color={colors.white} />
                </View>
              )}
              
              <View
                style={[
                  styles.messageBubble,
                  isUser ? styles.userBubble : styles.tailorBubble,
                ]}
              >
                {message.media_url && (
                  <View style={styles.imageContainer}>
                    <View style={styles.fabricImage}>
                      <Ionicons name="image-outline" size={100} color={colors.gray} />
                    </View>
                  </View>
                )}
                <Text
                  style={[
                    styles.messageText,
                    isUser ? styles.userText : styles.tailorText,
                  ]}
                >
                  {message.content}
                </Text>
                <View style={styles.timestampContainer}>
                  <Text
                    style={[
                      styles.timestamp,
                      isUser ? styles.userTimestamp : styles.tailorTimestamp,
                    ]}
                  >
                    {formatTime(message.created_at)}
                  </Text>
                  {isUser && message.is_delivered && (
                    <Ionicons
                      name={message.is_read ? "checkmark-done" : "checkmark"}
                      size={16}
                      color={colors.white}
                    />
                  )}
                </View>
              </View>

              {isUser && (
                <View style={styles.avatar}>
                  <Ionicons name="person" size={20} color={colors.white} />
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachButton}>
          <Ionicons name="attach-outline" size={24} color={colors.gray} />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={colors.gray}
          value={inputText}
          onChangeText={setInputText}
          multiline
          editable={!isSending}
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSend}
          disabled={!inputText.trim() || isSending}
        >
          {isSending ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons name="send" size={24} color={inputText.trim() ? colors.primary : colors.gray} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    ...shadows.small,
  },
  backButton: {
    marginRight: spacing.sm,
  },
  headerTitle: {
    ...typography.body1,
    color: colors.textPrimary,
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-end',
  },
  userMessageWrapper: {
    justifyContent: 'flex-end',
  },
  tailorMessageWrapper: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gray,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: spacing.sm,
  },
  messageBubble: {
    maxWidth: '70%',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  userBubble: {
    backgroundColor: '#A8B3E8',
  },
  tailorBubble: {
    backgroundColor: colors.white,
    ...shadows.small,
  },
  messageText: {
    ...typography.body2,
    lineHeight: 20,
  },
  userText: {
    color: colors.textPrimary,
  },
  tailorText: {
    color: colors.textPrimary,
  },
  imageContainer: {
    marginBottom: spacing.sm,
  },
  fabricImage: {
    width: 200,
    height: 150,
    backgroundColor: '#1a2456',
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    justifyContent: 'flex-end',
  },
  timestamp: {
    ...typography.caption,
    fontSize: 11,
    marginRight: spacing.xs,
  },
  userTimestamp: {
    color: colors.white,
  },
  tailorTimestamp: {
    color: colors.textSecondary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  attachButton: {
    padding: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.sm,
    ...typography.body2,
    maxHeight: 100,
  },
  sendButton: {
    padding: spacing.sm,
  },
});
