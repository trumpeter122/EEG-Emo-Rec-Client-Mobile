import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { NeuCard, NeuInput, NeuButton } from '../components/NeuComponents';
import { Lock, UserRound } from 'lucide-react-native';

export const LoginView = ({ theme, t, onLogin }: any) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e2e8f0' : '#1f2937';
  const [username, setUsername] = useState('user');
  const [password, setPassword] = useState('123');

  const handleSubmit = () => {
    onLogin(username.trim(), password);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <Text style={{ fontSize: 28, fontWeight: '800', color: textColor, letterSpacing: -0.5 }}>{t.loginTitle}</Text>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#94a3b8', marginTop: 6 }}>{t.loginSubtitle}</Text>
        </View>

        <NeuCard theme={theme} style={{ width: '100%', padding: 18, gap: 12 }}>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.6 }}>{t.username}</Text>
            <NeuInput theme={theme} value={username} onChangeText={setUsername} placeholder={t.username} />
          </View>
          <View style={{ gap: 6, marginTop: 4 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.6 }}>{t.password}</Text>
            <NeuInput theme={theme} value={password} secureTextEntry onChangeText={setPassword} placeholder={t.password} />
          </View>

          <NeuButton theme={theme} onPress={handleSubmit} style={{ marginTop: 8, paddingVertical: 14, borderRadius: 16, flexDirection: 'row', gap: 8 }}>
            <Lock size={18} color="#6366f1" />
            <Text style={{ color: textColor, fontWeight: '700', fontSize: 14 }}>{t.signIn}</Text>
          </NeuButton>

          <View style={{ alignItems: 'center', marginTop: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <UserRound size={16} color="#94a3b8" />
              <Text style={{ fontSize: 11, color: '#94a3b8' }}>{t.credentialsHint}</Text>
            </View>
          </View>
        </NeuCard>
      </View>
    </KeyboardAvoidingView>
  );
};
