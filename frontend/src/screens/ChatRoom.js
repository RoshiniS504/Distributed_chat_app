import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Image, StatusBar, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LucideSend, LucidePlusCircle, LucideSmile, LucideChevronLeft, LucidePhone, LucideVideo, LucideMoreVertical } from 'lucide-react-native';

import { ChatState } from '../context/ChatProvider';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import api from '../services/api';
import MessageBubble from '../components/MessageBubble';
import HeaderBar from '../components/HeaderBar';
import TypingIndicator from '../components/TypingIndicator';
import useSocket from '../hooks/useSocket';
import * as ImagePicker from 'expo-image-picker';

let socket;
let socketConnected = false;

const ChatRoom = () => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [isTyping, setIsTyping] = useState(false); 
    const [uploadProgress, setUploadProgress] = useState(0); 
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    
    const { user, selectedChat, notification, setNotification } = ChatState();
    const navigation = useNavigation();
    const flatListRef = useRef();
    const socketRef = useSocket();

    const otherUser = !selectedChat?.isGroupChat 
        ? (selectedChat?.users[0]._id === user._id ? selectedChat?.users[1] : selectedChat?.users[0]) 
        : null;

    const fetchMessages = async (pageNum = 1) => {
        if (!selectedChat) return;
        try {
            if (pageNum === 1) setLoading(true);
            const { data } = await api.get(`/messages/${selectedChat._id}?page=${pageNum}`);
            
            if (data.length < 50) setHasMore(false);
            
            if (pageNum === 1) {
                setMessages(data);
                if (socketRef) socketRef.emit("join chat", selectedChat._id);
            } else {
                setMessages(prev => [...data, ...prev]);
            }
            setLoading(false);
        } catch (error) {
            console.error("Fetch Messages Error:", error);
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        if (hasMore && !loading) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchMessages(nextPage);
        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            uploadFile(result.assets[0]);
        }
    };

    const uploadFile = async (asset) => {
        try {
            setSending(true);
            setUploadProgress(10);
            
            const formData = new FormData();
            formData.append('file', {
                uri: asset.uri,
                name: asset.fileName || 'upload.jpg',
                type: asset.mimeType || 'image/jpeg',
            });

            setUploadProgress(30);
            const { data: uploadData } = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-Type' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                }
            });

            setUploadProgress(90);
            const { data: messageData } = await api.post('/messages', {
                chatId: selectedChat._id,
                fileUrl: uploadData.url,
                fileType: uploadData.type,
            });

            if (socketRef) socketRef.emit("new message", messageData);
            setMessages([...messages, messageData]);
            setSending(false);
            setUploadProgress(0);
        } catch (error) {
            console.error("Upload Error:", error);
            setSending(false);
            setUploadProgress(0);
            Alert.alert("Error", "Failed to upload image");
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [selectedChat, socketRef]);

    useEffect(() => {
        if (!socketRef) return;
        
        socketRef.on("message received", (newMessageReceived) => {
            if (!selectedChat || selectedChat._id !== newMessageReceived.chat._id) {
                // Handle notifications here if user is not in the chat
                if (!notification.includes(newMessageReceived)) {
                    setNotification([newMessageReceived, ...notification]);
                }
            } else {
                setMessages([...messages, newMessageReceived]);
            }
        });

        socketRef.on("typing", () => setIsTyping(true));
        socketRef.on("stop typing", () => setIsTyping(false));

        return () => {
            socketRef.off("message received");
            socketRef.off("typing");
            socketRef.off("stop typing");
        };
    }, [socketRef, selectedChat, messages, notification]);

    const sendMessage = async () => {
        if (!newMessage.trim() || sending) return;

        if (socketRef) socketRef.emit("stop typing", selectedChat._id);
        
        try {
            setSending(true);
            const messageToSend = newMessage;
            setNewMessage('');
            const { data } = await api.post('/messages', {
                content: messageToSend,
                chatId: selectedChat._id,
            });
            
            if (socketRef) socketRef.emit("new message", data);
            
            setMessages([...messages, data]);
            setSending(false);
        } catch (error) {
            console.error("Send Message Error:", error);
            setSending(false);
        }
    };

    const typingHandler = (text) => {
        setNewMessage(text);
        if (!socketRef) return;

        if (!text) {
            socketRef.emit("stop typing", selectedChat._id);
            return;
        }

        socketRef.emit("typing", selectedChat._id);

        let lastTypingTime = new Date().getTime();
        var timerLength = 3000;
        setTimeout(() => {
            var timeNow = new Date().getTime();
            var timeDiff = timeNow - lastTypingTime;
            if (timeDiff >= timerLength) {
                socketRef.emit("stop typing", selectedChat._id);
            }
        }, timerLength);
    };

    const handleMessageDelete = (message) => {
        if (message.sender._id !== user._id) return;
        if (message.isDeleted) return;

        Alert.alert(
            "Delete Message",
            "Are you sure you want to delete this message for everyone?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Delete", 
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await api.delete(`/messages/${message._id}`);
                            setMessages(messages.map(m => 
                                m._id === message._id ? { ...m, isDeleted: true, content: "Message deleted", fileUrl: null, fileType: null } : m
                            ));
                            // Notify via socket if possible (would need a specific delete event or just resend the message object)
                            if (socketRef) socketRef.emit("new message", { ...message, isDeleted: true, chat: selectedChat });
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete message");
                        }
                    }
                }
            ]
        );
    };

    const renderMessage = ({ item }) => (
        <MessageBubble 
            message={item} 
            isSender={item.sender._id === user._id} 
            onLongPress={() => handleMessageDelete(item)}
        />
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <HeaderBar 
                showBack 
                title={selectedChat?.isGroupChat ? selectedChat.chatName : otherUser?.username}
                subtitle="Online" // This could be dynamic with socket.io
                avatar={selectedChat?.isGroupChat ? 'https://cdn-icons-png.flaticon.com/512/166/166258.png' : otherUser?.avatar}
                actions={[
                    { id: 'call', icon: <LucidePhone size={20} color={COLORS.primary} /> },
                    { id: 'video', icon: <LucideVideo size={20} color={COLORS.primary} /> },
                    { id: 'more', icon: <LucideMoreVertical size={20} color={COLORS.textSecondary} /> }
                ]}
            />

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.messageList}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                onContentSizeChange={() => page === 1 && flatListRef.current?.scrollToEnd({ animated: true })}
                onLayout={() => page === 1 && flatListRef.current?.scrollToEnd({ animated: true })}
                ListFooterComponent={isTyping ? <TypingIndicator /> : null}
                ListFooterComponentStyle={{ marginBottom: SPACING.s }}
                ListEmptyComponent={
                    loading && page === 1 ? (
                        <View style={styles.center}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    ) : (
                        <View style={styles.empty}>
                            <Text style={styles.emptyText}>Wave to start the conversation! 👋</Text>
                        </View>
                    )
                }
            />

            {uploadProgress > 0 && (
                <View style={styles.progressContainer}>
                    <View style={[styles.progressBar, { width: `${uploadProgress}%` }]} />
                    <Text style={styles.progressText}>Uploading... {uploadProgress}%</Text>
                </View>
            )}

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <View style={styles.inputArea}>
                    <View style={styles.inputContainer}>
                        <TouchableOpacity style={styles.iconButton} onPress={pickImage}>
                            <LucidePlusCircle size={24} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                        
                        <TextInput
                            placeholder="Type a message..."
                            placeholderTextColor={COLORS.textSecondary}
                            style={styles.input}
                            value={newMessage}
                            onChangeText={typingHandler}
                            multiline
                            maxHeight={100}
                        />

                        <TouchableOpacity style={styles.iconButton}>
                            <LucideSmile size={24} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                    </View>
                    
                    <TouchableOpacity 
                        style={[styles.sendButton, !newMessage.trim() && styles.disabledSend]} 
                        onPress={sendMessage}
                        disabled={!newMessage.trim() || sending}
                    >
                        {sending ? (
                            <ActivityIndicator size="small" color={COLORS.white} />
                        ) : (
                            <LucideSend size={20} color={COLORS.white} />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6', // Lighter background for chat
    },
    messageList: {
        paddingVertical: SPACING.m,
        flexGrow: 1,
    },
    inputArea: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.s,
        marginBottom: Platform.OS === 'ios' ? 25 : 10,
    },
    inputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.xl,
        paddingHorizontal: SPACING.s,
        minHeight: 52,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingHorizontal: SPACING.s,
        paddingVertical: 10,
        color: COLORS.text,
    },
    iconButton: {
        padding: SPACING.s,
    },
    sendButton: {
        backgroundColor: COLORS.primary,
        width: 52,
        height: 52,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: SPACING.s,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    disabledSend: {
        backgroundColor: COLORS.textSecondary,
        opacity: 0.6,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    empty: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontSize: 14,
        fontStyle: 'italic',
    },
    progressContainer: {
        height: 4,
        width: '100%',
        backgroundColor: '#E5E7EB',
        position: 'absolute',
        bottom: 80,
        zIndex: 10,
    },
    progressBar: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },
    progressText: {
        fontSize: 10,
        color: COLORS.primary,
        position: 'absolute',
        top: -15,
        right: 10,
        fontWeight: '700',
    },
});

export default ChatRoom;
