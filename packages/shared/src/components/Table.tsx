import React from "react";
import { View, Text, StyleSheet, ViewStyle, Pressable } from "react-native";
import { tokens } from "../tokens";

// Table Container
export interface TableProps {
  children: React.ReactNode;
  style?: ViewStyle;
}
export const Table: React.FC<TableProps> = ({ children, style }) => {
  return <View style={[styles.table, style]}>{children}</View>;
};

// Table Header Row
export interface TableHeaderProps {
  children: React.ReactNode;
  style?: ViewStyle;
}
export const TableHeader: React.FC<TableHeaderProps> = ({ children, style }) => {
  return <View style={[styles.headerRow, style]}>{children}</View>;
};

// Table Data Row
export interface TableRowProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}
export const TableRow: React.FC<TableRowProps> = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed, hovered }: any) => [
          styles.dataRow,
          hovered && styles.dataRowHovered,
          pressed && { opacity: 0.8 },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.dataRow, style]}>{children}</View>;
};

// Table Cell
export interface TableCellProps {
  children: React.ReactNode;
  flex?: number;
  style?: ViewStyle;
  align?: "left" | "center" | "right";
  isHeader?: boolean;
}
export const TableCell: React.FC<TableCellProps> = ({
  children,
  flex = 1,
  style,
  align = "left",
  isHeader = false,
}) => {
  const alignStyle: ViewStyle =
    align === "center"
      ? { alignItems: "center" }
      : align === "right"
      ? { alignItems: "flex-end" }
      : { alignItems: "flex-start" };

  return (
    <View style={[styles.cell, { flex }, alignStyle, style]}>
      {isHeader && typeof children === "string" ? (
        <Text style={styles.headerText}>{children}</Text>
      ) : typeof children === "string" ? (
        <Text style={styles.cellText}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  table: {
    width: "100%",
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
    borderRadius: tokens.radius.lg,
    overflow: "hidden",
    backgroundColor: tokens.colors.bg.surface,
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "rgba(18, 27, 45, 0.8)",
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
  },
  dataRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  dataRowHovered: {
    backgroundColor: tokens.colors.bg.surfaceHover,
  },
  cell: {
    justifyContent: "center",
    paddingHorizontal: tokens.spacing.xs,
  },
  headerText: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.bold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cellText: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.md,
  },
});
