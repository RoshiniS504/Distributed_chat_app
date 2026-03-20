import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { LucideCheck, LucideCheckCheck, LucideTrash2 } from 'lucide-react-native';

const MessageBubble = ({ message, isSender, onLongPress, onDelete }) => {
  const timestamp = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.container, isSender ? styles.senderContainer : styles.receiverContainer]}>
      {!isSender && (
        <Image source={{ uri: message.sender.avatar }} style={styles.avatar} />
      )}
      
      <TouchableOpacity 
        style={[
          styles.bubble,
          isSender ? styles.senderBubble : styles.receiverBubble,
          !isSender && styles.receiverBubbleWithAvatar
        ]}
        onLongPress={onLongPress}
        activeOpacity={0.9}
      >
        {!isSender && (
          <Text style={styles.senderName}>{message.sender.username}</Text>
        )}
        
        {message.isDeleted ? (
          <Text style={[styles.text, styles.deletedText]}>
            This message was deleted
          </Text>
        ) : (
          <>
            {message.fileType === 'image' && message.fileUrl && (
              <Image source={{ uri: message.fileUrl }} style={styles.mediaImage} />
            )}
            
            {message.content && (
              <Text style={[styles.text, isSender ? styles.senderText : styles.receiverText]}>
                {message.content}
              </Text>
            )}
          </>
        )}
        
        <View style={styles.info}>
          <Text style={[styles.time, isSender ? styles.senderTime : styles.receiverTime]}>
            {timestamp}
          </Text>
          {isSender && (
            <View style={styles.receipts}>
              {message.read ? (
                <LucideCheckCheck size={12} color={COLORS.white} />
              ) : (
                <LucideCheck size={12} color="rgba(255,255,255,0.7)" />
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.xs,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  senderContainer: {
    justifyContent: 'flex-end',
  },
  receiverContainer: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: SPACING.s,
    backgroundColor: COLORS.background,
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.s,
    borderRadius: RADIUS.l,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  senderBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  receiverBubble: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 4,
  },
  receiverBubbleWithAvatar: {
    marginLeft: 0,
  },
  mediaImage: {
    width: 200,
    height: 200,
    borderRadius: RADIUS.m,
    marginBottom: SPACING.s,
    backgroundColor: COLORS.background,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  text: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400',
  },
  senderText: {
    color: COLORS.white,
  },
  receiverText: {
    color: COLORS.text,
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  time: {
    fontSize: 10,
    fontWeight: '500',
  },
  senderTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  receiverTime: {
    color: COLORS.textSecondary,
  },
  receipts: {
    marginLeft: 4,
  },
  deletedText: {
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    fontSize: 13,
  },
});

export default MessageBubble;
