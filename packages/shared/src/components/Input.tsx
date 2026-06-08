import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextStyle,
  KeyboardTypeOptions,
} from "react-native";
import { tokens } from "../tokens";

export interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  disabled?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  keyboardType = "default",
  style,
  inputStyle,
  disabled = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          !!error && styles.inputWrapperError,
          disabled && styles.inputWrapperDisabled,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={tokens.colors.text.muted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={!disabled}
          style={[
            styles.textInput,
            disabled && styles.textInputDisabled,
            inputStyle,
          ]}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: tokens.spacing.lg,
    width: "100%",
  },
  label: {
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.medium,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing.xs,
  },
  inputWrapper: {
    backgroundColor: tokens.colors.bg.input,
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    height: 44,
    justifyContent: "center",
  },
  inputWrapperFocused: {
    borderColor: tokens.colors.border.focus,
  },
  inputWrapperError: {
    borderColor: tokens.colors.status.cancelled.text,
  },
  inputWrapperDisabled: {
    backgroundColor: "rgba(22, 34, 56, 0.4)",
    borderColor: tokens.colors.border.default,
  },
  textInput: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.md,
    padding: 0,
    outlineStyle: "none" as any, // for Web to disable standard browser focus ring
  },
  textInputDisabled: {
    color: tokens.colors.text.muted,
  },
  errorText: {
    color: tokens.colors.status.cancelled.text,
    fontSize: tokens.typography.size.xs,
    marginTop: tokens.spacing.xs,
  },
});
