import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, Modal, TextInput, TouchableOpacity } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { NeuCard, NeuButton, NeuInput, NeuToggle } from '../components/NeuComponents';
import { StorageService } from '../services/StorageService';
import { Moon, Globe, Download, Upload, Trash2, Eye, Code, ChevronDown, ChevronUp, Database, X, LogOut } from 'lucide-react-native';

export const SettingsView = ({ 
  theme, setTheme, lang, setLang, isDevOpen, setIsDevOpen, useMock, setUseMock, devConfig, setDevConfig, mockSettings, setMockSettings, t, showToast, onLogout
}: any) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e2e8f0' : '#374151';
  
  // View Data State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [readable, setReadable] = useState(true);

  const handleExport = async () => {
    try {
      const data = await StorageService.exportData();
      const fileUri = FileSystem.documentDirectory + 'neuro_sense_export.csv';
      await FileSystem.writeAsStringAsync(fileUri, data);
      await Sharing.shareAsync(fileUri);
    } catch (e) {
      Alert.alert('Error', 'Failed to export data.');
    }
  };

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/plain', 'application/json'] });
      if (result.canceled) return;
      
      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri);
      const res = await StorageService.importData(content);
      
      if (res.success) {
        showToast('success', t.importSuccess);
      } else {
        showToast('error', t.importError);
      }
    } catch (e) {
      showToast('error', 'File read error');
    }
  };

  const handleViewData = async () => {
    const data = await StorageService.exportData();
    setModalContent(data);
    setModalOpen(true);
  };

  const handleClear = () => {
    Alert.alert(t.clearAll, t.deleteConfirm, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await StorageService.clear();
        showToast('info', t.dataCleared);
      }}
    ]);
  };

  const formatData = (content: string) => {
    if (!readable) return content;
    return content.split('\n').map(l => {
       const p = l.split(',');
       if (p.length >= 3) {
         const date = new Date(parseInt(p[2])).toLocaleString();
         const tag = p[3] ? `[${p[3]}]` : '';
         return `V:${p[0]} A:${p[1]} ${tag} | ${date}`;
       }
       return l;
    }).join('\n');
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100, gap: 20 }} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: textColor, marginTop: 10, letterSpacing: -0.5 }}>{t.config}</Text>

      <NeuCard theme={theme} style={{ padding: 16, gap: 16 }}>
        {/* Dark Mode */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
             <View style={{ padding: 8, borderRadius: 20, backgroundColor: isDark?'#374151':'#e0e7ff' }}>
                <Moon size={20} color="#6366f1"/>
             </View>
             <View>
               <Text style={{ fontWeight: 'bold', color: textColor, fontSize: 14 }}>{t.darkMode}</Text>
               <Text style={{ fontSize: 10, color: '#9ca3af' }}>{t.toggleTheme}</Text>
             </View>
          </View>
          <NeuToggle checked={isDark} onChange={() => setTheme(isDark ? 'light' : 'dark')} theme={theme} />
        </View>

        <View style={{ height: 1, backgroundColor: isDark?'#374151':'#e5e7eb' }} />

        {/* Language */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
             <View style={{ padding: 8, borderRadius: 20, backgroundColor: isDark?'#374151':'#e0e7ff' }}>
                <Globe size={20} color="#6366f1"/>
             </View>
             <View>
               <Text style={{ fontWeight: 'bold', color: textColor, fontSize: 14 }}>{t.language}</Text>
               <Text style={{ fontSize: 10, color: '#9ca3af' }}>{t.toggleLang}</Text>
             </View>
          </View>
          <View style={{ flexDirection: 'row', backgroundColor: isDark?'#374151':'#e5e7eb', borderRadius: 8, padding: 4 }}>
             <TouchableOpacity onPress={()=>setLang('en')} style={{paddingVertical:4, paddingHorizontal:12, borderRadius:6, backgroundColor: lang==='en'?(isDark?'#4b5563':'#fff'):'transparent'}}>
               <Text style={{fontSize:12, fontWeight:'bold', color: lang==='en'?'#6366f1':'#9ca3af'}}>En</Text>
             </TouchableOpacity>
             <TouchableOpacity onPress={()=>setLang('zh')} style={{paddingVertical:4, paddingHorizontal:12, borderRadius:6, backgroundColor: lang==='zh'?(isDark?'#4b5563':'#fff'):'transparent'}}>
               <Text style={{fontSize:12, fontWeight:'bold', color: lang==='zh'?'#6366f1':'#9ca3af'}}>中</Text>
             </TouchableOpacity>
          </View>
        </View>
      </NeuCard>

      {/* Data Actions Grid */}
      <NeuCard theme={theme} style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5 }}>{t.dataMgmt}</Text>
          <View style={{ width: 8, height: 8, borderRadius: 6, backgroundColor: '#6366f1', shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 6 }} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <NeuButton theme={theme} onPress={handleViewData} style={{ width: '48%', padding: 16, alignItems: 'center', gap: 8 }}>
             <Eye size={24} color="#6366f1" />
             <Text style={{ fontSize: 12, fontWeight: 'bold', color: textColor }}>{t.viewData}</Text>
          </NeuButton>
          <NeuButton theme={theme} onPress={handleExport} style={{ width: '48%', padding: 16, alignItems: 'center', gap: 8 }}>
             <Download size={24} color="#10b981" />
             <Text style={{ fontSize: 12, fontWeight: 'bold', color: textColor }}>{t.exportCSV}</Text>
          </NeuButton>
          <NeuButton theme={theme} onPress={handleImport} style={{ width: '48%', padding: 16, alignItems: 'center', gap: 8 }}>
             <Upload size={24} color="#3b82f6" />
             <Text style={{ fontSize: 12, fontWeight: 'bold', color: textColor }}>{t.import}</Text>
          </NeuButton>
          <NeuButton theme={theme} onPress={handleClear} style={{ width: '48%', padding: 16, alignItems: 'center', gap: 8 }}>
             <Trash2 size={24} color="#ef4444" />
             <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#ef4444' }}>{t.clearAll}</Text>
          </NeuButton>
        </View>
      </NeuCard>

      {onLogout && (
        <NeuCard theme={theme} style={{ padding: 16, gap: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5 }}>{t.signOut}</Text>
          <NeuButton theme={theme} onPress={onLogout} style={{ padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center', borderRadius: 14 }}>
            <LogOut size={18} color="#ef4444" />
            <Text style={{ fontSize: 14, fontWeight: '700', color: textColor }}>{t.signOut}</Text>
          </NeuButton>
        </NeuCard>
      )}

      {/* Developer Options */}
      <NeuCard theme={theme} style={{ padding: 16 }}>
         <TouchableOpacity onPress={()=>setIsDevOpen(!isDevOpen)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems:'center' }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
               <Code size={16} color="#9ca3af" />
               <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#6b7280' }}>{t.devTools}</Text>
            </View>
            {isDevOpen ? <ChevronUp size={16} color="#9ca3af"/> : <ChevronDown size={16} color="#9ca3af"/>}
         </TouchableOpacity>
         
         {isDevOpen && (
           <View style={{ marginTop: 16, gap: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: isDark?'#374151':'#f9fafb', padding: 8, borderRadius: 8 }}>
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase' }}>{t.mockEndpoint}</Text>
                  <NeuToggle checked={useMock} onChange={setUseMock} theme={theme} />
              </View>

              <View style={{ gap: 8 }}>
                 <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                   <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af', textTransform:'uppercase' }}>{t.updateSpeed}</Text>
                   <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{devConfig.freq}ms</Text>
                 </View>
                 {/* Placeholder for slider, implementing properly requires community slider in dev block too */}
                 <NeuInput theme={theme} keyboardType="numeric" value={String(devConfig.freq)} onChangeText={(v: string)=> {
                     setDevConfig({...devConfig, freq: +v});
                 }} />
              </View>

              <View style={{ borderTopWidth: 1, borderTopColor: isDark?'#374151':'#e5e7eb', paddingTop: 16, gap: 12 }}>
                 <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#6b7280' }}>{t.mockGenSettings}</Text>
                 
                 <View>
                   <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af', marginBottom: 4 }}>{t.recordCount}</Text>
                   <NeuInput theme={theme} value={String(mockSettings.count)} keyboardType="numeric" onChangeText={(v:string) => setMockSettings({...mockSettings, count: +v})} />
                 </View>

                 <NeuButton theme={theme} onPress={async () => {
                    await StorageService.seedMockData(mockSettings.count, Date.now() - 86400000 * 7, Date.now());
                    showToast('success', "Mock data generated!");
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

      {/* Data Viewer Modal */}
      <Modal visible={modalOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={{ flex: 1, backgroundColor: isDark ? '#1a202c' : '#f3f4f6', padding: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: textColor }}>{t.rawData}</Text>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <TouchableOpacity onPress={()=>setReadable(!readable)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: isDark?'#2d3748':'#e5e7eb', padding: 6, borderRadius: 20 }}>
                 <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#6b7280' }}>{t.readable}</Text>
                 <NeuToggle checked={readable} onChange={setReadable} theme={theme} />
              </TouchableOpacity>
              <TouchableOpacity onPress={()=>setModalOpen(false)} style={{ padding: 8, backgroundColor: isDark?'#2d3748':'#e5e7eb', borderRadius: 20 }}>
                <X size={20} color={textColor} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={{ flex: 1, backgroundColor: isDark ? '#2d3748' : '#fff', borderRadius: 16, padding: 10 }}>
            <TextInput 
              multiline 
              editable={false} 
              style={{ color: textColor, fontFamily: 'System', fontSize: 10 }} 
              value={formatData(modalContent)} 
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};
