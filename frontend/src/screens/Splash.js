import React, { useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, Animated, Dimensions,
    StatusBar, TouchableOpacity
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const FloatingBubble = ({ size, color, delay, startX, startY }) => {
    const anim = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.delay(delay),
                Animated.parallel([
                    Animated.timing(opacity, { toValue: 0.6, duration: 800, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 1, duration: 4000, useNativeDriver: true }),
                ]),
                Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
                Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -120] });

    return (
        <Animated.View
            style={[
                styles.bubble,
                {
                    width: size, height: size, borderRadius: size / 2,
                    backgroundColor: color,
                    left: startX, top: startY,
                    opacity, transform: [{ translateY }],
                }
            ]}
        />
    );
};

const Splash = () => {
    const navigation = useNavigation();

    // ── Animations ──
    const logoScale   = useRef(new Animated.Value(0.3)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const titleY      = useRef(new Animated.Value(40)).current;
    const titleOpacity= useRef(new Animated.Value(0)).current;
    const subtitleY   = useRef(new Animated.Value(30)).current;
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const badgeOpacity= useRef(new Animated.Value(0)).current;
    const btnY        = useRef(new Animated.Value(60)).current;
    const btnOpacity  = useRef(new Animated.Value(0)).current;
    const glowPulse   = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Pulsing glow on logo
        Animated.loop(
            Animated.sequence([
                Animated.timing(glowPulse, { toValue: 1.15, duration: 1800, useNativeDriver: true }),
                Animated.timing(glowPulse, { toValue: 1,    duration: 1800, useNativeDriver: true }),
            ])
        ).start();

        // Entrance sequence
        Animated.sequence([
            Animated.parallel([
                Animated.spring(logoScale,  { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
                Animated.timing(logoOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(titleY,      { toValue: 0, duration: 500, useNativeDriver: true }),
                Animated.timing(titleOpacity,{ toValue: 1, duration: 500, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(subtitleY,      { toValue: 0, duration: 450, useNativeDriver: true }),
                Animated.timing(subtitleOpacity,{ toValue: 1, duration: 450, useNativeDriver: true }),
                Animated.timing(badgeOpacity,   { toValue: 1, duration: 450, useNativeDriver: true }),
            ]),
            Animated.delay(300),
            Animated.parallel([
                Animated.timing(btnY,       { toValue: 0, duration: 500, useNativeDriver: true }),
                Animated.timing(btnOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
            ]),
        ]).start();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            {/* ── Background gradient ── */}
            <LinearGradient
                colors={['#0F0C29', '#302B63', '#24243E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            {/* ── Floating bubbles ── */}
            <FloatingBubble size={18} color="rgba(139,92,246,0.5)"  delay={0}    startX={40}        startY={height * 0.6} />
            <FloatingBubble size={12} color="rgba(99,102,241,0.4)"  delay={600}  startX={width*0.2} startY={height * 0.7} />
            <FloatingBubble size={22} color="rgba(167,139,250,0.35)"delay={300}  startX={width*0.7} startY={height * 0.5} />
            <FloatingBubble size={14} color="rgba(99,102,241,0.45)" delay={900}  startX={width*0.85}startY={height * 0.65}/>
            <FloatingBubble size={10} color="rgba(139,92,246,0.4)"  delay={1200} startX={width*0.5} startY={height * 0.75}/>

            {/* ── Decorative circles ── */}
            <View style={[styles.circle, styles.circleTopRight]} />
            <View style={[styles.circle, styles.circleBottomLeft]} />

            {/* ── Content ── */}
            <View style={styles.content}>

                {/* Logo */}
                <Animated.View style={[
                    styles.logoWrapper,
                    { opacity: logoOpacity, transform: [{ scale: logoScale }] }
                ]}>
                    <Animated.View style={[styles.logoGlow, { transform: [{ scale: glowPulse }] }]} />
                    <View style={styles.logoCircle}>
                        {/* Chat bubbles icon built from shapes */}
                        <View style={styles.bubble1} />
                        <View style={styles.bubble2} />
                        <View style={styles.dot1} />
                        <View style={styles.dot2} />
                        <View style={styles.dot3} />
                    </View>
                </Animated.View>

                {/* Title */}
                <Animated.Text style={[
                    styles.title,
                    { opacity: titleOpacity, transform: [{ translateY: titleY }] }
                ]}>
                    Distributed{'\n'}Chat Application
                </Animated.Text>

                {/* Subtitle */}
                <Animated.Text style={[
                    styles.subtitle,
                    { opacity: subtitleOpacity, transform: [{ translateY: subtitleY }] }
                ]}>
                    Connect · Collaborate · Communicate
                </Animated.Text>

                {/* Feature badges */}
                <Animated.View style={[styles.badges, { opacity: badgeOpacity }]}>
                    {['🔒 Secure', '⚡ Real-time', '🌐 Global'].map((label) => (
                        <View key={label} style={styles.badge}>
                            <Text style={styles.badgeText}>{label}</Text>
                        </View>
                    ))}
                </Animated.View>

                {/* CTA buttons */}
                <Animated.View style={[
                    styles.btns,
                    { opacity: btnOpacity, transform: [{ translateY: btnY }] }
                ]}>
                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => navigation.navigate('Login')}
                        activeOpacity={0.85}
                    >
                        <LinearGradient
                            colors={['#8B5CF6', '#6366F1']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.primaryBtnGradient}
                        >
                            <Text style={styles.primaryBtnText}>Sign In</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryBtn}
                        onPress={() => navigation.navigate('Register')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.secondaryBtnText}>Create Account</Text>
                    </TouchableOpacity>
                </Animated.View>

                {/* Footer */}
                <Animated.Text style={[styles.footer, { opacity: btnOpacity }]}>
                    Built with ❤️  for seamless communication
                </Animated.Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        paddingBottom: 40,
    },

    /* ── Decorative circles ── */
    circle: {
        position: 'absolute',
        borderRadius: 999,
        borderWidth: 1,
        borderColor: 'rgba(139,92,246,0.15)',
    },
    circleTopRight: {
        width: 300, height: 300,
        top: -80, right: -80,
        backgroundColor: 'rgba(99,102,241,0.06)',
    },
    circleBottomLeft: {
        width: 220, height: 220,
        bottom: -60, left: -60,
        backgroundColor: 'rgba(139,92,246,0.06)',
    },

    /* ── Floating bubbles ── */
    bubble: {
        position: 'absolute',
    },

    /* ── Logo ── */
    logoWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 36,
    },
    logoGlow: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: 'rgba(139,92,246,0.25)',
    },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: 28,
        backgroundColor: 'rgba(139,92,246,0.2)',
        borderWidth: 1.5,
        borderColor: 'rgba(139,92,246,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    bubble1: {
        position: 'absolute',
        width: 52,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#8B5CF6',
        top: 18, left: 14,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 6,
    },
    bubble2: {
        position: 'absolute',
        width: 40,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#6366F1',
        bottom: 18, right: 12,
        opacity: 0.85,
    },
    dot1: { position: 'absolute', top: 28, left: 22, width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
    dot2: { position: 'absolute', top: 28, left: 34, width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
    dot3: { position: 'absolute', top: 28, left: 46, width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },

    /* ── Text ── */
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: '#FFFFFF',
        textAlign: 'center',
        lineHeight: 42,
        letterSpacing: -0.5,
        marginBottom: 14,
        textShadowColor: 'rgba(139,92,246,0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 12,
    },
    subtitle: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.55)',
        textAlign: 'center',
        letterSpacing: 2,
        textTransform: 'uppercase',
        marginBottom: 28,
        fontWeight: '500',
    },

    /* ── Badges ── */
    badges: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 44,
    },
    badge: {
        backgroundColor: 'rgba(139,92,246,0.18)',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderWidth: 1,
        borderColor: 'rgba(139,92,246,0.35)',
    },
    badgeText: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 12,
        fontWeight: '600',
    },

    /* ── Buttons ── */
    btns: {
        width: '100%',
        gap: 14,
        marginBottom: 32,
    },
    primaryBtn: {
        width: '100%',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 10,
    },
    primaryBtnGradient: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryBtnText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    secondaryBtn: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: 'rgba(139,92,246,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(139,92,246,0.08)',
    },
    secondaryBtnText: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 17,
        fontWeight: '600',
        letterSpacing: 0.5,
    },

    /* ── Footer ── */
    footer: {
        color: 'rgba(255,255,255,0.3)',
        fontSize: 12,
        textAlign: 'center',
    },
});

export default Splash;
