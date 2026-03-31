import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography } from '../theme/ThemeContext';

export default function Badge({
  label,
  variant = 'default', // default, success, error, warning, info, primary, secondary
  size = 'md', // sm, md, lg
  style,
}) {
  const { theme } = useTheme();

  const getVariantColors = () => {
    switch (variant) {
      case 'success':
        return { bg: theme.successLight, text: theme.success };
      case 'error':
        return { bg: theme.errorLight, text: theme.error };
      case 'warning':
        return { bg: theme.warningLight, text: theme.warning };
      case 'info':
        return { bg: theme.infoLight, text: theme.info };
      case 'primary':
        return { bg: theme.primaryLight, text: theme.primary };
      case 'secondary':
        return { bg: theme.secondaryLight, text: theme.secondary };
      default:
        return { bg: theme.borderLight, text: theme.textSecondary };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          paddingVertical: spacing.xs / 2,
          paddingHorizontal: spacing.sm,
          fontSize: typography.caption.fontSize,
        };
      case 'md':
        return {
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.sm,
          fontSize: typography.bodySmall.fontSize,
        };
      case 'lg':
        return {
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.md,
          fontSize: typography.body.fontSize,
        };
      default:
        return {
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.sm,
          fontSize: typography.bodySmall.fontSize,
        };
    }
  };

  const colors = getVariantColors();
  const sizeStyles = getSizeStyles();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          paddingVertical: sizeStyles.paddingVertical,
          paddingHorizontal: sizeStyles.paddingHorizontal,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: colors.text,
            fontSize: sizeStyles.fontSize,
            fontWeight: '600',
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    textAlign: 'center',
  },
});
