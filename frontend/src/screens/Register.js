import React, { useState } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  ActivityIndicator, Alert, KeyboardAvoidingView, 
  Platform, ScrollView 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import * as SecureStore from 'expo-secure-store';
import { ChatState } from '../context/ChatProvider';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import api from '../services/api';
import CustomInput from '../components/CustomInput';
import { LucideUserPlus } from 'lucide-react-native';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const { setUser } = ChatState();
    const navigation = useNavigation();

    const handleRegister = async () => {
        if (!email || !password || !username) {
            Alert.alert("Error", "Please fill all fields");
            return;
        }

        try {
            setLoading(true);
            const { data } = await api.post('/auth/register', { email, username, password });
            
            await SecureStore.setItemAsync('userInfo', JSON.stringify(data));
            setUser(data);
            setLoading(false);
        } catch (error) {
            setLoading(false);
            console.error("Registration Error:", error);
            Alert.alert("Error", error.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <LinearGradient 
            colors={[COLORS.white, '#F0F9FF', '#FDF2F8']} 
            style={styles.container}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.header}>
                        <View style={styles.iconContainer}>
                            <LucideUserPlus size={44} color={COLORS.primary} strokeWidth={2.5} />
                        </View>
                        <Text style={styles.title}>Join Us</Text>
                        <Text style={styles.subtitle}>Connect with the world on a new level</Text>
                    </View>

                    <View style={styles.card}>
                        <CustomInput
                            label="Username"
                            placeholder="@username"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />
                        <CustomInput
                            label="Email Address"
                            placeholder="your@email.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <CustomInput
                            label="Password"
                            placeholder="••••••••"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                        
                        {password.length > 0 && (
                          <View style={styles.strengthContainer}>
                            <View style={[styles.strengthBar, { 
                              width: password.length > 8 ? '100%' : (password.length > 5 ? '60%' : '30%'),
                              backgroundColor: password.length > 8 ? COLORS.success : (password.length > 5 ? '#FBBF24' : COLORS.error)
                            }]} />
                            <Text style={styles.strengthText}>
                              {password.length > 8 ? 'Strong Password' : (password.length > 5 ? 'Medium Strength' : 'Weak Password')}
                            </Text>
                          </View>
                        )}

                        <TouchableOpacity 
                            style={[
                                styles.button, 
                                (!email || !password || !username) && styles.disabled
                            ]} 
                            onPress={handleRegister}
                            disabled={loading || !email || !password || !username}
                            activeOpacity={0.8}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Get Started</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.linkText}>
                                Already have an account? <Text style={styles.linkBold}>Login</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: SPACING.l,
    },
    header: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.m,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 5,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        color: COLORS.text,
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
        fontWeight: '500',
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        borderRadius: RADIUS.xl,
        padding: SPACING.l,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.6)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 30,
        elevation: 10,
    },
    button: {
        backgroundColor: COLORS.primary,
        height: 56,
        borderRadius: RADIUS.m,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: SPACING.m,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    disabled: {
        opacity: 0.6,
        backgroundColor: COLORS.textSecondary,
    },
    buttonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: '700',
    },
    link: {
        marginTop: SPACING.l,
        alignItems: 'center',
    },
    linkText: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    linkBold: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    strengthContainer: {
        marginBottom: SPACING.m,
        marginTop: -SPACING.s,
    },
    strengthBar: {
        height: 4,
        borderRadius: 2,
        marginBottom: 4,
    },
    strengthText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
});

export default Register;
