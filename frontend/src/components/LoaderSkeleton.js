import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const LoaderSkeleton = () => {
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={styles.item}>
          <Animated.View style={[styles.avatar, { opacity }]} />
          <View style={styles.content}>
            <Animated.View style={[styles.line, { width: '40%', opacity }]} />
            <Animated.View style={[styles.line, { width: '80%', marginTop: 8, opacity }]} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.m,
  },
  item: {
    flexDirection: 'row',
    marginBottom: SPACING.l,
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.border,
  },
  content: {
    flex: 1,
    marginLeft: SPACING.m,
  },
  line: {
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.border,
  },
});

export default LoaderSkeleton;
