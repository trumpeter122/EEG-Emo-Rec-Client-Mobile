import React from 'react';
import { View, Text, Dimensions, ScrollView, TouchableOpacity } from 'react-native';
import Svg, { Line, Circle, Text as SvgText, G, Path } from 'react-native-svg';
import { NeuCard, NeuButton } from '../components/NeuComponents';
import { EmotionData } from '../services/StorageService';
import { Bluetooth, Activity, Wind, Tag, Grid, TrendingUp } from 'lucide-react-native';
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
    const padding = 20;
    const innerSize = size - padding * 2;
    const scale = (val: number) => ((val - 1) / 8) * innerSize;
    const getX = (val: number) => padding + scale(val);
    const getY = (val: number) => size - (padding + scale(val));
    const points = [...history.slice(-limit)];
    if (currentData) points.push(currentData);

    return (
      <Svg width={size} height={size} style={{ overflow: 'visible' }}>
        <Line x1={padding} y1={size / 2} x2={size - padding} y2={size / 2} stroke={isDark ? '#4b5563' : '#d1d5db'} strokeWidth="1" />
        <Line x1={size / 2} y1={padding} x2={size / 2} y2={size - padding} stroke={isDark ? '#4b5563' : '#d1d5db'} strokeWidth="1" />

        <SvgText x={size / 2} y={15} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold">{t.activated}</SvgText>
        <SvgText x={size / 2} y={size - 5} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold">{t.deactivated}</SvgText>
        <SvgText x={15} y={size / 2} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold" rotation="-90" originX="15" originY={size / 2}>{t.unpleasant}</SvgText>
        <SvgText x={size - 15} y={size / 2} textAnchor="middle" fill="#9ca3af" fontSize="10" fontWeight="bold" rotation="90" originX={size - 15} originY={size / 2}>{t.pleasant}</SvgText>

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
    );
  };

  const LineChart = () => {
    const visible = history.slice(-limit);
    const height = 250;
    const chartWidth = width - 80;
    const padding = 10;

    const scaleY = (v: number) => (height - padding) - ((v - 1) / 8) * (height - padding * 2);
    const scaleX = (i: number) => padding + (i * ((chartWidth - padding * 2) / (Math.max(visible.length - 1, 1))));

    const pathV = visible.map((d: EmotionData, i: number) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(d.valence)}`).join(' ');
    const pathA = visible.map((d: EmotionData, i: number) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(d.arousal)}`).join(' ');

    if (visible.length < 2) return <View style={{ height, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: '#9ca3af' }}>{t.waitingData}</Text></View>;

    return (
      <Svg width={chartWidth} height={height}>
        {[1, 5, 9].map(v => <Line key={v} x1={0} y1={scaleY(v)} x2={chartWidth} y2={scaleY(v)} stroke={isDark ? '#4b5563' : '#e5e7eb'} strokeDasharray="4 4" />)}
        <Path d={pathV} fill="none" stroke="#8b5cf6" strokeWidth="3" />
        <Path d={pathA} fill="none" stroke="#ec4899" strokeWidth="3" />
      </Svg>
    );
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100, gap: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: textColor }}>NeuroSense</Text>
          <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase' }}>{t.liveFeed}</Text>
        </View>
        <NeuButton onPress={status === 'connected' ? disconnect : handleConnect} theme={theme}
          style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16 }}>
          <Bluetooth size={16} color={status === 'connected' ? '#22c55e' : iconColor} />
          <Text style={{ color: status === 'connected' ? '#22c55e' : iconColor, fontSize: 12, fontWeight: 'bold' }}>
            {status === 'connected' ? t.linked : status === 'scanning' ? t.scanning : t.offline}
          </Text>
        </NeuButton>
      </View>

      <NeuCard theme={theme} style={{ alignItems: 'center', minHeight: 380 }}>
        <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <NeuButton theme={theme} onPress={onOpenBreathing} style={{ padding: 8 }}><Wind size={16} color="#6366f1" /></NeuButton>
            <NeuButton theme={theme} onPress={onTag} active={!!currentTag} style={{ padding: 8, flexDirection: 'row', gap: 4 }}>
              <Tag size={16} color={currentTag ? "#fff" : "#6366f1"} />
              {currentTag && <Text style={{ fontSize: 10, color: '#fff', fontWeight: 'bold' }}>{t.tags[currentTag]}</Text>}
            </NeuButton>
          </View>

          <View style={{ flexDirection: 'row', backgroundColor: isDark ? '#1f2937' : '#e5e7eb', borderRadius: 8, padding: 2 }}>
            <TouchableOpacity onPress={() => setView('map')} style={{ padding: 6, borderRadius: 6, backgroundColor: view === 'map' ? '#6366f1' : 'transparent' }}>
              <Grid size={14} color={view === 'map' ? 'white' : '#9ca3af'} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setView('line')} style={{ padding: 6, borderRadius: 6, backgroundColor: view === 'line' ? '#6366f1' : 'transparent' }}>
              <TrendingUp size={14} color={view === 'line' ? 'white' : '#9ca3af'} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ alignItems: 'center', marginBottom: 10 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#6366f1' }}>
            {currentData ? ((currentData.valence >= 5 && currentData.arousal >= 5) ? t.excited : (currentData.valence < 5 && currentData.arousal >= 5) ? t.stressed : (currentData.valence < 5 && currentData.arousal < 5) ? t.fatigued : t.relaxed) : "--"}
          </Text>
        </View>

        {view === 'map' ? <MapChart /> : <LineChart />}

        <View style={{ width: '100%', marginTop: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{t.trailLength}</Text>
            <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#9ca3af' }}>{limit} {t.pts}</Text>
          </View>
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={1} maximumValue={30} step={1}
            value={limit} onValueChange={setLimit}
            minimumTrackTintColor="#6366f1" maximumTrackTintColor="#d1d5db"
            thumbTintColor="#6366f1"
          />
        </View>
      </NeuCard>

      {/* Cards for V/A values */}
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <NeuCard theme={theme} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#9ca3af' }}>{t.valence}</Text>
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#a855f7' }}>{currentData?.valence ?? '-'}</Text>
        </NeuCard>
        <NeuCard theme={theme} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#9ca3af' }}>{t.arousal}</Text>
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#ec4899' }}>{currentData?.arousal ?? '-'}</Text>
        </NeuCard>
      </View>
    </ScrollView>
  );
};
