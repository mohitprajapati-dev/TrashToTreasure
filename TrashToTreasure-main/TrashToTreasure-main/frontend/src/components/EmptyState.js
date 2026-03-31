import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { spacing, typography } from '../theme/ThemeContext';
import AnimatedButton from './AnimatedButton';

export default function EmptyState({
  icon = '📦',
  title = 'Nothing here yet',
  description = 'Check back later for updates',
  actionLabel,
  onActionPress,
}) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.title, { color: theme.text }, typography.h4]}>
        {title}
      </Text>
      <Text
        style={[
          styles.description,
          { color: theme.textSecondary },
          typography.body,
        ]}
      >
        {description}
      </Text>
      {actionLabel && onActionPress && (
        <AnimatedButton
          title={actionLabel}
          onPress={onActionPress}
          size="md"
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  icon: {
    fontSize: 80,
    marginBottom: spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  button: {
    marginTop: spacing.md,
  },
});
