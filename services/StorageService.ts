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
        // Simple append, realistic implementation might need file system for large data
        // For AsyncStorage, we'll limit size
        newContent = existingRaw + '\n' + line;
        if (newContent.length > 500000) { // Limit size for performance
           const rows = newContent.split('\n');
           newContent = rows.slice(rows.length - 5000).join('\n');
        }
      }
      await AsyncStorage.setItem(STORAGE_KEY, newContent);
    } catch (e) { console.error("Storage save failed", e); }
  },

  getAll: async (): Promise<EmotionData[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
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
