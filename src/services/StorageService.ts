import AsyncStorage from '@react-native-async-storage/async-storage';

export interface EmotionData {
  valence: number;
  arousal: number;
  timestamp: number;
  tag?: string;
}

const STORAGE_KEY = 'neurosense_history_v1';

export const StorageService = {
  save: async (data: EmotionData) => {
    try {
      const existingRaw = await AsyncStorage.getItem(STORAGE_KEY);
      const line = `${data.valence},${data.arousal},${data.timestamp},${data.tag || ''}`;
      let newContent = '';

      if (!existingRaw) newContent = line;
      else {
        newContent = existingRaw + '\n' + line;
        // Limit size for performance (keep last 10k lines approx)
        if (newContent.length > 200000) { 
           const rows = newContent.split('\n');
           if (rows.length > 10000) {
             newContent = rows.slice(rows.length - 10000).join('\n');
           }
        }
      }
      await AsyncStorage.setItem(STORAGE_KEY, newContent);
    } catch (e) { console.error("Storage save failed", e); }
  },

  getAll: async (): Promise<EmotionData[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      
      // Handle legacy JSON if present
      if (raw.trim().startsWith('[')) return JSON.parse(raw);

      const lines = raw.split('\n');
      const data: EmotionData[] = [];
      for (const line of lines) {
        if (!line.trim()) continue;
        const p = line.split(',');
        if (p.length >= 3) {
          const v = parseInt(p[0]), a = parseInt(p[1]), t = parseInt(p[2]);
          const tag = p[3] || undefined;
          if (!isNaN(v)) data.push({ valence: v, arousal: a, timestamp: t, tag });
        }
      }
      return data;
    } catch (e) { return []; }
  },

  clear: async () => await AsyncStorage.removeItem(STORAGE_KEY),

  exportData: async (): Promise<string> => {
    return (await AsyncStorage.getItem(STORAGE_KEY)) || '';
  },

  importData: async (content: string): Promise<{ success: boolean; message: string; count?: number }> => {
    try {
      let validItems: EmotionData[] = [];
      if (content.trim().startsWith('[')) {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          validItems = parsed.filter((item: any) => typeof item.valence === 'number');
        }
      } else {
        content.split('\n').forEach(line => {
           const p = line.split(',');
           if (p.length >= 3) {
             const v = Number(p[0]), a = Number(p[1]), t = Number(p[2]);
             const tag = p[3] || undefined;
             if(!isNaN(v)) validItems.push({valence:v, arousal:a, timestamp:t, tag});
           }
        });
      }

      if (validItems.length === 0) return { success: false, message: 'No valid data found.' };

      const current = await StorageService.getAll();
      const combined = [...current, ...validItems].sort((a,b) => a.timestamp - b.timestamp).slice(-10000);
      const csv = combined.map(d => `${d.valence},${d.arousal},${d.timestamp},${d.tag||''}`).join('\n');
      
      await AsyncStorage.setItem(STORAGE_KEY, csv);
      return { success: true, message: 'Import successful', count: validItems.length };
    } catch (e) { return { success: false, message: 'Parse Error.' }; }
  },

  seedMockData: async (count: number, start: number, end: number) => {
    const data: EmotionData[] = [];
    const interval = (end - start) / Math.max(1, count);
    let [cV, cA] = [5, 5];
    
    for (let i = 0; i < count; i++) {
      const timestamp = Math.floor(start + (i * interval));
      cV = Math.max(1, Math.min(9, cV + (Math.random() > 0.5 ? 1 : -1)));
      cA = Math.max(1, Math.min(9, cA + (Math.random() > 0.5 ? 1 : -1)));
      data.push({ valence: cV, arousal: cA, timestamp });
    }
    const csv = data.map(d => `${d.valence},${d.arousal},${d.timestamp},`).join('\n');
    await AsyncStorage.setItem(STORAGE_KEY, csv);
  }
};