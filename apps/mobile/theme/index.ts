/**
 * SmartBitWallet Theme System
 * Centralized theme configuration for consistent UI/UX
 *
 * Usage:
 * import { theme } from '@/theme';
 *
 * <View style={{ backgroundColor: theme.colors.background.primary }}>
 *   <Text style={{ color: theme.colors.text.primary }}>Hello</Text>
 * </View>
 */

import { colors } from './colors';
import { spacing, borderRadius, typography, iconSize, elevation } from './spacing';

export const theme = {
  colors,
  spacing,
  borderRadius,
  typography,
  iconSize,
  elevation,

  // Common component styles
  components: {
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },

    card: {
      backgroundColor: colors.background.secondary,
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border.default,
    },

    input: {
      backgroundColor: colors.input.background,
      borderWidth: 1,
      borderColor: colors.input.border,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      color: colors.input.text,
      fontSize: typography.fontSize.base,
      fontWeight: typography.fontWeight.regular,
    },

    button: {
      primary: {
        backgroundColor: colors.button.primary.background,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        ...elevation.md,
      },
      secondary: {
        backgroundColor: colors.button.secondary.background,
        borderWidth: 1,
        borderColor: colors.button.secondary.border,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
      },
      ghost: {
        backgroundColor: colors.button.ghost.background,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
      },
    },

    text: {
      h1: {
        fontSize: typography.fontSize['4xl'],
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        lineHeight: typography.fontSize['4xl'] * typography.lineHeight.tight,
      },
      h2: {
        fontSize: typography.fontSize['3xl'],
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        lineHeight: typography.fontSize['3xl'] * typography.lineHeight.tight,
      },
      h3: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        lineHeight: typography.fontSize['2xl'] * typography.lineHeight.normal,
      },
      body: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.regular,
        color: colors.text.primary,
        lineHeight: typography.fontSize.base * typography.lineHeight.normal,
      },
      caption: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.regular,
        color: colors.text.secondary,
        lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
      },
      label: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.secondary,
        textTransform: 'uppercase' as const,
        letterSpacing: typography.letterSpacing.wide,
      },
      mono: {
        fontFamily: typography.fontFamily.mono,
        fontSize: typography.fontSize.sm,
        color: colors.text.primary,
      },
    },

    badge: {
      success: {
        backgroundColor: colors.success.bg,
        borderRadius: borderRadius.full,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
      },
      error: {
        backgroundColor: colors.error.bg,
        borderRadius: borderRadius.full,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
      },
      warning: {
        backgroundColor: colors.warning.bg,
        borderRadius: borderRadius.full,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
      },
      info: {
        backgroundColor: colors.info.bg,
        borderRadius: borderRadius.full,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
      },
    },

    divider: {
      height: 1,
      backgroundColor: colors.border.default,
      marginVertical: spacing.md,
    },
  },
} as const;

// Re-export for convenience
export { colors } from './colors';
export { spacing, borderRadius, typography, iconSize, elevation } from './spacing';

// Type exports
export type Theme = typeof theme;
