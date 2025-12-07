import React, { useState, useEffect, useCallback } from 'react';
import { SafeAreaView, StatusBar, View, useColorScheme, Platform, Text, Animated } from 'react-native';
import { Activity, Calendar, Settings, AlertCircle, CheckCircle, X } from 'lucide-react-native';
import { MonitorView } from './src/screens/MonitorView';
import { HistoryView } from './src/screens/HistoryView';
import { SettingsView } from './src/screens/SettingsView';
import { StorageService, EmotionData } from './src/services/StorageService';
import { mockDevice } from './src/services/MockDevice';
import { translations, Language } from './src/constants/translations';
import { NeuButton, NeuCard } from './src/components/NeuComponents';

export default function App() {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<'light'|'dark'>(systemScheme || 'light');
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];

  const [tab, setTab] = useState<'monitor'|'history'|'settings'>('monitor');
  const [view, setView] = useState<'map'|'line'>('map');

  const [status, setStatus] = useState('disconnected');
  const [currentData, setCurrentData] = useState<EmotionData|null>(null);
  const [history, setHistory] = useState<EmotionData[]>([]);
  const [allData, setAllData] = useState<EmotionData[]>([]);
  const [limit, setLimit] = useState(20);

  const [useMock, setUseMock] = useState(true);
  const [isDevOpen, setIsDevOpen] = useState(false);
  const [devConfig, setDevConfig] = useState({ freq: 1500, jitter: 1 });
  const [mockSettings, setMockSettings] = useState({
    count: 1000,
    start: new Date(Date.now() - 7 * 86400000).toISOString(),
    end: new Date().toISOString()
  });

  const [breathingOpen, setBreathingOpen] = useState(false);
  const [taggingOpen, setTaggingOpen] = useState(false);
  const [currentTag, setCurrentTag] = useState<string|null>(null);
  const [toasts, setToasts] = useState<{id: number, type: 'success'|'error'|'info', text: string}[]>([]);

  const addToast = useCallback((type: 'success'|'error'|'info', text: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, text }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  useEffect(() => {
    if (tab === 'history') {
      StorageService.getAll().then(data => setAllData(data));
    }
  }, [tab]);

  const handleConnect = async () => {
    if (!useMock) {
      addToast('error', t.bluetoothError);
      return;
    }
    setStatus('scanning');
    await mockDevice.connect(d => {
      const packet = { ...d, tag: currentTag || undefined };
      setCurrentData(packet);
      setHistory(prev => {
        const createNew = [...prev, packet];
        return createNew.slice(-50);
      });
      StorageService.save(packet);
    });
    setStatus('connected');
  };

  const disconnect = () => {
    mockDevice.disconnect();
    setStatus('disconnected');
    setCurrentData(null);
  };

  const handleTagSelect = (tag: string) => {
    setCurrentTag(tag || null);
    setTaggingOpen(false);
  };

  const backgroundColor = theme === 'dark' ? '#2d3748' : '#EFEEEE';
  const navColor = theme === 'dark' ? '#1a202c' : '#ffffff';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Toast Container */}
      <View style={{ position: 'absolute', top: Platform.OS==='ios'?50:40, left: 20, right: 20, zIndex: 100, gap: 8, alignItems: 'center' }}>
        {toasts.map(toast => (
           <View key={toast.id} style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, backgroundColor: theme==='dark'?'#2d3748':'#fff', shadowColor: '#000', shadowOffset: {width:0,height:4}, shadowOpacity: 0.1, shadowRadius: 4, elevation: 5, width: '100%', maxWidth: 400 }}>
              {toast.type === 'success' && <CheckCircle size={20} color="#22c55e" />}
              {toast.type === 'error' && <AlertCircle size={20} color="#ef4444" />}
              {toast.type === 'info' && <AlertCircle size={20} color="#3b82f6" />}
              <Text style={{ marginLeft: 10, color: theme==='dark'?'#e2e8f0':'#374151', fontWeight: 'bold', fontSize: 12, flex: 1 }}>{toast.text}</Text>
              <Text onPress={()=>setToasts(p=>p.filter(x=>x.id!==toast.id))} style={{padding:4}}><X size={14} color="#9ca3af"/></Text>
           </View>
        ))}
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 40 : 10 }}>
        {tab === 'monitor' && (
           <MonitorView 
             status={status} currentData={currentData} history={history} limit={limit} setLimit={setLimit}
             handleConnect={handleConnect} disconnect={disconnect} view={view} setView={setView}
             theme={theme} t={t} 
             onOpenBreathing={() => setBreathingOpen(true)} 
             onTag={() => setTaggingOpen(true)}
             currentTag={currentTag}
           />
        )}
        {tab === 'history' && <HistoryView allData={allData} setTab={setTab} t={t} theme={theme} />}
        {tab === 'settings' && (
           <SettingsView 
             theme={theme} setTheme={setTheme} lang={lang} setLang={setLang}
             isDevOpen={isDevOpen} setIsDevOpen={setIsDevOpen}
             useMock={useMock} setUseMock={setUseMock}
             devConfig={devConfig} setDevConfig={setDevConfig}
             mockSettings={mockSettings} setMockSettings={setMockSettings}
             t={t} showToast={addToast}
           />
        )}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={{ position: 'absolute', bottom: 30, left: 20, right: 20, height: 70, borderRadius: 24, backgroundColor: navColor, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', shadowColor: "#000", shadowOffset: {width:0, height:8}, shadowOpacity: 0.1, shadowRadius: 12, elevation: 10, borderWidth: 1, borderColor: theme==='dark'?'#2d3748':'rgba(255,255,255,0.5)' }}>
         <NeuButton theme={theme} active={tab==='monitor'} onPress={()=>setTab('monitor')} style={{borderRadius: 50, width: 50, height: 50}}>
           <Activity size={24} color={tab==='monitor' ? '#6366f1' : '#9ca3af'} />
         </NeuButton>
         <NeuButton theme={theme} active={tab==='history'} onPress={()=>setTab('history')} style={{borderRadius: 50, width: 50, height: 50}}>
           <Calendar size={24} color={tab==='history' ? '#6366f1' : '#9ca3af'} />
         </NeuButton>
         <NeuButton theme={theme} active={tab==='settings'} onPress={()=>setTab('settings')} style={{borderRadius: 50, width: 50, height: 50}}>
           <Settings size={24} color={tab==='settings' ? '#6366f1' : '#9ca3af'} />
         </NeuButton>
      </View>

      {/* Simple Modal Overlays */}
      {taggingOpen && (
        <View style={{position:'absolute', top:0,bottom:0,left:0,right:0, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', alignItems:'center', zIndex:200}}>
           <NeuCard theme={theme} style={{ width: 300, padding: 20 }}>
              <Text style={{fontWeight:'bold', color: theme==='dark'?'#fff':'#333', marginBottom:16}}>{t.selectTag}</Text>
              <View style={{flexDirection:'row', flexWrap:'wrap', gap: 10}}>
                {Object.entries(t.tags).map(([k, label]) => (
                   <NeuButton key={k} theme={theme} active={currentTag===k} onPress={()=>handleTagSelect(k)} style={{width:'47%'}}>
                      <Text style={{fontSize:12, fontWeight:'bold', color: currentTag===k ? '#6366f1' : (theme==='dark'?'#fff':'#333')}}>{label as string}</Text>
                   </NeuButton>
                ))}
                <NeuButton theme={theme} onPress={()=>handleTagSelect('')} style={{width:'100%', marginTop: 10}}><Text style={{fontSize:12, color:'#ef4444'}}>{t.clearAll}</Text></NeuButton>
              </View>
           </NeuCard>
        </View>
      )}
      {breathingOpen && (
        <View style={{position:'absolute', top:0,bottom:0,left:0,right:0, backgroundColor:'rgba(0,0,0,0.9)', justifyContent:'center', alignItems:'center', zIndex:200}}>
           <View style={{width:200, height:200, borderRadius:100, backgroundColor:'#6366f1', alignItems:'center', justifyContent:'center', shadowColor:'#6366f1', shadowOpacity:0.5, shadowRadius:20}}>
              <Text style={{color:'#fff', fontWeight:'bold', fontSize:24}}>{t.inhale}</Text>
           </View>
           <Text onPress={()=>setBreathingOpen(false)} style={{marginTop:40, color:'#fff', fontSize:16}}>{t.clearAll}</Text>
        </View>
      )}

    </SafeAreaView>
  );
}