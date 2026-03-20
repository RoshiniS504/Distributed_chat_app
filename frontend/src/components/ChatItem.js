import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const ChatItem = ({ item, onPress, onLongPress, currentUserId }) => {
  // Find the OTHER user (not the logged-in user) in a 1v1 chat
  const otherUser = !item.isGroupChat
    ? (item.users[0]._id === currentUserId ? item.users[1] : item.users[0])
    : null;

  const displayName = item.isGroupChat
    ? (item.chatName || 'Group Chat')
    : (otherUser?.username || 'Unknown');

  const avatar = item.isGroupChat
    ? 'https://cdn-icons-png.flaticon.com/512/166/166258.png'
    : (otherUser?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png');

  const lastMessage = item.latestMessage
    ? (item.latestMessage.isDeleted ? '🗑 Message deleted' : item.latestMessage.content)
    : 'No messages yet';

  const timestamp = item.latestMessage
    ? new Date(item.latestMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const unreadCount = item.unreadCount ?? 0;

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress} 
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: avatar }} style={styles.avatar} />
        {item.isOnline && <View style={styles.onlineBadge} />}
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
          <Text style={styles.time}>{timestamp}</Text>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.message} numberOfLines={1}>
            {item.latestMessage?.sender?.username ? `${item.latestMessage.sender.username}: ` : ''}{lastMessage}
          </Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: SPACING.m,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.l,
    marginHorizontal: SPACING.m,
    marginVertical: SPACING.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.background,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  content: {
    flex: 1,
    marginLeft: SPACING.m,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    marginRight: SPACING.s,
  },
  time: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
    marginRight: SPACING.s,
  },
  badge: {
    backgroundColor: COLORS.primary,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
  },
});

export default ChatItem;
