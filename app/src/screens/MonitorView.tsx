import React from 'react';
import { View, Text, Dimensions, ScrollView, TouchableOpacity, Platform } from 'react-native';
import Svg, { Line, Circle, Text as SvgText, Path } from 'react-native-svg';
import { NeuCard, NeuButton, NeuConcaveContainer } from '../components/NeuComponents';
import { EmotionData } from '../services/StorageService';
import { Bluetooth, Wind, Tag, Grid, TrendingUp, BluetoothConnected, BluetoothOff } from 'lucide-react-native';
import Slider from '@react-native-community/slider';

const { width } = Dimensions.get('window');

export const MonitorView = ({
  status, currentData, history, limit, setLimit, handleConnect, disconnect, view, setView, theme, t, onOpenBreathing, onTag, currentTag
}: any) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e2e8f0' : '#374151';
  const iconColor = isDark ? '#e2e8f0' : '#374151';

  // --- Charts ---
  const MapChart = () => {
    const size = width - 80;
    const padding = 35; // Matched Web padding
    const innerSize = size - padding * 2;
    const scale = (val: number) => ((val - 1) / 8) * innerSize;
    const getX = (val: number) => padding + scale(val);
    const getY = (val: number) => size - (padding + scale(val));
    const points = [...history.slice(-limit)];
    if (currentData) points.push(currentData);

    return (
      <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
        {/* Concave Background container matched Web */}
        <NeuConcaveContainer theme={theme} style={{ width: size, height: size, borderRadius: 24, position: 'absolute' }} />

        <Svg width={size} height={size} style={{ overflow: 'visible', zIndex: 10 }}>
          <Line x1={padding} y1={size / 2} x2={size - padding} y2={size / 2} stroke={isDark ? '#4b5563' : '#d1d5db'} strokeWidth="1" />
          <Line x1={size / 2} y1={padding} x2={size / 2} y2={size - padding} stroke={isDark ? '#4b5563' : '#d1d5db'} strokeWidth="1" />

          <SvgText x={size / 2} y={15} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold" letterSpacing={2}>{t.activated}</SvgText>
          <SvgText x={size / 2} y={size - 5} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold" letterSpacing={2}>{t.deactivated}</SvgText>
          <SvgText x={15} y={size / 2} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold" letterSpacing={2} rotation="-90" originX="15" originY={size / 2}>{t.unpleasant}</SvgText>
          <SvgText x={size - 15} y={size / 2} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold" letterSpacing={2} rotation="90" originX={size - 15} originY={size / 2}>{t.pleasant}</SvgText>

          <SvgText x={padding + 10} y={padding + 20} fill="rgba(248, 113, 113, 0.6)" fontSize="10" fontWeight="bold">{t.stressed}</SvgText>
          <SvgText x={size - padding - 10} y={padding + 20} textAnchor="end" fill="rgba(234, 179, 8, 0.6)" fontSize="10" fontWeight="bold">{t.excited}</SvgText>
          <SvgText x={padding + 10} y={size - padding - 15} fill="rgba(96, 165, 250, 0.6)" fontSize="10" fontWeight="bold">{t.tired}</SvgText>
          <SvgText x={size - padding - 10} y={size - padding - 15} textAnchor="end" fill="rgba(34, 197, 94, 0.6)" fontSize="10" fontWeight="bold">{t.relaxed}</SvgText>

          {points.map((p, i) => {
            if (i === points.length - 1) return null;
            const np = points[i + 1];
            const opacity = Math.max(0.1, Math.pow((i + 1) / points.length, 2));
            return (
              <Line key={i} x1={getX(p.valence)} y1={getY(p.arousal)} x2={getX(np.valence)} y2={getY(np.arousal)}
                stroke="#6366f1" strokeWidth="3" strokeOpacity={opacity} strokeLinecap="round" />
            );
          })}
          {currentData && <Circle cx={getX(currentData.valence)} cy={getY(currentData.arousal)} r="8" fill="#6366f1" />}
        </Svg>
      </View>
    );
  };

  const LineChart = () => {
    const visible = history.slice(-limit);
    const height = 250;
    const chartWidth = width - 80;
    const padding = 20;

    const scaleY = (v: number) => (height - padding) - ((v - 1) / 8) * (height - padding * 2);
    const scaleX = (i: number) => padding + (i * ((chartWidth - padding * 2) / (Math.max(visible.length - 1, 1))));

    const pathV = visible.map((d: EmotionData, i: number) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(d.valence)}`).join(' ');
    const pathA = visible.map((d: EmotionData, i: number) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(d.arousal)}`).join(' ');

    return (
      <NeuConcaveContainer theme={theme} style={{ padding: 10, alignItems: 'center' }}>
        {visible.length < 2 ? (
          <View style={{ height: height - 20, width: chartWidth, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: '#9ca3af', fontSize: 12 }}>{t.waitingData}</Text>
          </View>
        ) : (
          <Svg width={chartWidth} height={height}>
            {[1, 5, 9].map(v => <Line key={v} x1={padding} y1={scaleY(v)} x2={chartWidth - padding} y2={scaleY(v)} stroke={isDark ? '#4b5563' : '#d1d5db'} strokeDasharray="4 4" />)}
            <Path d={pathV} fill="none" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" />
            <Path d={pathA} fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
          </Svg>
        )}
      </NeuConcaveContainer>
    );
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100, gap: 24 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 12, height: 12, borderRadius: 10, backgroundColor: '#22c55e', shadowColor: '#22c55e', shadowOpacity: 0.45, shadowRadius: 8 }} />
          <View>
            <Text style={{ fontSize: 24, fontWeight: '700', color: textColor, letterSpacing: -0.5 }}>EEG-Emo-Rec</Text>
            <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 }}>{t.liveFeed}</Text>
          </View>
        </View>
        <NeuButton onPress={status === 'connected' ? disconnect : handleConnect} theme={theme}
          style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, borderRadius: 99 }}>
          {status === 'connected' ? <BluetoothConnected size={16} color="#22c55e" /> : status === 'scanning' ? <Bluetooth size={16} color="#eab308" /> : <BluetoothOff size={16} color="#94a3b8" />}
          <Text style={{ color: status === 'connected' ? '#22c55e' : (status === 'scanning' ? '#eab308' : '#94a3b8'), fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {status === 'connected' ? t.linked : status === 'scanning' ? t.scanning : t.offline}
          </Text>
        </NeuButton>
      </View>

      {/* Main Monitor Card */}
      <NeuCard theme={theme} style={{ alignItems: 'center', minHeight: 380, padding: 16 }}>
        {/* Controls Row */}
        <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, zIndex: 20 }}>
          {/* <View style={{ flexDirection: 'row', gap: 8 }}> */}
          {/*   <NeuButton theme={theme} onPress={onOpenBreathing} style={{ padding: 10, borderRadius: 10 }}><Wind size={18} color="#6366f1" /></NeuButton> */}
          {/*   <NeuButton theme={theme} onPress={onTag} active={!!currentTag} style={{ padding: 10, borderRadius: 10, flexDirection: 'row', gap: 6 }}> */}
          {/*     <Tag size={18} color={currentTag ? (isDark ? '#e2e8f0' : '#374151') : "#6366f1"} /> */}
          {/*     {currentTag && <Text style={{ fontSize: 12, color: textColor, fontWeight: '700' }}>{t.tags[currentTag]}</Text>} */}
          {/*   </NeuButton> */}
          {/* </View> */}
          <NeuConcaveContainer theme={theme} style={{ paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: isDark ? '#141b28' : '#e6eaf3' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: view === 'map' ? 'rgba(99,102,241,0.12)' : 'rgba(236,72,153,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: isDark ? '#0f172a' : '#d8dee9' }}>
                {view === 'map' ? <Grid size={16} color="#6366f1" /> : <TrendingUp size={16} color="#ec4899" />}
              </View>
              <View>
                <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1 }}>{t.liveFeed}</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: textColor }}>
                  {view === 'map' ? 'Affect Map' : 'Trends'}
                </Text>
              </View>
            </View>
          </NeuConcaveContainer>

          {/* View Toggle (Concave style like Web) */}
          <NeuConcaveContainer theme={theme} style={{ flexDirection: 'row', padding: 4, borderRadius: 12, backgroundColor: isDark ? '#161d2a' : '#eceff5', borderWidth: 0 }}>
            <TouchableOpacity onPress={() => setView('map')} style={{ paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: view === 'map' ? '#6366f1' : 'transparent' }}>
              <Grid size={16} color={view === 'map' ? 'white' : '#9ca3af'} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setView('line')} style={{ paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: view === 'line' ? '#6366f1' : 'transparent' }}>
              <TrendingUp size={16} color={view === 'line' ? 'white' : '#9ca3af'} />
            </TouchableOpacity>
          </NeuConcaveContainer>
        </View>

        {/* State Label */}
        <View style={{ alignItems: 'center', marginBottom: 10, marginTop: -10 }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1 }}>{t.currentState}</Text>
          <Text style={{ fontSize: 24, fontWeight: '700', color: '#6366f1', marginTop: 4 }}>
            {currentData ? ((currentData.valence >= 5 && currentData.arousal >= 5) ? t.excited : (currentData.valence < 5 && currentData.arousal >= 5) ? t.stressed : (currentData.valence < 5 && currentData.arousal < 5) ? t.fatigued : t.relaxed) : "--"}
          </Text>
        </View>

        {view === 'map' ? <MapChart /> : <LineChart />}

        {/* Slider */}
        <NeuConcaveContainer theme={theme} style={{ width: '100%', marginTop: 24, paddingVertical: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, paddingHorizontal: 4 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase' }}>{t.trailLength}</Text>
            <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase' }}>{limit} {t.pts}</Text>
          </View>
          <Slider
            style={{ width: '100%', height: 24 }}
            minimumValue={1} maximumValue={30} step={1}
            value={limit} onValueChange={setLimit}
            minimumTrackTintColor="#6366f1" maximumTrackTintColor={isDark ? "#2c3445" : "#cfd5e4"}
            thumbTintColor="#6366f1"
          />
        </NeuConcaveContainer>
      </NeuCard>

      {/* Stat Cards */}
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <NeuCard theme={theme} style={{ flex: 1, alignItems: 'center', paddingVertical: 20 }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: 8 }}>{t.valence}</Text>
          <Text style={{ fontSize: 32, fontWeight: '700', color: '#a855f7' }}>{currentData?.valence ?? '-'}</Text>
          {/* Progress Bar Simulation */}
          <View style={{ width: '80%', height: 6, backgroundColor: isDark ? '#161d2a' : '#e2e6ef', borderRadius: 4, marginTop: 12, overflow: 'hidden' }}>
            <View style={{ height: '100%', backgroundColor: '#a855f7', width: `${((currentData?.valence || 0) / 9) * 100}%` }} />
          </View>
        </NeuCard>
        <NeuCard theme={theme} style={{ flex: 1, alignItems: 'center', paddingVertical: 20 }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', marginBottom: 8 }}>{t.arousal}</Text>
          <Text style={{ fontSize: 32, fontWeight: '700', color: '#ec4899' }}>{currentData?.arousal ?? '-'}</Text>
          <View style={{ width: '80%', height: 6, backgroundColor: isDark ? '#161d2a' : '#e2e6ef', borderRadius: 4, marginTop: 12, overflow: 'hidden' }}>
            <View style={{ height: '100%', backgroundColor: '#ec4899', width: `${((currentData?.arousal || 0) / 9) * 100}%` }} />
          </View>
        </NeuCard>
      </View>
    </ScrollView>
  );
};
