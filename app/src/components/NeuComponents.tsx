import React from 'react';
import { TouchableOpacity, View, TextInput, StyleSheet, ViewStyle, Platform } from 'react-native';

const colors = {
  light: { base: '#EEF1F5', sunken: '#E4E7EE', shadowLight: 'rgba(255,255,255,0.9)', shadowDark: 'rgba(163,177,198,0.55)', text: '#1f2937' },
  dark: { base: '#1f2532', sunken: '#1a202c', shadowLight: 'rgba(255,255,255,0.07)', shadowDark: 'rgba(0,0,0,0.6)', text: '#e2e8f0' }
};

const radius = 18;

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
  const baseShadow = theme === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.18)';
  const overlayOpacity = theme === 'dark' ? 0.08 : 0.65;
  return (
    <View style={[
      styles.card,
      {
        backgroundColor: c.base,
        borderColor: c.shadowLight,
        shadowColor: baseShadow,
      },
      style
    ]}>
      <View style={[StyleSheet.absoluteFillObject, { borderRadius: radius, borderTopWidth: 1.5, borderLeftWidth: 1.5, borderColor: c.shadowLight, opacity: overlayOpacity }]} pointerEvents="none" />
      {children}
    </View>
  );
};

export const NeuConcaveContainer = ({ children, style, theme }: NeuProps) => {
  const c = colors[theme];
  const highlightShadow = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.6)';
  // Simulating concave with darker background and inner border
  return (
    <View style={[
      styles.concave,
      {
        backgroundColor: c.sunken,
        borderColor: theme === 'dark' ? '#0f172a' : '#d8dee9',
        borderWidth: 1,
        shadowColor: highlightShadow,
      },
      style
    ]}>
      {children}
    </View>
  );
};

export const NeuButton = ({ onPress, children, active = false, style, theme, disabled = false }: any) => {
  const c = colors[theme];
  const baseShadow = theme === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.18)';
  return (
    <TouchableOpacity 
      onPress={onPress} 
      disabled={disabled}
      activeOpacity={0.7}
      style={[
        styles.button,
        {
          backgroundColor: active ? (theme === 'dark' ? '#252c3a' : '#e5e8f0') : c.base,
          borderColor: active ? 'transparent' : c.shadowLight,
          transform: [{ translateY: active ? 1 : 0 }],
          shadowOpacity: active ? 0.08 : 0.18,
          shadowOffset: active ? { width: 2, height: 4 } : { width: 4, height: 6 },
          shadowColor: baseShadow,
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
  const shadowColor = theme === 'dark' ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.08)';
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      style={[
        styles.input,
        { 
          backgroundColor: c.sunken,
          color: c.text,
          borderColor: theme === 'dark' ? '#0f172a' : '#d8dee9',
          borderWidth: 1,
          shadowColor,
        },
        style
      ]}
      placeholderTextColor="#9ca3af"
      {...props}
    />
  );
};

export const NeuToggle = ({ checked, onChange, theme }: { checked: boolean, onChange: (v: boolean) => void, theme: 'light'|'dark' }) => {
  const baseShadow = theme === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.15)';
  const thumbShadow = theme === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.25)';
  return (
    <TouchableOpacity onPress={() => onChange(!checked)} activeOpacity={0.9}>
      <View style={[
        styles.toggleTrack, 
        { backgroundColor: theme === 'dark' ? '#2c3445' : '#e7eaf3', borderColor: theme === 'dark' ? '#0f172a' : '#d8dee9', shadowColor: baseShadow }
      ]}>
         <View style={[
           styles.toggleThumb,
           { 
             backgroundColor: checked ? '#6366f1' : '#9ca3af',
             transform: [{ translateX: checked ? 22 : 2 }],
             shadowColor: thumbShadow
           }
         ]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radius,
    padding: 12,
    shadowOffset: { width: 10, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  concave: {
    borderRadius: radius,
    padding: 12,
    shadowOffset: { width: -6, height: -6 },
    shadowOpacity: 0.6,
    shadowRadius: 14,
    elevation: 3,
  },
  button: {
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 4, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
  input: {
    borderRadius: 14,
    padding: 12,
    fontSize: 14,
    ...fontStyle,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleTrack: {
    width: 48,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    shadowColor: "rgba(0,0,0,0.25)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 3,
    elevation: 4,
  }
});
