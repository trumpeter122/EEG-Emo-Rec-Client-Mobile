import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { NeuCard, NeuButton, NeuConcaveContainer } from '../components/NeuComponents';
import { EmotionData } from '../services/StorageService';
import { Database, PieChart, Calculator, Maximize, Layers, History } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export const HistoryView = ({ allData, setTab, t, theme }: any) => {
  const [timeScale, setTimeScale] = useState<'hour'|'day'|'week'|'month'>('day');
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e2e8f0' : '#374151';

  const { filtered, stats, heatmapGrid } = useMemo(() => {
    const now = Date.now();
    const ranges = { hour: 3600000, day: 86400000, week: 604800000, month: 2592000000 };
    const filteredData = allData.filter((d: EmotionData) => d.timestamp >= now - ranges[timeScale]);
    
    const count = filteredData.length;
    const avgV = count > 0 ? (filteredData.reduce((a:any,b:any)=>a+b.valence,0)/count).toFixed(1) : '-';
    const avgA = count > 0 ? (filteredData.reduce((a:any,b:any)=>a+b.arousal,0)/count).toFixed(1) : '-';
    
    let minV = 9, maxV = 1, minA = 9, maxA = 1;
    if(count > 0) {
       filteredData.forEach((d:any) => {
          if(d.valence < minV) minV = d.valence;
          if(d.valence > maxV) maxV = d.valence;
          if(d.arousal < minA) minA = d.arousal;
          if(d.arousal > maxA) maxA = d.arousal;
       });
    } else { minV=0; maxV=0; minA=0; maxA=0; }

    const states = {e:0,s:0,f:0,r:0};
    filteredData.forEach((d:any) => {
      if(d.valence>=5) d.arousal>=5 ? states.e++ : states.r++;
      else d.arousal>=5 ? states.s++ : states.f++;
    });
    const dominantStateKey = count > 0 ? Object.entries(states).sort((a,b)=>b[1]-a[1])[0][0] : '-';
    const dominantLabel = dominantStateKey === 'e' ? t.excited : dominantStateKey === 's' ? t.stressed : dominantStateKey === 'r' ? t.relaxed : dominantStateKey === 'f' ? t.fatigued : '--';

    const map = new Map<number, number>();
    let maxDensity = 1;
    filteredData.forEach((d: EmotionData) => {
      const dt = new Date(d.timestamp);
      const k = timeScale === 'hour' ? dt.getMinutes() : timeScale === 'day' ? dt.getHours() : timeScale === 'week' ? dt.getDay() : dt.getDate();
      map.set(k, (map.get(k)||0)+1);
      maxDensity = Math.max(maxDensity, map.get(k)!);
    });

    return { filtered: filteredData, stats: { count, avgV, avgA, minV, maxV, minA, maxA, states, dominantLabel }, heatmapGrid: { map, max: maxDensity } };
  }, [allData, timeScale, t]);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100, gap: 16 }} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <View style={{ width: 12, height: 12, borderRadius: 10, backgroundColor: '#6366f1', shadowColor: '#6366f1', shadowOpacity: 0.45, shadowRadius: 8 }} />
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: textColor, letterSpacing: -0.5 }}>{t.analytics}</Text>
      </View>
      
      <NeuCard theme={theme} style={{ flexDirection: 'row', padding: 4 }}>
        {(['hour','day','week','month']).map((s: any) => (
          <TouchableOpacity key={s} onPress={()=>setTimeScale(s)} 
            style={{
                flex:1, paddingVertical: 10, alignItems:'center', borderRadius: 12,
                backgroundColor: timeScale===s ? '#6366f1' : 'transparent'
            }}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', textTransform:'uppercase', color: timeScale===s?'white':'#9ca3af' }}>
                {s === 'hour' ? 'Hour' : s === 'day' ? 'Day' : s === 'week' ? 'Week' : 'Month'}
            </Text>
          </TouchableOpacity>
        ))}
      </NeuCard>

      {filtered.length > 0 ? (
        <>
          <View style={{ flexDirection: 'row', gap: 16 }}>
             <NeuCard theme={theme} style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
                <View style={{flexDirection:'row', alignItems:'center', gap:4, marginBottom:4}}>
                    <Database size={14} color="#9ca3af"/>
                    <Text style={{fontSize:10, fontWeight:'bold', color:'#9ca3af', textTransform:'uppercase'}}>{t.samples}</Text>
                </View>
                <Text style={{fontSize:24, fontWeight:'bold', color: textColor}}>{stats.count}</Text>
             </NeuCard>
             <NeuCard theme={theme} style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
                <View style={{flexDirection:'row', alignItems:'center', gap:4, marginBottom:4}}>
                    <PieChart size={14} color="#9ca3af"/>
                    <Text style={{fontSize:10, fontWeight:'bold', color:'#9ca3af', textTransform:'uppercase'}}>{t.dominant}</Text>
                </View>
                <Text style={{fontSize:20, fontWeight:'bold', color: '#6366f1'}}>{stats.dominantLabel}</Text>
             </NeuCard>
          </View>

          <NeuCard theme={theme} style={{ padding: 16 }}>
             <View style={{flexDirection:'row', alignItems:'center', gap:4, marginBottom:16}}>
                <Calculator size={14} color="#9ca3af"/>
                <Text style={{fontSize:12, fontWeight:'bold', color:'#9ca3af', textTransform:'uppercase'}}>{t.avgLevels}</Text>
             </View>
             <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
               <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#a855f7' }}>{stats.avgV}</Text>
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{t.valence}</Text>
               </View>
               <View style={{ width: 1, backgroundColor: isDark?'#4b5563':'#d1d5db' }} />
               <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#ec4899' }}>{stats.avgA}</Text>
                  <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{t.arousal}</Text>
               </View>
             </View>
          </NeuCard>

          <NeuCard theme={theme} style={{ padding: 16 }}>
              <View style={{flexDirection:'row', alignItems:'center', gap:4, marginBottom:16}}>
                <Maximize size={14} color="#9ca3af"/>
                <Text style={{fontSize:12, fontWeight:'bold', color:'#9ca3af', textTransform:'uppercase'}}>{t.rangeAnalysis}</Text>
             </View>
              <View style={{ gap: 16 }}>
                  {[{ label: t.rangeValence, min: stats.minV, max: stats.maxV, color: '#a855f7' },
                    { label: t.rangeArousal, min: stats.minA, max: stats.maxA, color: '#ec4899' }].map((item, idx) => (
                      <View key={idx}>
                          <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:4}}>
                             <Text style={{fontSize:10, fontWeight:'bold', color:'#6b7280'}}>{item.label}</Text>
                             <Text style={{fontSize:10, fontWeight:'bold', color:'#6b7280'}}>{item.min} - {item.max}</Text>
                          </View>
                          <View style={{height:8, backgroundColor: isDark?'#374151':'#e5e7eb', borderRadius:4, overflow:'hidden', position:'relative'}}>
                               <View style={{ position:'absolute', left: `${((item.min-1)/8)*100}%`, width: `${Math.max(5, ((item.max-item.min)/8)*100)}%`, height:'100%', backgroundColor: item.color, borderRadius:4, opacity: 1 }} />
                               {/* Background track opacity simulation */}
                               <View style={{ position:'absolute', left: 0, right: 0, top:0, bottom:0, backgroundColor: item.color, opacity: 0.1 }} />
                          </View>
                      </View>
                  ))}
              </View>
          </NeuCard>

          <NeuCard theme={theme} style={{ padding: 16 }}>
            <Text style={{fontSize:12, fontWeight:'bold', color:'#9ca3af', textTransform:'uppercase', marginBottom:12}}>{t.emoDist}</Text>
            <NeuConcaveContainer theme={theme} style={{ flexDirection: 'row', height: 20, borderRadius: 8, overflow: 'hidden', padding: 0, borderWidth: 0 }}>
              <View style={{ flex: stats.states.s, backgroundColor: '#f87171' }} />
              <View style={{ flex: stats.states.e, backgroundColor: '#facc15' }} />
              <View style={{ flex: stats.states.r, backgroundColor: '#4ade80' }} />
              <View style={{ flex: stats.states.f, backgroundColor: '#60a5fa' }} />
            </NeuConcaveContainer>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
              {[ {l:t.stressed, c:'#f87171'}, {l:t.excited, c:'#facc15'}, {l:t.relaxed, c:'#4ade80'}, {l:t.fatigued, c:'#60a5fa'} ].map((x,i) => (
                  <View key={i} style={{flexDirection:'row', alignItems:'center', gap:4}}>
                      <View style={{width:8, height:8, borderRadius:4, backgroundColor:x.c}}/>
                      <Text style={{fontSize:9, fontWeight:'bold', color:'#6b7280', textTransform:'uppercase'}}>{x.l}</Text>
                  </View>
              ))}
            </View>
          </NeuCard>

          <NeuCard theme={theme} style={{ padding: 16 }}>
             <View style={{flexDirection:'row', alignItems:'center', gap:4, marginBottom:12}}>
                <Layers size={14} color="#9ca3af"/>
                <Text style={{fontSize:12, fontWeight:'bold', color:'#9ca3af', textTransform:'uppercase'}}>{t.activityHeatmap}</Text>
             </View>
             <NeuConcaveContainer theme={theme} style={{ padding: 10, borderRadius: 12 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                  {Array.from({length: timeScale==='hour'?60 : timeScale==='day'?24 : timeScale==='week'?7 : 31}, (_, i) => i + (timeScale==='month'?1:0)).map(k => {
                     const val = heatmapGrid.map.get(k) || 0;
                     const intensity = val / heatmapGrid.max;
                     const bg = val === 0 ? (isDark?'#161d2a':'#e2e6ef') : intensity < 0.3 ? '#a5b4fc' : intensity < 0.6 ? '#6366f1' : '#4f46e5';
                     return (
                        <View key={k} style={{ 
                            width: (width - 80) / (timeScale === 'hour' ? 10 : 7) - 4, 
                            height: 24, 
                            borderRadius: 6, 
                            backgroundColor: bg,
                            borderWidth: val === 0 ? 1 : 0,
                            borderColor: isDark ? '#0f172a' : '#d8dee9'
                        }} />
                     );
                  })}
               </View>
             </NeuConcaveContainer>
          </NeuCard>
        </>
      ) : (
        <View style={{ alignItems: 'center', paddingVertical: 60, opacity: 0.5 }}>
           <History size={48} color="#9ca3af" />
           <Text style={{ marginTop: 16, color: '#9ca3af' }}>{t.noData}</Text>
           <NeuButton theme={theme} onPress={()=>setTab('settings')} style={{marginTop:20}}>
              <Text style={{fontSize:12, fontWeight:'bold', color:'#6366f1'}}>{t.goToSettings}</Text>
           </NeuButton>
        </View>
      )}
    </ScrollView>
  );
};
