import React from 'react';
import { TouchableOpacity, View, Text, TextInput, StyleSheet, ViewStyle, Platform, Animated } from 'react-native';

const colors = {
  light: { base: '#EFEEEE', shadowLight: '#FFFFFF', shadowDark: '#D1D5DB', text: '#374151' },
  dark: { base: '#2d3748', shadowLight: '#3e4c63', shadowDark: '#1a202c', text: '#e2e8f0' }
};

interface NeuProps {
  children?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  theme: 'light' | 'dark';
  pressed?: boolean;
}

// Standard text styles to match Web's Inter font feel
const fontStyle = {
  fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  fontWeight: '500' as const,
};

export const NeuCard = ({ children, style, theme }: NeuProps) => {
  const c = colors[theme];
  return (
    <View style={[styles.card, { backgroundColor: c.base, borderColor: theme==='light'?'#fff':c.shadowLight, borderTopWidth: 1, borderLeftWidth: 1 }, style]}>
      {children}
    </View>
  );
};

export const NeuConcaveContainer = ({ children, style, theme }: NeuProps) => {
  const c = colors[theme];
  // Simulating concave with darker background and inner border
  return (
    <View style={[
      styles.concave, 
      { 
        backgroundColor: theme === 'dark' ? '#283141' : '#E5E7EB', // Slightly darker than base
        borderColor: theme === 'dark' ? '#1a202c' : '#d1d5db',
        borderWidth: 1
      }, 
      style
    ]}>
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
      activeOpacity={0.7}
      style={[
        styles.button, 
        { 
          backgroundColor: active ? (theme === 'dark' ? '#374151' : '#e5e7eb') : c.base,
          borderColor: active ? 'transparent' : (theme==='light'?'#fff':c.shadowLight),
          borderTopWidth: active ? 0 : 1,
          borderLeftWidth: active ? 0 : 1,
          elevation: active ? 0 : 4,
          shadowOpacity: active ? 0 : 0.1,
        },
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
        { 
          backgroundColor: theme==='dark'?'#283141':'#E5E7EB', 
          color: c.text,
          borderColor: theme === 'dark' ? '#1a202c' : '#d1d5db',
          borderWidth: 1
        },
        style
      ]}
      placeholderTextColor="#9ca3af"
      {...props}
    />
  );
};

export const NeuToggle = ({ checked, onChange, theme }: { checked: boolean, onChange: (v: boolean) => void, theme: 'light'|'dark' }) => {
  return (
    <TouchableOpacity onPress={() => onChange(!checked)} activeOpacity={0.9}>
      <View style={[
        styles.toggleTrack, 
        { backgroundColor: theme === 'dark' ? '#4b5563' : '#e5e7eb' }
      ]}>
         <View style={[
           styles.toggleThumb,
           { 
             backgroundColor: checked ? '#6366f1' : '#9ca3af',
             transform: [{ translateX: checked ? 22 : 2 }]
           }
         ]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    // iOS Shadow
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    // Android Shadow
    elevation: 5,
  },
  concave: {
    borderRadius: 16,
    padding: 12,
    // Simulating depth with internal border and bg color
  },
  button: {
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowRadius: 5,
  },
  input: {
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    ...fontStyle,
  },
  toggleTrack: {
    width: 48,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  }
});