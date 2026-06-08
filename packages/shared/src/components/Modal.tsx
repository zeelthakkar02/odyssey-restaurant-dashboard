import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { tokens } from "../tokens";
import { Button } from "./Button";

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footerActions?: Array<{
    label: string;
    onPress: () => void;
    variant?: "primary" | "secondary" | "danger" | "outline";
    loading?: boolean;
  }>;
  size?: "sm" | "md" | "lg";
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  footerActions,
  size = "md",
}) => {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View
        style={[
          styles.modalContainer,
          size === "sm" && styles.sizeSm,
          size === "lg" && styles.sizeLg,
          tokens.shadows.lg,
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>

        {/* Content */}
        <ScrollView style={styles.content}>{children}</ScrollView>

        {/* Footer */}
        {footerActions && footerActions.length > 0 && (
          <View style={styles.footer}>
            {footerActions.map((action, idx) => (
              <Button
                key={idx}
                label={action.label}
                onPress={action.onPress}
                variant={action.variant || "secondary"}
                loading={action.loading}
                style={{ marginLeft: idx > 0 ? tokens.spacing.md : 0 }}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute", // custom layout overlay
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(3, 7, 18, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99999,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    width: "90%",
    maxWidth: 560,
    backgroundColor: tokens.colors.bg.surface,
    borderColor: tokens.colors.border.light,
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    overflow: "hidden",
    maxHeight: "85%",
  },
  sizeSm: {
    maxWidth: 400,
  },
  sizeLg: {
    maxWidth: 800,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: tokens.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
  },
  title: {
    fontSize: tokens.typography.size.lg,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
  },
  closeButton: {
    padding: tokens.spacing.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    color: tokens.colors.text.secondary,
    fontSize: 24,
    fontWeight: "300",
  },
  content: {
    padding: tokens.spacing.lg,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: tokens.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border.default,
    backgroundColor: "rgba(18, 27, 45, 0.4)",
  },
});
