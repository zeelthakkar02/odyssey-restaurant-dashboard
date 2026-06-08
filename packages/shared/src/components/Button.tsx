import React from "react";
import {
  Pressable,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from "react-native";
import { tokens } from "../tokens";

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  style,
}) => {
  const getButtonStyles = (pressed: boolean, hovered: boolean): ViewStyle[] => {
    const base: ViewStyle = {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: tokens.radius.md,
      borderWidth: 1,
      borderColor: "transparent",
      opacity: disabled || loading ? 0.6 : 1,
    };

    // Size styles
    const paddingStyles: ViewStyle =
      size === "sm"
        ? { paddingVertical: 6, paddingHorizontal: 12 }
        : size === "lg"
        ? { paddingVertical: 14, paddingHorizontal: 28 }
        : { paddingVertical: 10, paddingHorizontal: 20 }; // md default

    // Variant styles
    let variantStyle: ViewStyle = {};
    if (variant === "primary") {
      variantStyle = {
        backgroundColor: hovered ? tokens.colors.brand.primaryHover : tokens.colors.brand.primary,
        borderColor: hovered ? tokens.colors.brand.primaryHover : tokens.colors.brand.primary,
      };
    } else if (variant === "secondary") {
      variantStyle = {
        backgroundColor: hovered ? tokens.colors.bg.surfaceHover : tokens.colors.bg.surface,
        borderColor: tokens.colors.border.default,
      };
    } else if (variant === "outline") {
      variantStyle = {
        backgroundColor: hovered ? "rgba(255, 255, 255, 0.05)" : "transparent",
        borderColor: tokens.colors.border.light,
      };
    } else if (variant === "danger") {
      variantStyle = {
        backgroundColor: hovered ? "#dc2626" : "#ef4444",
        borderColor: hovered ? "#dc2626" : "#ef4444",
      };
    } else if (variant === "ghost") {
      variantStyle = {
        backgroundColor: hovered ? "rgba(255, 255, 255, 0.05)" : "transparent",
      };
    }

    if (pressed && !disabled && !loading) {
      variantStyle.opacity = 0.8;
    }

    return [base, paddingStyles, variantStyle, style || {}];
  };

  const getTextStyles = (hovered: boolean): TextStyle => {
    const base: TextStyle = {
      fontSize: size === "sm" ? tokens.typography.size.sm : tokens.typography.size.md,
      fontWeight: tokens.typography.weight.semibold,
      textAlign: "center",
    };

    let colorStyle: TextStyle = { color: tokens.colors.text.primary };
    if (variant === "primary" || variant === "danger") {
      colorStyle = { color: "#ffffff" };
    } else if (variant === "outline" || variant === "ghost") {
      colorStyle = { color: hovered ? tokens.colors.brand.primary : tokens.colors.text.secondary };
    } else if (variant === "secondary") {
      colorStyle = { color: tokens.colors.text.primary };
    }

    return { ...base, ...colorStyle };
  };

  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed, hovered }: any) => getButtonStyles(pressed, !!hovered)}
      disabled={disabled || loading}
    >
      {({ hovered }: any) => (
        <>
          {loading && (
            <ActivityIndicator
              size="small"
              color={variant === "primary" || variant === "danger" ? "#ffffff" : tokens.colors.brand.primary}
              style={{ marginRight: 8 }}
            />
          )}
          <Text style={getTextStyles(!!hovered)}>{label}</Text>
        </>
      )}
    </Pressable>
  );
};
