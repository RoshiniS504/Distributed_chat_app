import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, TextInput, FlatList, TouchableOpacity,
    StyleSheet, ActivityIndicator, Image, StatusBar,
    ScrollView, Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
    LucideSearch, LucideX, LucideCheck, LucideUsers,
    LucideCamera, LucideChevronRight
} from 'lucide-react-native';

import { ChatState } from '../context/ChatProvider';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import api from '../services/api';
import HeaderBar from '../components/HeaderBar';

const CreateGroup = () => {
    const [step, setStep] = useState(1); // Step 1: Choose members, Step 2: Set group info
    const [search, setSearch] = useState('');
    const [searchResult, setSearchResult] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [groupName, setGroupName] = useState('');

    const { user, chats, setChats, setSelectedChat } = ChatState();
    const navigation = useNavigation();

    const handleSearch = useCallback(async () => {
        if (!search) {
            setSearchResult([]);
            return;
        }
        try {
            setLoading(true);
            const { data } = await api.get(`/auth/users?search=${search}`);
            // Filter out the current user
            setSearchResult(data.filter(u => u._id !== user._id));
            setLoading(false);
        } catch (error) {
            console.error('Search Error:', error);
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const debounce = setTimeout(() => {
            handleSearch();
        }, 400);
        return () => clearTimeout(debounce);
    }, [search, handleSearch]);

    const toggleUser = (u) => {
        const already = selectedUsers.find(s => s._id === u._id);
        if (already) {
            setSelectedUsers(selectedUsers.filter(s => s._id !== u._id));
        } else {
            setSelectedUsers([...selectedUsers, u]);
        }
    };

    const isSelected = (id) => selectedUsers.some(u => u._id === id);

    const handleNext = () => {
        if (selectedUsers.length < 1) {
            Alert.alert('Select Members', 'Please select at least 1 member to create a group.');
            return;
        }
        setStep(2);
    };

    const handleCreate = async () => {
        if (!groupName.trim()) {
            Alert.alert('Group Name Required', 'Please give your group a name.');
            return;
        }
        if (selectedUsers.length < 1) return;

        try {
            setCreating(true);
            const { data } = await api.post('/chats/group', {
                name: groupName.trim(),
                users: JSON.stringify(selectedUsers.map(u => u._id)),
            });

            // Auto-accept for the creator, update status to accepted
            await api.post('/chats/respond', { chatId: data._id, action: 'accepted' });

            setChats([data, ...chats]);
            setSelectedChat(data);
            setCreating(false);
            navigation.navigate('ChatRoom');
        } catch (error) {
            console.error('Create Group Error:', error);
            setCreating(false);
            Alert.alert('Error', 'Failed to create group. Please try again.');
        }
    };

    const renderUserItem = ({ item }) => {
        const selected = isSelected(item._id);
        return (
            <TouchableOpacity
                style={[styles.userCard, selected && styles.userCardSelected]}
                onPress={() => toggleUser(item)}
                activeOpacity={0.7}
            >
                <View style={styles.avatarWrapper}>
                    <Image
                        source={{ uri: item.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png' }}
                        style={styles.avatar}
                    />
                    {selected && (
                        <View style={styles.selectedBadge}>
                            <LucideCheck size={10} color={COLORS.white} />
                        </View>
                    )}
                </View>
                <View style={styles.userInfo}>
                    <Text style={[styles.username, selected && styles.usernameSelected]}>
                        {item.username}
                    </Text>
                    <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
                </View>
                <View style={[styles.checkCircle, selected && styles.checkCircleActive]}>
                    {selected && <LucideCheck size={16} color={COLORS.white} />}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <HeaderBar
                title={step === 1 ? 'Add Members' : 'Group Details'}
                showBack
                subtitle={step === 1 ? `${selectedUsers.length} selected` : `${selectedUsers.length} members`}
            />

            {/* ── STEP 1 : Select Members ── */}
            {step === 1 && (
                <>
                    {/* Selected pill list */}
                    {selectedUsers.length > 0 && (
                        <View style={styles.pillContainer}>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {selectedUsers.map(u => (
                                    <TouchableOpacity
                                        key={u._id}
                                        style={styles.pill}
                                        onPress={() => toggleUser(u)}
                                    >
                                        <Image
                                            source={{ uri: u.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png' }}
                                            style={styles.pillAvatar}
                                        />
                                        <Text style={styles.pillName}>{u.username}</Text>
                                        <LucideX size={12} color={COLORS.white} />
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Search bar */}
                    <View style={styles.searchSection}>
                        <View style={styles.searchBar}>
                            <LucideSearch size={20} color={COLORS.textSecondary} style={{ marginRight: SPACING.s }} />
                            <TextInput
                                placeholder="Search users to add..."
                                style={styles.searchInput}
                                value={search}
                                onChangeText={setSearch}
                                placeholderTextColor={COLORS.textSecondary}
                                autoFocus
                            />
                            {loading && <ActivityIndicator color={COLORS.primary} />}
                        </View>
                    </View>

                    <FlatList
                        data={searchResult}
                        renderItem={renderUserItem}
                        keyExtractor={item => item._id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            !loading && (
                                <View style={styles.emptyState}>
                                    <LucideUsers size={48} color={COLORS.textSecondary} style={{ opacity: 0.3 }} />
                                    <Text style={styles.emptyTitle}>
                                        {search ? 'No users found' : 'Search for people to add'}
                                    </Text>
                                    <Text style={styles.emptySubtitle}>
                                        {search ? 'Try a different name or email' : 'Type a name or email in the box above'}
                                    </Text>
                                </View>
                            )
                        }
                    />

                    {/* Next Button */}
                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[styles.nextBtn, selectedUsers.length === 0 && styles.nextBtnDisabled]}
                            onPress={handleNext}
                            disabled={selectedUsers.length === 0}
                        >
                            <Text style={styles.nextBtnText}>
                                Next  ({selectedUsers.length} selected)
                            </Text>
                            <LucideChevronRight size={20} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                </>
            )}

            {/* ── STEP 2 : Group Details ── */}
            {step === 2 && (
                <ScrollView contentContainerStyle={styles.detailsContainer} keyboardShouldPersistTaps="handled">
                    {/* Group avatar placeholder */}
                    <TouchableOpacity style={styles.groupAvatarBtn}>
                        <View style={styles.groupAvatar}>
                            <LucideCamera size={28} color={COLORS.primary} />
                        </View>
                        <Text style={styles.groupAvatarLabel}>Add Group Photo</Text>
                    </TouchableOpacity>

                    {/* Group name input */}
                    <View style={styles.nameInputContainer}>
                        <Text style={styles.nameLabel}>Group Name *</Text>
                        <TextInput
                            placeholder="e.g. Weekend Warriors 🏕️"
                            style={styles.nameInput}
                            value={groupName}
                            onChangeText={setGroupName}
                            placeholderTextColor={COLORS.textSecondary}
                            maxLength={50}
                            autoFocus
                        />
                        <Text style={styles.charCount}>{groupName.length}/50</Text>
                    </View>

                    {/* Members preview */}
                    <View style={styles.membersSection}>
                        <Text style={styles.membersTitle}>
                            Members · {selectedUsers.length + 1}
                        </Text>

                        {/* Creator (you) */}
                        <View style={styles.memberRow}>
                            <Image
                                source={{ uri: user?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png' }}
                                style={styles.memberAvatar}
                            />
                            <View style={styles.memberInfo}>
                                <Text style={styles.memberName}>{user?.username} (You)</Text>
                                <Text style={styles.memberRole}>Admin</Text>
                            </View>
                            <View style={styles.adminBadge}>
                                <Text style={styles.adminBadgeText}>Admin</Text>
                            </View>
                        </View>

                        {selectedUsers.map(u => (
                            <View key={u._id} style={styles.memberRow}>
                                <Image
                                    source={{ uri: u.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png' }}
                                    style={styles.memberAvatar}
                                />
                                <View style={styles.memberInfo}>
                                    <Text style={styles.memberName}>{u.username}</Text>
                                    <Text style={styles.memberRole}>{u.email}</Text>
                                </View>
                                <TouchableOpacity onPress={() => toggleUser(u)}>
                                    <LucideX size={18} color={COLORS.error} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>

                    {/* Back & Create */}
                    <View style={styles.detailFooter}>
                        <TouchableOpacity style={styles.backBtn} onPress={() => setStep(1)}>
                            <Text style={styles.backBtnText}>← Back</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.createBtn, creating && styles.createBtnDisabled]}
                            onPress={handleCreate}
                            disabled={creating}
                        >
                            {creating ? (
                                <ActivityIndicator color={COLORS.white} size="small" />
                            ) : (
                                <>
                                    <LucideCheck size={18} color={COLORS.white} />
                                    <Text style={styles.createBtnText}>Create Group</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    pillContainer: {
        backgroundColor: COLORS.white,
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.s,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.xs,
        marginRight: SPACING.s,
        gap: 6,
    },
    pillAvatar: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },
    pillName: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '600',
        maxWidth: 80,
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
        height: 52,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
    },
    list: {
        padding: SPACING.m,
        paddingBottom: 100,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.l,
        padding: SPACING.m,
        marginBottom: SPACING.s,
        borderWidth: 2,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    userCardSelected: {
        borderColor: COLORS.primary,
        backgroundColor: 'rgba(108, 99, 255, 0.03)',
    },
    avatarWrapper: {
        position: 'relative',
        marginRight: SPACING.m,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F3F4F6',
    },
    selectedBadge: {
        position: 'absolute',
        bottom: 0, right: 0,
        width: 18, height: 18,
        borderRadius: 9,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    userInfo: {
        flex: 1,
    },
    username: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    usernameSelected: {
        color: COLORS.primary,
    },
    email: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    checkCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkCircleActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 60,
        gap: 12,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
    },
    emptySubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        padding: SPACING.m,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingBottom: 32,
    },
    nextBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.l,
        height: 54,
        gap: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    nextBtnDisabled: {
        backgroundColor: '#D1D5DB',
        shadowOpacity: 0,
        elevation: 0,
    },
    nextBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
    },

    /* ── Step 2 ── */
    detailsContainer: {
        padding: SPACING.m,
        paddingBottom: 120,
    },
    groupAvatarBtn: {
        alignItems: 'center',
        marginVertical: SPACING.l,
    },
    groupAvatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: 'rgba(108, 99, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(108, 99, 255, 0.2)',
        borderStyle: 'dashed',
    },
    groupAvatarLabel: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '600',
        marginTop: SPACING.s,
    },
    nameInputContainer: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.l,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    nameLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: SPACING.s,
    },
    nameInput: {
        fontSize: 18,
        color: COLORS.text,
        fontWeight: '600',
        paddingVertical: SPACING.s,
        borderBottomWidth: 1.5,
        borderBottomColor: COLORS.primary,
    },
    charCount: {
        fontSize: 11,
        color: COLORS.textSecondary,
        textAlign: 'right',
        marginTop: 4,
    },
    membersSection: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.l,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    membersTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: SPACING.m,
    },
    memberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.s,
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    memberAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: SPACING.m,
        backgroundColor: '#F3F4F6',
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
    },
    memberRole: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 1,
    },
    adminBadge: {
        backgroundColor: 'rgba(108, 99, 255, 0.1)',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    adminBadgeText: {
        color: COLORS.primary,
        fontSize: 11,
        fontWeight: '700',
    },
    detailFooter: {
        flexDirection: 'row',
        gap: SPACING.m,
        marginTop: SPACING.l,
    },
    backBtn: {
        flex: 1,
        height: 54,
        borderRadius: RADIUS.l,
        borderWidth: 2,
        borderColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backBtnText: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: '700',
    },
    createBtn: {
        flex: 2,
        flexDirection: 'row',
        height: 54,
        borderRadius: RADIUS.l,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    createBtnDisabled: {
        backgroundColor: '#D1D5DB',
        shadowOpacity: 0,
    },
    createBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

export default CreateGroup;
