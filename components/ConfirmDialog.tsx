import { theme } from '@/constants/theme';
import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export interface ConfirmDialogProps {
  visible: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** When true, confirm button uses destructive (red) style */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDark: boolean;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Yes',
  cancelLabel = 'No',
  destructive = false,
  onConfirm,
  onCancel,
  isDark,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={[styles.card, isDark && styles.cardDark]} onPress={(e) => e.stopPropagation()}>
          {title ? (
            <Text style={[styles.title, isDark && styles.titleDark]}>{title}</Text>
          ) : null}
          <Text style={[styles.message, isDark && styles.messageDark]}>{message}</Text>
          <View style={styles.actions}>
            <Pressable
              style={[styles.button, styles.cancelButton, isDark && styles.cancelButtonDark]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelButtonText, isDark && styles.cancelButtonTextDark]}>
                {cancelLabel}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                destructive ? styles.confirmButtonDestructive : styles.confirmButton,
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.confirmButtonText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  title: {
    fontSize: theme.typography.title,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  titleDark: {
    color: theme.colors.textDark,
  },
  message: {
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    lineHeight: 22,
    marginBottom: theme.spacing.lg,
  },
  messageDark: {
    color: theme.colors.textSecondaryDark,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    justifyContent: 'flex-end',
  },
  button: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
  },
  cancelButtonDark: {
    backgroundColor: theme.colors.backgroundDark,
    borderColor: theme.colors.borderDark,
  },
  cancelButtonText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  cancelButtonTextDark: {
    color: theme.colors.textDark,
  },
  confirmButton: {
    backgroundColor: theme.colors.primary,
  },
  confirmButtonDestructive: {
    backgroundColor: theme.colors.error,
  },
  confirmButtonText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: '#fff',
  },
});
