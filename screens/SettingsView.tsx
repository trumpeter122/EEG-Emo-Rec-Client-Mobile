import React from 'react';
import { View, Text, ScrollView, Alert, Switch } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { NeuCard, NeuButton, NeuInput } from '../components/NeuComponents';
import { StorageService } from '../services/StorageService';
import { mockDevice } from '../services/MockDevice';
import { Moon, Globe, Download, Upload, Trash2, Eye, Code, ChevronDown, ChevronUp, Database } from 'lucide-react-native';

export const SettingsView = ({
  theme, setTheme, lang, setLang, isDevOpen, setIsDevOpen, useMock, setUseMock, devConfig, setDevConfig, mockSettings, setMockSettings, t
}: any) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e2e8f0' : '#374151';

  const handleExport = async () => {
    const data = await StorageService.exportData();
    const fileUri = FileSystem.documentDirectory + 'neuro_sense_export.csv';
    await FileSystem.writeAsStringAsync(fileUri, data);
    await Sharing.shareAsync(fileUri);
  };

  const handleClear = () => {
    Alert.alert('Confirm', t.deleteConfirm, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await StorageService.clear();
          Alert.alert(t.dataCleared);
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100, gap: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: textColor, marginTop: 10 }}>{t.config}</Text>

      <NeuCard theme={theme} style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ padding: 8, borderRadius: 20, backgroundColor: isDark ? '#374151' : '#e0e7ff' }}>
              <Moon size={20} color="#6366f1" />
            </View>
            <View>
              <Text style={{ fontWeight: 'bold', color: textColor }}>{t.darkMode}</Text>
              <Text style={{ fontSize: 10, color: '#9ca3af' }}>{t.toggleTheme}</Text>
            </View>
          </View>
          <Switch value={isDark} onValueChange={() => setTheme(isDark ? 'light' : 'dark')} trackColor={{ false: '#d1d5db', true: '#6366f1' }} />
        </View>

        <View style={{ height: 1, backgroundColor: isDark ? '#374151' : '#e5e7eb', marginVertical: 8 }} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ padding: 8, borderRadius: 20, backgroundColor: isDark ? '#374151' : '#e0e7ff' }}>
              <Globe size={20} color="#6366f1" />
            </View>
            <View>
              <Text style={{ fontWeight: 'bold', color: textColor }}>{t.language}</Text>
              <Text style={{ fontSize: 10, color: '#9ca3af' }}>{t.toggleLang}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', backgroundColor: isDark ? '#374151' : '#e5e7eb', borderRadius: 8, padding: 2 }}>
            <NeuButton theme={theme} active={lang === 'en'} onPress={() => setLang('en')} style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: lang === 'en' ? '#6366f1' : '#9ca3af' }}>En</Text>
            </NeuButton>
            <NeuButton theme={theme} active={lang === 'zh'} onPress={() => setLang('zh')} style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: lang === 'zh' ? '#6366f1' : '#9ca3af' }}>中</Text>
            </NeuButton>
          </View>
        </View>
      </NeuCard>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <NeuButton theme={theme} onPress={handleExport} style={{ width: '48%', padding: 16, alignItems: 'center' }}>
          <Download size={24} color="#10b981" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 12, fontWeight: 'bold', color: textColor }}>{t.exportCSV}</Text>
        </NeuButton>
        <NeuButton theme={theme} onPress={handleClear} style={{ width: '48%', padding: 16, alignItems: 'center' }}>
          <Trash2 size={24} color="#ef4444" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#ef4444' }}>{t.clearAll}</Text>
        </NeuButton>
      </View>

      <NeuCard theme={theme} style={{ padding: 16 }}>
        <NeuButton theme={theme} onPress={() => setIsDevOpen(!isDevOpen)} style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', backgroundColor: 'transparent', shadowOpacity: 0 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Code size={16} color="#9ca3af" />
            <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#6b7280' }}>{t.devTools}</Text>
          </View>
          {isDevOpen ? <ChevronUp size={16} color="#9ca3af" /> : <ChevronDown size={16} color="#9ca3af" />}
        </NeuButton>

        {isDevOpen && (
          <View style={{ marginTop: 16, gap: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase' }}>{t.mockEndpoint}</Text>
              <Switch value={useMock} onValueChange={setUseMock} trackColor={{ false: '#d1d5db', true: '#6366f1' }} />
            </View>

            <View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase' }}>{t.updateSpeed}</Text>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{devConfig.freq}ms</Text>
              </View>
              {/* Use Slider component here like in MonitorView */}
            </View>

            <View style={{ borderTopWidth: 1, borderTopColor: isDark ? '#374151' : '#e5e7eb', paddingTop: 16, gap: 12 }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#6b7280' }}>{t.mockGenSettings}</Text>

              <View>
                <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{t.recordCount}</Text>
                <NeuInput theme={theme} value={String(mockSettings.count)} keyboardType="numeric" onChangeText={(v: string) => setMockSettings({ ...mockSettings, count: +v })} />
              </View>

              <NeuButton theme={theme} onPress={async () => {
                await StorageService.seedMockData(mockSettings.count, Date.now() - 86400000 * 7, Date.now());
                Alert.alert("Generated!");
              }} style={{ marginTop: 8 }}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Database size={14} color={textColor} />
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: textColor }}>{t.genMock}</Text>
                </View>
              </NeuButton>
            </View>
          </View>
        )}
      </NeuCard>
    </ScrollView>
  );
};
