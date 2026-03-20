import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, TextInput, StatusBar, Alert, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { LucideLogOut, LucidePlus, LucideSearch, LucideMessageSquare, LucideX, LucideCheck } from 'lucide-react-native';

import { ChatState } from '../context/ChatProvider';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import api from '../services/api';
import ChatItem from '../components/ChatItem';
import HeaderBar from '../components/HeaderBar';
import LoaderSkeleton from '../components/LoaderSkeleton';
import useSocket from '../hooks/useSocket';

const ChatList = () => {
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('personal'); // 'personal', 'groups', 'requests'
    const [requests, setRequests] = useState([]);
    
    const { user, setUser, chats, setChats, setSelectedChat } = ChatState();
    const navigation = useNavigation();
    const socketRef = useSocket();

    const fetchChats = async () => {
        try {
            if (!refreshing) setLoading(true);
            const { data } = await api.get('/chats');
            setChats(data);
            setLoading(false);
        } catch (error) {
            console.error("Fetch Chats Error:", error);
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/chats/requests');
            setRequests(data);
            setLoading(false);
        } catch (error) {
            console.error("Fetch Requests Error:", error);
            setLoading(false);
        }
    };

    const updateChatList = (newMessage) => {
        setChats(prevChats => {
            const chatToUpdate = prevChats.find(c => c._id === newMessage.chat._id);
            if (chatToUpdate) {
                // Only increment unread if the message is from someone else
                const isFromSelf = newMessage.sender._id === user?._id;
                const updatedChat = {
                    ...chatToUpdate,
                    latestMessage: newMessage,
                    unreadCount: isFromSelf ? chatToUpdate.unreadCount : (chatToUpdate.unreadCount || 0) + 1,
                };
                return [updatedChat, ...prevChats.filter(c => c._id !== newMessage.chat._id)];
            }
            return prevChats;
        });
    };

    useEffect(() => {
        if (!socketRef) return;

        socketRef.on("message received", (newMessageReceived) => {
            updateChatList(newMessageReceived);
        });

        return () => {
            socketRef.off("message received");
        };
    }, [socketRef]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        if (activeTab === 'requests') {
            await fetchRequests();
        } else {
            await fetchChats();
        }
        setRefreshing(false);
    }, [activeTab]);

    useEffect(() => {
        if (user) {
            fetchChats();
        }
    }, [user]);

    const handleLogout = async () => {
        await SecureStore.deleteItemAsync('userInfo');
        setUser(null);
    };

    const handleRespond = async (chatId, action) => {
        try {
            await api.post('/chats/respond', { chatId, action });
            if (action === 'accepted') {
                setActiveTab('personal');
                fetchChats();
            } else {
                fetchRequests();
            }
        } catch (error) {
            Alert.alert("Error", "Failed to respond to request");
        }
    };

    const filteredChats = (activeTab === 'requests' ? requests : chats).filter(chat => {
        if (!chat) return false;
        if (activeTab === 'personal' && chat.isGroupChat) return false;
        if (activeTab === 'groups' && !chat.isGroupChat) return false;
        
        const namePart = chat.isGroupChat ? chat.chatName : 
            (chat.users[0]._id === user._id ? chat.users[1].username : chat.users[0].username);
            
        return namePart.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const handleChatDelete = (chatId) => {
        Alert.alert(
            "Delete Chat",
            "Are you sure you want to delete this conversation? All messages will be lost.",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Delete", 
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await api.delete(`/chats/${chatId}`);
                            setChats(chats.filter(c => c._id !== chatId));
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete chat");
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <HeaderBar
                title="Messages"
                subtitle={user?.username}
                actions={[
                    { id: 'search', icon: <LucideSearch size={22} color={COLORS.text} /> },
                    { id: 'logout', icon: <LucideLogOut size={22} color={COLORS.error} /> }
                ]}
                onActionPress={(id) => {
                    if (id === 'logout') handleLogout();
                    if (id === 'search') navigation.navigate('Search');
                }}
            />

            {/* ── Tab Bar ── */}
            <View style={styles.tabBar}>
                {['personal', 'groups', 'requests'].map(tab => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.tabActive]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                            {tab === 'personal' ? '💬 Personal' : tab === 'groups' ? '👥 Groups' : '🔔 Requests'}
                        </Text>
                        {tab === 'requests' && requests.length > 0 && (
                            <View style={styles.tabBadge}>
                                <Text style={styles.tabBadgeText}>{requests.length}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            {loading && !refreshing ? (
                <LoaderSkeleton />
            ) : (
                <FlatList
                    data={filteredChats}
                    renderItem={({ item }) => {
                        // Requests tab: show Accept/Reject buttons
                        if (activeTab === 'requests') {
                            const otherUser = item.isGroupChat
                                ? null
                                : (item.users[0]._id === user._id ? item.users[1] : item.users[0]);
                            const displayName = item.isGroupChat ? item.chatName : otherUser?.username;
                            const avatar = item.isGroupChat
                                ? 'https://cdn-icons-png.flaticon.com/512/166/166258.png'
                                : (otherUser?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png');

                            return (
                                <View style={styles.requestCard}>
                                    <Image source={{ uri: avatar }} style={styles.requestAvatar} />
                                    <View style={styles.requestInfo}>
                                        <Text style={styles.requestName}>{displayName}</Text>
                                        <Text style={styles.requestType}>
                                            {item.isGroupChat ? '👥 Group Invitation' : '💬 Private Message Request'}
                                        </Text>
                                    </View>
                                    <View style={styles.requestActions}>
                                        <TouchableOpacity
                                            style={styles.rejectBtn}
                                            onPress={() => handleRespond(item._id, 'rejected')}
                                        >
                                            <LucideX size={16} color={COLORS.error} />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.acceptBtn}
                                            onPress={() => handleRespond(item._id, 'accepted')}
                                        >
                                            <LucideCheck size={16} color={COLORS.white} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        }

                        return (
                            <ChatItem
                                item={item}
                                currentUserId={user._id}
                                onPress={() => {
                                    // Immediately clear the unread badge in local state
                                    setChats(prev => prev.map(c =>
                                        c._id === item._id ? { ...c, unreadCount: 0 } : c
                                    ));
                                    setSelectedChat(item);
                                    navigation.navigate('ChatRoom');
                                }}
                                onLongPress={() => handleChatDelete(item._id)}
                            />
                        );
                    }}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[COLORS.primary]}
                            tintColor={COLORS.primary}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <View style={styles.emptyIconContainer}>
                                <LucideMessageSquare size={48} color={COLORS.textSecondary} opacity={0.3} />
                            </View>
                            <Text style={styles.emptyTitle}>
                                {activeTab === 'requests' ? 'No pending requests' : 'No chats yet'}
                            </Text>
                            <Text style={styles.emptyText}>
                                {activeTab === 'groups'
                                    ? 'Create a group with the + button below!'
                                    : activeTab === 'requests'
                                        ? "You're all caught up 🎉"
                                        : 'Start a new conversation with someone!'}
                            </Text>
                            {activeTab !== 'requests' && (
                                <TouchableOpacity
                                    style={styles.emptyButton}
                                    onPress={() => navigation.navigate(activeTab === 'groups' ? 'CreateGroup' : 'Search')}
                                >
                                    <Text style={styles.emptyButtonText}>
                                        {activeTab === 'groups' ? 'Create a Group' : 'Find People'}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    }
                />
            )}

            {/* Context-aware FAB */}
            {activeTab !== 'requests' && (
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => navigation.navigate(activeTab === 'groups' ? 'CreateGroup' : 'Search')}
                    activeOpacity={0.8}
                >
                    <LucidePlus size={28} color={COLORS.white} />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    searchContainer: {
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.s,
        backgroundColor: COLORS.white,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: RADIUS.m,
        paddingHorizontal: SPACING.m,
        height: 48,
    },
    searchIcon: {
        marginRight: SPACING.s,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: COLORS.text,
    },
    list: {
        paddingVertical: SPACING.s,
        paddingBottom: 100,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: COLORS.primary,
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    empty: {
        flex: 1,
        padding: SPACING.xxl,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 50,
    },
    emptyIconContainer: {
        marginBottom: SPACING.l,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: SPACING.s,
    },
    emptyText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SPACING.xl,
    },
    emptyButton: {
        backgroundColor: COLORS.white,
        paddingHorizontal: SPACING.l,
        paddingVertical: SPACING.m,
        borderRadius: RADIUS.m,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    emptyButtonText: {
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 16,
    },

    /* ── Tabs ── */
    tabBar: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        paddingHorizontal: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.m,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
        gap: 4,
    },
    tabActive: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    tabTextActive: {
        color: COLORS.primary,
    },
    tabBadge: {
        backgroundColor: COLORS.error,
        borderRadius: 8,
        minWidth: 16,
        height: 16,
        paddingHorizontal: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabBadgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: '700',
    },

    /* ── Request Cards ── */
    requestCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.l,
        marginHorizontal: SPACING.m,
        marginVertical: SPACING.xs,
        padding: SPACING.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: 'rgba(108,99,255,0.08)',
    },
    requestAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F3F4F6',
        marginRight: SPACING.m,
    },
    requestInfo: {
        flex: 1,
    },
    requestName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    requestType: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    requestActions: {
        flexDirection: 'row',
        gap: SPACING.s,
    },
    rejectBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 2,
        borderColor: COLORS.error,
        justifyContent: 'center',
        alignItems: 'center',
    },
    acceptBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: COLORS.success,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.success,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
});

export default ChatList;
