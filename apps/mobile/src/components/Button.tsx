import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { colors } from '@/constants/colors';

type Props = PropsWithChildren<{
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}>;

export function Button({ children, onPress, variant = 'primary', disabled, loading, style }: Props) {
  const palette = {
    primary: { background: colors.accent, foreground: '#FFFFFF', border: colors.accent },
    secondary: { background: colors.surface, foreground: colors.ink, border: colors.line },
    danger: { background: '#FFF1F0', foreground: colors.danger, border: '#FECDCA' },
    ghost: { background: 'transparent', foreground: colors.accentDark, border: 'transparent' },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.background, borderColor: palette.border, opacity: disabled ? 0.45 : pressed ? 0.78 : 1 },
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={palette.foreground} />
        : <Text style={[styles.label, { color: palette.foreground }]}>{children}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 15, fontWeight: '700' },
});
