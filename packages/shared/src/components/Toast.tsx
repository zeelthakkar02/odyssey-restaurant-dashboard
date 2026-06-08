import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet, ViewStyle } from "react-native";
import { tokens } from "../tokens";

export interface ToastProps {
  visible: boolean;
  message: string;
  type?: "success" | "warning" | "error" | "info";
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  visible,
  message,
  type = "success",
  onClose,
  duration = 4000,
}) => {
  useEffect(() => {
    if (visible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onClose]);

  if (!visible) return null;

  const getToastStyle = (): ViewStyle => {
    let borderColor = tokens.colors.border.light;
    if (type === "success") borderColor = tokens.colors.status.completed.text;
    else if (type === "error") borderColor = tokens.colors.status.cancelled.text;
    else if (type === "warning") borderColor = tokens.colors.status.pending.text;
    else if (type === "info") borderColor = tokens.colors.brand.secondary;

    return {
      borderColor,
    };
  };

  return (
    <View style={[styles.container, getToastStyle(), tokens.shadows.lg]}>
      <View style={styles.content}>
        <View style={[styles.indicator, { backgroundColor: getToastStyle().borderColor }]} />
        <View style={styles.textContainer}>
          <Text style={styles.messageText}>{message}</Text>
        </View>
      </View>
      <Pressable onPress={onClose} style={styles.closeBtn}>
        <Text style={styles.closeText}>×</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 24,
    right: 24,
    backgroundColor: tokens.colors.bg.surface,
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: 340,
    zIndex: 999999,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  indicator: {
    width: 4,
    height: 24,
    borderRadius: tokens.radius.xs,
    marginRight: tokens.spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  messageText: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.medium,
  },
  closeBtn: {
    paddingLeft: tokens.spacing.md,
    justifyContent: "center",
  },
  closeText: {
    color: tokens.colors.text.secondary,
    fontSize: 20,
    fontWeight: "300",
  },
});
