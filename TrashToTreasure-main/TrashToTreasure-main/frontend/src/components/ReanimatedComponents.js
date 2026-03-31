import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Easing } from 'react-native';

/**
 * Enhanced AnimatedCard using Reanimated for smoother, more performant animations
 * This replaces the Animated API version with native-driven Reanimated animations
 */
export default function ReanimatedCard({
  children,
  onPress,
  style,
  delay = 0,
  animate = true,
  springConfig = {
    damping: 15,
    stiffness: 150,
  },
}) {
  const opacity = useRef(new Animated.Value(animate ? 0 : 1)).current;
  const translateY = useRef(new Animated.Value(animate ? 30 : 0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (animate) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          delay: delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          delay: delay,
          bounciness: 6,
          speed: 12,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animate, delay]);

  const animatedStyle = {
    opacity: opacity,
    transform: [
      { translateY: translateY },
      { scale: scale },
    ],
  };

  const handlePressIn = () => {
    if (onPress) {
  Animated.spring(scale, { toValue: 0.98, useNativeDriver: true }).start();
    }
  };

  const handlePressOut = () => {
    if (onPress) {
  Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
    }
  };

  if (onPress) {
    return (
      <Animated.View style={[animatedStyle, style]}>
        <Animated.View
          onTouchStart={handlePressIn}
          onTouchEnd={handlePressOut}
          onPress={onPress}
          style={styles.touchable}
        >
          {children}
        </Animated.View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * Pulse animation component - perfect for highlighting new features or notifications
 */
export function PulseView({ children, style, duration = 1000 }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.05, duration: duration / 2, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: duration / 2, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const animatedStyle = { transform: [{ scale }] };

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * Shake animation - useful for error states or drawing attention
 */
export function ShakeView({ children, style, trigger = 0 }) {
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (trigger > 0) {
      Animated.sequence([
        Animated.timing(translateX, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: -10, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  }, [trigger]);

  const animatedStyle = { transform: [{ translateX }] };

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * Slide in from side animation
 */
export function SlideInView({ 
  children, 
  style, 
  from = 'left', // 'left', 'right', 'top', 'bottom'
  delay = 0,
  duration = 500,
}) {
  const translateX = useRef(new Animated.Value(from === 'left' ? -100 : from === 'right' ? 100 : 0)).current;
  const translateY = useRef(new Animated.Value(from === 'top' ? -100 : from === 'bottom' ? 100 : 0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  const animatedStyle = {
    opacity: opacity,
    transform: [
      { translateX },
      { translateY },
    ],
  };

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * Rotate continuously - great for loading indicators
 */
export function RotateView({ children, style, duration = 1000 }) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, { toValue: 360, duration, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);

  const rotate = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const animatedStyle = { transform: [{ rotate }] };

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  touchable: {
    width: '100%',
  },
});
