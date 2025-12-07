import React from 'react';
import { TouchableOpacity, View, Text, TextInput, StyleSheet, ViewStyle } from 'react-native';

const colors = {
  light: { base: '#EFEEEE', shadowLight: '#FFFFFF', shadowDark: '#D1D5DB', text: '#374151' },
  dark: { base: '#2d3748', shadowLight: '#3e4c63', shadowDark: '#1a202c', text: '#e2e8f0' }
};

interface NeuProps {
  children?: React.ReactNode;
  style?: ViewStyle;
  theme: 'light' | 'dark';
  pressed?: boolean;
}

export const NeuCard = ({ children, style, theme }: NeuProps) => {
  const c = colors[theme];
  return (
    <View style={[styles.card, { backgroundColor: c.base, borderColor: c.shadowLight, borderTopWidth: 1, borderLeftWidth: 1, shadowColor: "#000" }, style]}>
      {children}
    </View>
  );
};

export const NeuButton = ({ onPress, children, active = false, style, theme, disabled = false }: any) => {
  const c = colors[theme];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: active ? (theme === 'dark' ? '#374151' : '#e5e7eb') : c.base },
        style,
        disabled && { opacity: 0.5 }
      ]}
    >
      {children}
    </TouchableOpacity>
  );
};

export const NeuInput = ({ value, onChangeText, style, theme, ...props }: any) => {
  const c = colors[theme];
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      style={[
        styles.input,
        { backgroundColor: theme === 'dark' ? '#283141' : '#e2e4e8', color: c.text },
        style
      ]}
      placeholderTextColor="#9ca3af"
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    // Native shadow simulation
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  button: {
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  input: {
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
  }
});
