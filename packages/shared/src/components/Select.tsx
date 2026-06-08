import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ViewStyle,
  ScrollView,
} from "react-native";
import { tokens } from "../tokens";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps {
  label?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  style?: ViewStyle;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  onValueChange,
  options,
  placeholder = "Select an option",
  style,
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleSelect = (val: string) => {
    onValueChange(val);
    setIsOpen(false);
  };

  return (
    <View style={[styles.container, style, { zIndex: isOpen ? 100 : 1 }]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        style={({ pressed }) => [
          styles.selector,
          isOpen && styles.selectorActive,
          !!error && styles.selectorError,
          pressed && { opacity: 0.8 },
        ]}
      >
        <Text
          style={[
            styles.selectorText,
            !selectedOption && { color: tokens.colors.text.muted },
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Text style={styles.arrowIcon}>{isOpen ? "▲" : "▼"}</Text>
      </Pressable>

      {isOpen && (
        <View style={[styles.dropdown, tokens.shadows.md]}>
          <ScrollView style={styles.dropdownScroll} nestedScrollEnabled={true}>
            {options.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => handleSelect(option.value)}
                style={({ pressed, hovered }: any) => [
                  styles.option,
                  option.value === value && styles.optionSelected,
                  (!!hovered || pressed) && styles.optionHovered,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    option.value === value && styles.optionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: tokens.spacing.lg,
    width: "100%",
    position: "relative",
  },
  label: {
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.medium,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing.xs,
  },
  selector: {
    backgroundColor: tokens.colors.bg.input,
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectorActive: {
    borderColor: tokens.colors.border.focus,
  },
  selectorError: {
    borderColor: tokens.colors.status.cancelled.text,
  },
  selectorText: {
    flex: 1,
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.md,
  },
  arrowIcon: {
    color: tokens.colors.text.secondary,
    fontSize: 10,
    marginLeft: tokens.spacing.sm,
  },
  dropdown: {
    position: "absolute",
    top: 68, // label height (approx) + input height
    left: 0,
    right: 0,
    backgroundColor: tokens.colors.bg.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border.light,
    borderRadius: tokens.radius.md,
    maxHeight: 200,
    overflow: "hidden",
    zIndex: 9999,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  option: {
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    backgroundColor: "transparent",
  },
  optionHovered: {
    backgroundColor: tokens.colors.bg.surfaceHover,
  },
  optionSelected: {
    backgroundColor: "rgba(249, 115, 22, 0.1)",
  },
  optionText: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.md,
  },
  optionTextSelected: {
    color: tokens.colors.brand.primary,
    fontWeight: tokens.typography.weight.semibold,
  },
  errorText: {
    color: tokens.colors.status.cancelled.text,
    fontSize: tokens.typography.size.xs,
    marginTop: tokens.spacing.xs,
  },
});
