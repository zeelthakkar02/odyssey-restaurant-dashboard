import React from "react";
import { View, Pressable, StyleSheet, ViewStyle } from "react-native";
import { tokens } from "../tokens";

export interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  hoverEffect = false,
}) => {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed, hovered }: any) => [
          styles.card,
          hoverEffect && hovered && styles.cardHover,
          pressed && { opacity: 0.9 },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.bg.surface,
    borderColor: tokens.colors.border.default,
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    ...tokens.shadows.sm,
  },
  cardHover: {
    borderColor: tokens.colors.border.light,
    backgroundColor: tokens.colors.bg.surfaceHover,
  },
});
