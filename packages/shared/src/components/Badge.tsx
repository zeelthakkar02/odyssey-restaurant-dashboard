import React from "react";
import { View, Text, ViewStyle, TextStyle } from "react-native";
import { tokens } from "../tokens";

export interface BadgeProps {
  label: string;
  status?:
    | "pending"
    | "accepted"
    | "preparing"
    | "ready"
    | "completed"
    | "cancelled"
    | "neutral";
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  status = "neutral",
  style,
}) => {
  const getBadgeStyle = (): ViewStyle => {
    const base: ViewStyle = {
      paddingVertical: tokens.spacing.xs,
      paddingHorizontal: tokens.spacing.sm,
      borderRadius: tokens.radius.full,
      borderWidth: 1,
      alignSelf: "flex-start",
    };

    let colorStyle: ViewStyle = {
      backgroundColor: "rgba(148, 163, 184, 0.1)",
      borderColor: "rgba(148, 163, 184, 0.2)",
    };

    if (status !== "neutral" && tokens.colors.status[status]) {
      const config = tokens.colors.status[status];
      colorStyle = {
        backgroundColor: config.bg,
        borderColor: config.border,
      };
    }

    return { ...base, ...colorStyle, ...style };
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontSize: tokens.typography.size.xs,
      fontWeight: tokens.typography.weight.bold,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    };

    let colorStyle: TextStyle = {
      color: tokens.colors.text.secondary,
    };

    if (status !== "neutral" && tokens.colors.status[status]) {
      colorStyle = {
        color: tokens.colors.status[status].text,
      };
    }

    return { ...base, ...colorStyle };
  };

  return (
    <View style={getBadgeStyle()}>
      <Text style={getTextStyle()}>{label}</Text>
    </View>
  );
};
