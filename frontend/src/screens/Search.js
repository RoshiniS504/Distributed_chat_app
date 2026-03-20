import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LucideSearch, LucideUserPlus, LucideMessageCircle } from 'lucide-react-native';

import { ChatState } from '../context/ChatProvider';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import api from '../services/api';
import HeaderBar from '../components/HeaderBar';

const Search = () => {
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchResult, setSearchResult] = useState([]);
    const [loadingChat, setLoadingChat] = useState(false);

    const { user, setSelectedChat, chats, setChats } = ChatState();
    const navigation = useNavigation();

    const handleSearch = useCallback(async () => {
        if (!search) return;

        try {
            setLoading(true);
            const { data } = await api.get(`/auth/users?search=${search}`);
            setSearchResult(data);
            setLoading(false);
        } catch (error) {
            console.error("Search Users Error:", error);
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            handleSearch();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [search, handleSearch]);

    const accessChat = async (userId) => {
        try {
            setLoadingChat(true);
            const { data } = await api.post(`/chats`, { userId });

            if (!chats.find((c) => c._id === data._id)) setChats([data, ...chats]);
            
            setSelectedChat(data);
            setLoadingChat(false);
            navigation.navigate('ChatRoom');
        } catch (error) {
            console.error("Access Chat Error:", error);
            setLoadingChat(false);
        }
    };

    const renderUserItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.userCard} 
            onPress={() => accessChat(item._id)}
            disabled={loadingChat}
            activeOpacity={0.7}
        >
            <View style={styles.avatarContainer}>
              <Image source={{ uri: item.avatar }} style={styles.avatar} />
            </View>
            <View style={styles.userInfo}>
                <Text style={styles.username}>{item.username}</Text>
                <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
            </View>
            <TouchableOpacity 
              style={styles.chatButton} 
              onPress={() => accessChat(item._id)}
            >
              <LucideMessageCircle size={20} color={COLORS.primary} />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <HeaderBar title="Search People" showBack subtitle="Find your friends" />
            
            <View style={styles.searchSection}>
                <View style={[styles.searchBar, search && styles.searchBarActive]}>
                    <LucideSearch size={22} color={search ? COLORS.primary : COLORS.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        placeholder="Search by name or email..."
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    {loading && <ActivityIndicator color={COLORS.primary} style={styles.loadingInner} />}
                </View>
            </View>

            <FlatList
                data={searchResult}
                renderItem={renderUserItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  search && !loading ? (
                    <View style={styles.empty}>
                      <Text style={styles.emptyText}>No users found. Try searching for someone else!</Text>
                    </View>
                  ) : null
                }
            />
            {loadingChat && (
                <View style={styles.fullScreenLoader}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    searchSection: {
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.m,
        backgroundColor: COLORS.white,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: RADIUS.l,
        paddingHorizontal: SPACING.m,
        height: 56,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    searchBarActive: {
      borderColor: 'rgba(108, 99, 255, 0.2)',
      backgroundColor: COLORS.white,
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 2,
    },
    searchIcon: {
        marginRight: SPACING.s,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: COLORS.text,
    },
    loadingInner: {
      marginLeft: SPACING.s,
    },
    list: {
        padding: SPACING.m,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.l,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    avatarContainer: {
      marginRight: SPACING.m,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: COLORS.background,
    },
    userInfo: {
        flex: 1,
    },
    username: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    email: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    chatButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(108, 99, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    empty: {
        padding: SPACING.xxl,
        alignItems: 'center',
    },
    emptyText: {
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    fullScreenLoader: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
});

export default Search;
