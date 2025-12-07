
import React, { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from "react";
import { createRoot } from "react-dom/client";
import { 
  Activity, Settings as SettingsIcon, Bluetooth, BluetoothConnected, BluetoothOff,
  Moon, Sun, Zap, Brain, Power, TrendingUp, Grid, Calendar, Database, Code,
  Trash2, Sliders, Download, Upload, Eye, ChevronDown, ChevronUp, FileJson,
  FileText, X, PieChart, Layers, Clock, Binary, History, Calculator, ToggleLeft, ToggleRight,
  Maximize, Minimize, Target, Globe, CheckCircle, AlertCircle, Wind, Tag, Pause, Play
} from "lucide-react";

// --- Types ---

type Theme = 'light' | 'dark';
type ConnectionStatus = 'disconnected' | 'scanning' | 'connected';
type ChartView = 'map' | 'line';
type TimeScale = 'hour' | 'day' | 'week' | 'month';
type Language = 'en' | 'zh';

interface EmotionData {
  valence: number; // 1-9
  arousal: number; // 1-9
  timestamp: number;
  tag?: string;
}

interface ToastMsg {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

// --- Translations ---

const translations = {
  en: {
    monitor: "Monitor",
    history: "History",
    settings: "Settings",
    liveFeed: "Live EEG Feed",
    linked: "Linked",
    scanning: "Scanning...",
    offline: "Offline",
    currentState: "Current State",
    excited: "Excited",
    stressed: "Stressed",
    fatigued: "Fatigued",
    relaxed: "Relaxed",
    waitingData: "Waiting for data...",
    trailLength: "Trail / Window Length",
    valence: "Valence",
    arousal: "Arousal",
    analytics: "Analytics",
    samples: "Samples",
    dominant: "Dominant",
    avgLevels: "Average Levels",
    rangeAnalysis: "Range Analysis",
    rangeValence: "Valence Range",
    rangeArousal: "Arousal Range",
    emoDist: "Emotional Distribution",
    activityHeatmap: "Activity Heatmap",
    noData: "No data recorded for this period.",
    goToSettings: "Go to Settings to generate Mock Data",
    config: "Configuration",
    darkMode: "Dark Mode",
    toggleTheme: "Toggle app theme",
    language: "Language",
    toggleLang: "Switch Language (中/En)",
    dataMgmt: "Data Management",
    viewData: "View Data",
    exportCSV: "Export CSV",
    import: "Import",
    clearAll: "Clear All",
    devTools: "Developer Tools",
    mockEndpoint: "Use Mock Endpoint",
    updateSpeed: "Update Speed",
    volatility: "Volatility",
    genMock: "Generate Mock History",
    rawData: "Raw Data",
    readable: "Readable",
    activated: "ACTIVATED",
    deactivated: "DEACTIVATED",
    pleasant: "PLEASANT",
    unpleasant: "UNPLEASANT",
    tired: "TIRED",
    pts: "pts",
    deleteConfirm: "Delete All Data?",
    importSuccess: "Import successful",
    importError: "Parse Error",
    noValidData: "No valid data found",
    waiting: "Waiting...",
    mockGenSettings: "Mock Generation Settings",
    recordCount: "Record Count",
    start: "Start Time",
    end: "End Time",
    bluetoothError: "Bluetooth connection failed or cancelled.",
    webBtError: "Web Bluetooth is not supported in this browser.",
    dataCleared: "All data cleared successfully.",
    breathingGuide: "Breathing Guide",
    inhale: "Inhale",
    hold: "Hold",
    exhale: "Exhale",
    tagging: "Context Tagging",
    selectTag: "Select Activity Context",
    tags: {
      focus: "Focus",
      rest: "Rest",
      meeting: "Meeting",
      social: "Social",
      gaming: "Gaming",
      exercise: "Exercise"
    },
    currentTag: "Current Tag"
  },
  zh: {
    monitor: "监控",
    history: "历史",
    settings: "设置",
    liveFeed: "实时脑电反馈",
    linked: "已连接",
    scanning: "扫描中...",
    offline: "离线",
    currentState: "当前状态",
    excited: "兴奋",
    stressed: "压力",
    fatigued: "疲劳",
    relaxed: "放松",
    waitingData: "等待数据...",
    trailLength: "轨迹 / 窗口长度",
    valence: "愉悦度",
    arousal: "唤醒度",
    analytics: "数据分析",
    samples: "采样数",
    dominant: "主要状态",
    avgLevels: "平均水平",
    rangeAnalysis: "范围分析",
    rangeValence: "愉悦度范围",
    rangeArousal: "唤醒度范围",
    emoDist: "情绪分布",
    activityHeatmap: "活跃热力图",
    noData: "该时段无记录数据",
    goToSettings: "前往设置生成模拟数据",
    config: "配置",
    darkMode: "深色模式",
    toggleTheme: "切换应用主题",
    language: "语言",
    toggleLang: "切换语言 (中/En)",
    dataMgmt: "数据管理",
    viewData: "查看数据",
    exportCSV: "导出 CSV",
    import: "导入数据",
    clearAll: "清除所有",
    devTools: "开发者工具",
    mockEndpoint: "使用模拟端点",
    updateSpeed: "更新速度",
    volatility: "波动率",
    genMock: "生成模拟历史",
    rawData: "原始数据",
    readable: "可读格式",
    activated: "激活",
    deactivated: "未激活",
    pleasant: "愉悦",
    unpleasant: "不悦",
    tired: "疲倦",
    pts: "点",
    deleteConfirm: "确认删除所有数据吗？",
    importSuccess: "导入成功",
    importError: "解析错误",
    noValidData: "未找到有效数据",
    waiting: "等待中...",
    mockGenSettings: "模拟生成设置",
    recordCount: "记录数量",
    start: "开始时间",
    end: "结束时间",
    bluetoothError: "蓝牙连接失败或已取消。",
    webBtError: "当前浏览器不支持 Web Bluetooth。",
    dataCleared: "所有数据已清除。",
    breathingGuide: "呼吸向导",
    inhale: "吸气",
    hold: "保持",
    exhale: "呼气",
    tagging: "场景标记",
    selectTag: "选择活动场景",
    tags: {
      focus: "专注",
      rest: "休息",
      meeting: "会议",
      social: "社交",
      gaming: "游戏",
      exercise: "运动"
    },
    currentTag: "当前标签"
  }
};

// --- Contexts ---

const LanguageContext = createContext<{ lang: Language, t: typeof translations['en'] }>({ lang: 'en', t: translations['en'] });
const ToastContext = createContext<(type: 'success'|'error'|'info', text: string) => void>(() => {});

// --- Hooks ---

function usePersistentState<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(error);
    }
  }, [key, state]);

  return [state, setState];
}

// --- Neumorphic Design System Components ---

const NeuCard = ({ children, className = "", pressed = false }: { children?: React.ReactNode, className?: string, pressed?: boolean }) => (
  <div className={`
    bg-[#EFEEEE] dark:bg-[#2d3748] rounded-2xl transition-all duration-300 ease-out
    ${pressed ? 'shadow-[inset_5px_5px_10px_#c5c6c9,inset_-5px_-5px_10px_#ffffff] dark:shadow-[inset_5px_5px_10px_#1a202c,inset_-5px_-5px_10px_#404e66]' 
            : 'shadow-[8px_8px_16px_#c5c6c9,-8px_-8px_16px_#ffffff] dark:shadow-[8px_8px_16px_#1a202c,-8px_-8px_16px_#404e66]'}
    ${className}
  `}>
    {children}
  </div>
);

const NeuConcaveContainer = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => (
  <div className={`
    bg-[#EFEEEE] dark:bg-[#2d3748] rounded-2xl
    shadow-[inset_5px_5px_10px_#c5c6c9,inset_-5px_-5px_10px_#ffffff] dark:shadow-[inset_5px_5px_10px_#1a202c,inset_-5px_-5px_10px_#404e66]
    ${className}
  `}>
    {children}
  </div>
);

const NeuButton = ({ onClick, children, active = false, className = "", disabled = false }: any) => (
  <button 
    onClick={onClick} 
    disabled={disabled}
    className={`
      flex items-center justify-center rounded-xl transition-all duration-200 active:scale-95
      bg-[#EFEEEE] dark:bg-[#2d3748]
      ${active 
        ? 'shadow-[inset_4px_4px_8px_#c5c6c9,inset_-4px_-4px_8px_#ffffff] dark:shadow-[inset_4px_4px_8px_#1a202c,inset_-4px_-4px_8px_#404e66] text-indigo-500' 
        : 'shadow-[5px_5px_10px_#c5c6c9,-5px_-5px_10px_#ffffff] dark:shadow-[5px_5px_10px_#1a202c,-5px_-5px_10px_#404e66] hover:-translate-y-0.5'}
      ${disabled ? 'opacity-50 cursor-not-allowed hover:translate-y-0 shadow-none' : ''}
      ${className}
    `}
  >
    {children}
  </button>
);

const NeuToggle = ({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) => (
  <button onClick={() => onChange(!checked)} className="relative w-12 h-6 rounded-full bg-gray-200 dark:bg-slate-700 shadow-inner transition-all duration-300">
    <div className={`absolute top-1 left-1 w-4 h-4 rounded-full shadow-md transition-all duration-300 transform ${checked ? 'translate-x-6 bg-indigo-500' : 'bg-gray-400'}`} />
  </button>
);

const NeuInput = ({ type, value, onChange, className = "", ...props }: any) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    className={`w-full bg-[#EFEEEE] dark:bg-[#2d3748] rounded-xl px-3 py-2 outline-none transition-all text-sm text-slate-600 dark:text-slate-200
    shadow-[inset_2px_2px_5px_#c5c6c9,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_2px_2px_5px_#1a202c,inset_-2px_-2px_5px_#404e66]
    focus:shadow-[inset_3px_3px_6px_#c5c6c9,inset_-3px_-3px_6px_#ffffff] dark:focus:shadow-[inset_3px_3px_6px_#1a202c,inset_-3px_-3px_6px_#404e66]
    ${className}`}
    {...props}
  />
);

const ToastContainer = ({ toasts, removeToast }: { toasts: ToastMsg[], removeToast: (id: number) => void }) => (
  <div className="fixed top-4 left-0 right-0 z-50 flex flex-col items-center gap-3 pointer-events-none">
    {toasts.map(toast => (
      <div key={toast.id} className="pointer-events-auto animate-in slide-in-from-top-5 fade-in duration-300">
        <NeuCard className="px-4 py-3 flex items-center gap-3 !rounded-full">
           {toast.type === 'success' && <CheckCircle size={18} className="text-green-500"/>}
           {toast.type === 'error' && <AlertCircle size={18} className="text-red-500"/>}
           {toast.type === 'info' && <AlertCircle size={18} className="text-blue-500"/>}
           <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{toast.text}</span>
           <button onClick={() => removeToast(toast.id)} className="ml-2 text-gray-400 hover:text-gray-600"><X size={14}/></button>
        </NeuCard>
      </div>
    ))}
  </div>
);

// --- Storage Service (CSV Based) ---

const STORAGE_KEY = 'neurosense_history_v1';

const StorageService = {
  save: (data: EmotionData) => {
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      // Format: valence,arousal,timestamp,tag
      const line = `${data.valence},${data.arousal},${data.timestamp},${data.tag || ''}`;
      let newContent = '';

      if (!existingRaw) newContent = line;
      else if (existingRaw.startsWith('[')) {
        // Migration
        try {
          const oldData: EmotionData[] = JSON.parse(existingRaw);
          const csv = oldData.map(d => `${d.valence},${d.arousal},${d.timestamp},${d.tag || ''}`).join('\n');
          newContent = csv + '\n' + line;
        } catch { newContent = line; }
      } else {
        newContent = existingRaw + '\n' + line;
      }

      if (newContent.length > 200000) {
         const rows = newContent.split('\n');
         if (rows.length > 10000) newContent = rows.slice(rows.length - 10000).join('\n');
      }
      localStorage.setItem(STORAGE_KEY, newContent);
    } catch (e) { console.error("Storage save failed", e); }
  },

  getAll: (): EmotionData[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      if (raw.trim().startsWith('[')) return JSON.parse(raw);

      const lines = raw.split('\n');
      const data: EmotionData[] = [];
      for (const line of lines) {
        if (!line.trim()) continue;
        const parts = line.split(',');
        // Support both 3-col and 4-col CSVs
        if (parts.length >= 3) {
          const v = parseInt(parts[0]), a = parseInt(parts[1]), t = parseInt(parts[2]);
          const tag = parts[3] || undefined;
          if (!isNaN(v)) data.push({ valence: v, arousal: a, timestamp: t, tag });
        }
      }
      return data;
    } catch (e) { return []; }
  },

  clear: () => localStorage.removeItem(STORAGE_KEY),

  exportData: (): string => localStorage.getItem(STORAGE_KEY) || '',

  importData: (content: string): { success: boolean; message: string; count?: number } => {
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

      const current = StorageService.getAll();
      const combined = [...current, ...validItems].sort((a,b) => a.timestamp - b.timestamp).slice(-10000);
      const csv = combined.map(d => `${d.valence},${d.arousal},${d.timestamp},${d.tag||''}`).join('\n');
      localStorage.setItem(STORAGE_KEY, csv);
      return { success: true, message: 'Import successful', count: validItems.length };
    } catch (e) { return { success: false, message: 'Parse Error.' }; }
  },

  seedMockData: (count: number, start: number, end: number) => {
    const data: EmotionData[] = [];
    const interval = (end - start) / Math.max(1, count);
    let [cV, cA] = [5, 5];
    
    for (let i = 0; i < count; i++) {
      const timestamp = Math.floor(start + (i * interval));
      // Random walk
      cV = Math.max(1, Math.min(9, cV + (Math.random() > 0.5 ? 1 : -1)));
      cA = Math.max(1, Math.min(9, cA + (Math.random() > 0.5 ? 1 : -1)));
      data.push({ valence: cV, arousal: cA, timestamp });
    }
    const csv = data.map(d => `${d.valence},${d.arousal},${d.timestamp},`).join('\n');
    localStorage.setItem(STORAGE_KEY, csv);
  }
};

// --- Mock Bluetooth Service ---

class MockEEGDevice {
  private intervalId: number | null = null;
  private isConnected = false;
  private onDataCallback: ((data: EmotionData) => void) | null = null;
  private config = { freq: 1500, jitter: 1 };
  private state = { v: 5, a: 5 };

  connect(onData: (data: EmotionData) => void): Promise<void> {
    this.onDataCallback = onData;
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnected = true;
        this.startStreaming();
        resolve();
      }, 800);
    });
  }

  disconnect() {
    this.isConnected = false;
    this.stopStreaming();
  }

  updateSettings(freq: number, jitter: number) {
    this.config = { freq, jitter };
    if (this.isConnected) { this.stopStreaming(); this.startStreaming(); }
  }

  private stopStreaming() {
    if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
  }

  private startStreaming() {
    if (!this.onDataCallback) return;
    this.intervalId = window.setInterval(() => {
      const { jitter } = this.config;
      const deltaV = Math.floor(Math.random() * (jitter * 2 + 1)) - jitter;
      const deltaA = Math.floor(Math.random() * (jitter * 2 + 1)) - jitter;
      this.state.v = Math.max(1, Math.min(9, this.state.v + deltaV));
      this.state.a = Math.max(1, Math.min(9, this.state.a + deltaA));
      this.onDataCallback!({ valence: this.state.v, arousal: this.state.a, timestamp: Date.now() });
    }, this.config.freq);
  }
}

const mockDevice = new MockEEGDevice();

// --- Feature Components ---

const BreathingGuide = ({ onClose }: { onClose: () => void }) => {
  const { t } = useContext(LanguageContext);
  const [phase, setPhase] = useState<'inhale'|'hold1'|'exhale'|'hold2'>('inhale');
  const [text, setText] = useState(t.inhale);
  
  useEffect(() => {
    const loop = () => {
      setPhase('inhale'); setText(t.inhale);
      setTimeout(() => {
        setPhase('hold1'); setText(t.hold);
        setTimeout(() => {
          setPhase('exhale'); setText(t.exhale);
          setTimeout(() => {
            setPhase('hold2'); setText(t.hold);
          }, 4000);
        }, 4000);
      }, 4000);
    };
    loop();
    const interval = setInterval(loop, 16000);
    return () => clearInterval(interval);
  }, [t]);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-300">
       <div className="relative">
          <NeuCard className="w-80 h-80 flex flex-col items-center justify-center rounded-full relative">
             <div className={`absolute inset-0 rounded-full border-4 border-indigo-500/20 transition-all duration-[4000ms] ease-in-out
                ${phase === 'inhale' ? 'scale-100 opacity-100' : phase === 'exhale' ? 'scale-50 opacity-50' : 'scale-100 opacity-80'}`} />
             
             <div className={`w-40 h-40 rounded-full bg-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.6)] flex items-center justify-center transition-all duration-[4000ms] ease-in-out
                ${phase === 'inhale' ? 'scale-125' : phase === 'exhale' ? 'scale-75' : 'scale-110'}`}>
                <span className="text-white font-bold text-xl tracking-widest uppercase">{text}</span>
             </div>
          </NeuCard>
          <button onClick={onClose} className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-white/80 hover:text-white">
            <X size={32}/>
          </button>
       </div>
    </div>
  );
};

const TaggingModal = ({ onClose, onSelect, current }: { onClose: () => void, onSelect: (tag: string) => void, current: string|null }) => {
  const { t } = useContext(LanguageContext);
  const tags = ['focus', 'rest', 'meeting', 'social', 'gaming', 'exercise'] as const;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#EFEEEE] dark:bg-[#2d3748] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
         <div className="flex justify-between items-center mb-4">
           <h3 className="font-bold text-slate-700 dark:text-white">{t.selectTag}</h3>
           <button onClick={onClose}><X size={20} className="text-gray-400"/></button>
         </div>
         <div className="grid grid-cols-2 gap-3">
           {tags.map(tag => (
             <NeuButton key={tag} active={current === tag} onClick={() => { onSelect(tag); onClose(); }} className="py-3 text-sm font-bold capitalize">
               {t.tags[tag]}
             </NeuButton>
           ))}
           <NeuButton active={current === null} onClick={() => { onSelect(''); onClose(); }} className="col-span-2 py-3 text-sm font-bold text-gray-400">
             {t.clearAll}
           </NeuButton>
         </div>
      </div>
    </div>
  );
};

// --- Charts & Visuals ---

const EmotionMap = ({ current, history, limit }: { current: EmotionData | null, history: EmotionData[], limit: number }) => {
  const { t } = useContext(LanguageContext);
  const size = 280, padding = 35, innerSize = size - padding * 2;
  const scale = (val: number) => ((val - 1) / 8) * innerSize;
  const getX = (val: number) => padding + scale(val);
  const getY = (val: number) => size - (padding + scale(val)); 

  const points = [...history.slice(-limit)];
  if (current) points.push(current);

  return (
    <div className="relative flex items-center justify-center p-2">
      <style>{`
        @keyframes popIn { 0% { transform: scale(0.5); opacity: 0; } 50% { transform: scale(1.4); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        .animate-pop-in { transform-box: fill-box; transform-origin: center; animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both; }
        @keyframes rippleFade { 0% { transform: scale(1); opacity: 0.5; stroke-width: 2px; } 100% { transform: scale(2.5); opacity: 0; stroke-width: 0px; } }
        .animate-ripple { transform-box: fill-box; transform-origin: center; animation: rippleFade 0.8s ease-out forwards; }
      `}</style>
      
      <NeuConcaveContainer className="w-[280px] h-[280px] rounded-3xl absolute" />

      <svg width={size} height={size} className="relative z-10 overflow-visible">
        <line x1={padding} y1={size/2} x2={size-padding} y2={size/2} stroke="currentColor" className="text-gray-300 dark:text-slate-600" strokeWidth="1" />
        <line x1={size/2} y1={padding} x2={size/2} y2={size-padding} stroke="currentColor" className="text-gray-300 dark:text-slate-600" strokeWidth="1" />

        <text x={size/2} y={15} textAnchor="middle" className="text-[10px] fill-gray-400 font-bold tracking-widest">{t.activated}</text>
        <text x={size/2} y={size-5} textAnchor="middle" className="text-[10px] fill-gray-400 font-bold tracking-widest">{t.deactivated}</text>
        <text transform={`translate(12, ${size/2}) rotate(-90)`} textAnchor="middle" className="text-[10px] fill-gray-400 font-bold tracking-widest">{t.unpleasant}</text>
        <text transform={`translate(${size-12}, ${size/2}) rotate(90)`} textAnchor="middle" className="text-[10px] fill-gray-400 font-bold tracking-widest">{t.pleasant}</text>

        <text x={padding+10} y={padding+20} className="text-[10px] font-bold fill-red-400/60">{t.stressed}</text>
        <text x={size-padding-10} y={padding+20} textAnchor="end" className="text-[10px] font-bold fill-yellow-500/60">{t.excited}</text>
        <text x={padding+10} y={size-padding-15} className="text-[10px] font-bold fill-blue-400/60">{t.tired}</text>
        <text x={size-padding-10} y={size-padding-15} textAnchor="end" className="text-[10px] font-bold fill-green-500/60">{t.relaxed}</text>

        {points.map((p, i) => {
          if (i === points.length - 1) return null;
          const np = points[i+1];
          const opacity = Math.max(0.1, Math.pow((i+1)/points.length, 2));
          return (
            <line 
              key={`tr-${p.timestamp}-${i}`} 
              x1={getX(p.valence)} y1={getY(p.arousal)} 
              x2={getX(np.valence)} y2={getY(np.arousal)}
              stroke="currentColor"
              className="text-indigo-500 dark:text-indigo-400"
              strokeWidth={3} 
              strokeLinecap="round" 
              style={{ opacity }} 
            />
          );
        })}
        
        {current && (
          <g key={current.timestamp}>
            <circle cx={getX(current.valence)} cy={getY(current.arousal)} r={12} className="stroke-indigo-500 animate-ripple" fill="none" />
            <circle cx={getX(current.valence)} cy={getY(current.arousal)} r={8} className="fill-indigo-500 animate-pop-in drop-shadow-lg" />
          </g>
        )}
      </svg>
    </div>
  );
};

const EmotionLineChart = ({ history, limit }: { history: EmotionData[], limit: number }) => {
  const { t } = useContext(LanguageContext);
  const visible = history.slice(-limit);
  const height = 250, width = 300, padding = 20;
  
  const scaleY = (v: number) => (height - padding) - ((v - 1) / 8) * (height - padding * 2);
  const scaleX = (i: number) => padding + (i * ((width - padding * 2) / (Math.max(visible.length - 1, 1))));
  const path = (k: 'valence'|'arousal') => visible.map((d,i) => `${i===0?'M':'L'} ${scaleX(i)} ${scaleY(d[k])}`).join(' ');

  return (
    <NeuConcaveContainer className="p-4 mt-2">
       {visible.length < 2 ? (
         <div className="h-[218px] w-[268px] flex items-center justify-center text-gray-400 text-xs">{t.waitingData}</div>
       ) : (
         <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
           {[1,5,9].map(v => <line key={v} x1={padding} y1={scaleY(v)} x2={width-padding} y2={scaleY(v)} stroke="currentColor" className="text-gray-300 dark:text-slate-700" strokeDasharray="4 4" />)}
           <path d={path('valence')} fill="none" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" className="drop-shadow-md transition-all duration-300 ease-linear" />
           <path d={path('arousal')} fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" className="drop-shadow-md transition-all duration-300 ease-linear" />
         </svg>
       )}
    </NeuConcaveContainer>
  );
};

const DensityHeatmap = ({ data, scale }: { data: EmotionData[], scale: TimeScale }) => {
  const { t } = useContext(LanguageContext);
  const grid = useMemo(() => {
    const map = new Map<number, number>();
    let max = 1;
    data.forEach(d => {
      const dt = new Date(d.timestamp);
      const k = scale === 'hour' ? dt.getMinutes() : scale === 'day' ? dt.getHours() : scale === 'week' ? dt.getDay() : dt.getDate();
      map.set(k, (map.get(k)||0)+1);
      max = Math.max(max, map.get(k)!);
    });
    return { map, max };
  }, [data, scale]);

  const len = scale === 'hour' ? 60 : scale === 'day' ? 24 : scale === 'week' ? 7 : 31;
  const cols = scale === 'hour' ? 10 : scale === 'day' ? 6 : 7;

  return (
    <NeuCard className="p-4">
      <div className="flex justify-between mb-3">
        <span className="text-xs font-bold text-gray-400 uppercase">{t.activityHeatmap}</span>
        <Layers size={14} className="text-gray-400"/>
      </div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({length: len}, (_, i) => i + (scale === 'month' ? 1 : 0)).map(k => {
          const val = grid.map.get(k) || 0;
          const intensity = val / grid.max;
          return (
            <div key={k} className={`aspect-square rounded-md transition-all duration-500 
              ${val === 0 ? 'bg-transparent shadow-[inset_2px_2px_4px_#c5c6c9,inset_-2px_-2px_4px_#ffffff] dark:shadow-[inset_2px_2px_4px_#1a202c,inset_-2px_-2px_4px_#404e66]' 
              : `shadow-[2px_2px_5px_#c5c6c9,-2px_-2px_5px_#ffffff] dark:shadow-[2px_2px_5px_#1a202c,-2px_-2px_5px_#404e66]
                 ${intensity < 0.3 ? 'bg-indigo-300/30' : intensity < 0.6 ? 'bg-indigo-500/60' : 'bg-indigo-600'}`}`}
              title={`${k}: ${val}`}
            />
          );
        })}
      </div>
    </NeuCard>
  );
};

// --- Sub-Views ---

const MonitorView = ({ status, currentData, history, limit, setLimit, handleConnect, disconnect, view, setView, onOpenBreathing, onTag, currentTag }: any) => {
  const { t } = useContext(LanguageContext);
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center pt-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-200 tracking-tight flex items-center gap-2">
            <Brain className="text-indigo-500" fill="currentColor" fillOpacity={0.2} /> NeuroSense
          </h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t.liveFeed}</p>
        </div>
        
        <NeuButton 
          onClick={status === 'connected' ? disconnect : handleConnect} 
          className={`px-4 py-2 rounded-full gap-2 text-xs font-bold uppercase tracking-wider
            ${status === 'connected' ? 'text-green-500' : status === 'scanning' ? 'text-yellow-500' : 'text-slate-400'}`}
        >
          {status === 'connected' ? <BluetoothConnected size={16}/> : status === 'scanning' ? <Bluetooth size={16} className="animate-spin"/> : <BluetoothOff size={16}/>}
          {status === 'connected' ? t.linked : status === 'scanning' ? t.scanning : t.offline}
        </NeuButton>
      </div>

      <NeuCard className="relative p-4 flex flex-col items-center min-h-[360px]">
        <div className="w-full flex justify-between items-start mb-2 relative z-20">
           <div className="flex gap-2">
             <NeuButton onClick={onOpenBreathing} className="p-2 rounded-lg"><Wind size={16} className="text-indigo-500"/></NeuButton>
             <NeuButton onClick={onTag} active={!!currentTag} className="p-2 rounded-lg gap-2">
               <Tag size={16} className={currentTag ? "text-white" : "text-indigo-500"}/>
               {currentTag && <span className="text-[10px] font-bold text-indigo-500">{t.tags[currentTag] || currentTag}</span>}
             </NeuButton>
           </div>
           
           <div className="flex bg-[#EFEEEE] dark:bg-[#2d3748] rounded-lg p-1 shadow-[inset_3px_3px_6px_rgba(0,0,0,0.2),inset_-3px_-3px_6px_rgba(255,255,255,0.1)]">
             <button onClick={() => setView('map')} className={`p-2 rounded-md transition-all ${view === 'map' ? 'bg-indigo-500 text-white shadow-md' : 'text-gray-400'}`}><Grid size={14}/></button>
             <button onClick={() => setView('line')} className={`p-2 rounded-md transition-all ${view === 'line' ? 'bg-indigo-500 text-white shadow-md' : 'text-gray-400'}`}><TrendingUp size={14}/></button>
           </div>
        </div>

        <div className="w-full text-center mb-2 mt-[-10px]">
          <span className="text-xs font-bold text-gray-400 uppercase">{t.currentState}</span>
          <h2 className="text-2xl font-bold text-indigo-500">
            {currentData ? (
              (currentData.valence>=5 && currentData.arousal>=5) ? t.excited :
              (currentData.valence<5 && currentData.arousal>=5) ? t.stressed :
              (currentData.valence<5 && currentData.arousal<5) ? t.fatigued : t.relaxed
            ) : "--"}
          </h2>
        </div>

        {view === 'map' ? <EmotionMap current={currentData} history={history} limit={limit} /> : <EmotionLineChart history={history} limit={limit} />}
        
        <div className="w-full mt-6 px-2">
           <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase mb-2">
              <span>{t.trailLength}</span>
              <span>{limit} {t.pts}</span>
           </div>
           <input type="range" min="1" max="30" value={limit} onChange={e=>setLimit(+e.target.value)} 
             className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-200 dark:bg-slate-700 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2)] accent-indigo-500" />
        </div>
      </NeuCard>

      <div className="grid grid-cols-2 gap-4">
        <NeuCard className="p-4 flex flex-col items-center justify-center">
           <span className="text-xs font-bold text-gray-400 uppercase mb-2">{t.valence}</span>
           <span className="text-4xl font-bold text-purple-500">{currentData?.valence ?? '-'}</span>
           <div className="w-full h-1.5 mt-3 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden shadow-inner">
              <div className="h-full bg-purple-500 transition-all duration-500" style={{width: `${((currentData?.valence||0)/9)*100}%`}} />
           </div>
        </NeuCard>
        <NeuCard className="p-4 flex flex-col items-center justify-center">
           <span className="text-xs font-bold text-gray-400 uppercase mb-2">{t.arousal}</span>
           <span className="text-4xl font-bold text-pink-500">{currentData?.arousal ?? '-'}</span>
           <div className="w-full h-1.5 mt-3 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden shadow-inner">
              <div className="h-full bg-pink-500 transition-all duration-500" style={{width: `${((currentData?.arousal||0)/9)*100}%`}} />
           </div>
        </NeuCard>
      </div>
    </div>
  );
}

const HistoryView = ({ allData, setTab }: any) => {
  const { t, lang } = useContext(LanguageContext);
  const [timeScale, setTimeScale] = useState<TimeScale>('day');

  // Optimizing heavy calculations
  const { filtered, stats } = useMemo(() => {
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

    return { 
      filtered: filteredData, 
      stats: { count, avgV, avgA, minV, maxV, minA, maxA, states, dominantLabel } 
    };
  }, [allData, timeScale, t]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pt-4">
      <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-200 mb-4 px-2">{t.analytics}</h2>
      
      <NeuCard className="p-1 flex">
        {(['hour','day','week','month'] as TimeScale[]).map(s => (
          <button key={s} onClick={()=>setTimeScale(s)} 
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase transition-all ${timeScale===s ? 'bg-indigo-500 text-white shadow-md' : 'text-gray-400'}`}>
            {s === 'hour' ? (lang === 'zh' ? '小时' : 'Hour') : 
             s === 'day' ? (lang === 'zh' ? '天' : 'Day') : 
             s === 'week' ? (lang === 'zh' ? '周' : 'Week') : 
             (lang === 'zh' ? '月' : 'Month')}
          </button>
        ))}
      </NeuCard>

      {filtered.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4">
             <NeuCard className="p-4 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-1 text-gray-400"><Database size={14}/><span className="text-[10px] font-bold uppercase">{t.samples}</span></div>
                <span className="text-2xl font-bold text-slate-700 dark:text-white">{stats.count}</span>
             </NeuCard>
             <NeuCard className="p-4 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-1 text-gray-400"><PieChart size={14}/><span className="text-[10px] font-bold uppercase">{t.dominant}</span></div>
                <span className="text-xl font-bold text-indigo-500">{stats.dominantLabel}</span>
             </NeuCard>
          </div>

          <NeuCard className="p-4">
             <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 flex items-center gap-2"><Calculator size={14}/> {t.avgLevels}</h3>
             <div className="flex justify-around">
               <div className="text-center">
                  <div className="text-3xl font-bold text-purple-500 mb-1">{stats.avgV}</div>
                  <div className="text-[9px] font-bold uppercase text-gray-400">{t.valence}</div>
               </div>
               <div className="w-px bg-gray-300 dark:bg-slate-600"></div>
               <div className="text-center">
                  <div className="text-3xl font-bold text-pink-500 mb-1">{stats.avgA}</div>
                  <div className="text-[9px] font-bold uppercase text-gray-400">{t.arousal}</div>
               </div>
             </div>
          </NeuCard>

          <NeuCard className="p-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 flex items-center gap-2"><Maximize size={14}/> {t.rangeAnalysis}</h3>
              <div className="space-y-4">
                  <div>
                      <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                         <span>{t.rangeValence}</span>
                         <span>{stats.minV} - {stats.maxV}</span>
                      </div>
                      <div className="relative h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                           <div className="absolute h-full bg-purple-400 opacity-30 w-full"></div>
                           <div className="absolute h-full bg-purple-500 rounded-full" 
                                style={{ left: `${((stats.minV-1)/8)*100}%`, width: `${Math.max(5, ((stats.maxV-stats.minV)/8)*100)}%` }}></div>
                      </div>
                  </div>
                  <div>
                      <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                         <span>{t.rangeArousal}</span>
                         <span>{stats.minA} - {stats.maxA}</span>
                      </div>
                      <div className="relative h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                           <div className="absolute h-full bg-pink-400 opacity-30 w-full"></div>
                           <div className="absolute h-full bg-pink-500 rounded-full" 
                                style={{ left: `${((stats.minA-1)/8)*100}%`, width: `${Math.max(5, ((stats.maxA-stats.minA)/8)*100)}%` }}></div>
                      </div>
                  </div>
              </div>
          </NeuCard>

          <NeuCard className="p-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-4">{t.emoDist}</h3>
            <div className="h-4 w-full flex rounded-full overflow-hidden shadow-inner">
              <div style={{width: `${(stats.states.s/stats.count)*100}%`}} className="bg-red-400 transition-all duration-500" />
              <div style={{width: `${(stats.states.e/stats.count)*100}%`}} className="bg-yellow-400 transition-all duration-500" />
              <div style={{width: `${(stats.states.r/stats.count)*100}%`}} className="bg-green-400 transition-all duration-500" />
              <div style={{width: `${(stats.states.f/stats.count)*100}%`}} className="bg-blue-400 transition-all duration-500" />
            </div>
            <div className="flex justify-between mt-3 text-[9px] font-bold text-gray-500 uppercase">
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400"/> {t.stressed}</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-400"/> {t.excited}</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-400"/> {t.relaxed}</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400"/> {t.fatigued}</div>
            </div>
          </NeuCard>

          <DensityHeatmap data={filtered} scale={timeScale} />
        </>
      ) : (
        <div className="text-center py-12 opacity-50 flex flex-col items-center justify-center">
           <History size={48} className="mb-4"/>
           <p>{t.noData}</p>
           <NeuButton onClick={()=>setTab('settings')} className="mt-4 px-6 py-2 text-xs font-bold">
             {t.goToSettings}
           </NeuButton>
        </div>
      )}
    </div>
  );
};

const SettingsView = ({ 
  theme, setTheme, lang, setLang, isDevOpen, setIsDevOpen, useMock, setUseMock, devConfig, setDevConfig, mockSettings, setMockSettings, setModalContent, setModalOpen 
}: any) => {
  const { t } = useContext(LanguageContext);
  const showToast = useContext(ToastContext);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6 pt-4 animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-200 px-2">{t.config}</h2>

      <NeuCard className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-full bg-indigo-100 dark:bg-slate-700 text-indigo-500"><Moon size={20}/></div>
             <div>
               <h3 className="font-bold text-sm">{t.darkMode}</h3>
               <p className="text-[10px] text-gray-400">{t.toggleTheme}</p>
             </div>
          </div>
          <button onClick={()=>setTheme(theme==='dark'?'light':'dark')} className={`w-12 h-7 rounded-full p-1 transition-all ${theme==='dark'?'bg-indigo-500':'bg-gray-300'}`}>
             <div className={`bg-white w-5 h-5 rounded-full shadow-sm transition-all ${theme==='dark'?'translate-x-5':''}`}/>
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 dark:border-slate-700 pt-4">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-full bg-indigo-100 dark:bg-slate-700 text-indigo-500"><Globe size={20}/></div>
             <div>
               <h3 className="font-bold text-sm">{t.language}</h3>
               <p className="text-[10px] text-gray-400">{t.toggleLang}</p>
             </div>
          </div>
          <div className="flex items-center bg-gray-200 dark:bg-slate-700 rounded-lg p-1">
             <button onClick={()=>setLang('en')} className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang==='en' ? 'bg-white text-indigo-500 shadow-sm' : 'text-gray-400'}`}>En</button>
             <button onClick={()=>setLang('zh')} className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang==='zh' ? 'bg-white text-indigo-500 shadow-sm' : 'text-gray-400'}`}>中</button>
          </div>
        </div>
      </NeuCard>

      <div className="grid grid-cols-2 gap-4">
        <NeuButton onClick={() => { setModalContent(StorageService.exportData()); setModalOpen(true); }} className="p-4 flex-col gap-2">
           <Eye size={20} className="text-indigo-500"/> <span className="text-xs font-bold">{t.viewData}</span>
        </NeuButton>
        <NeuButton onClick={() => {
           const blob = new Blob([StorageService.exportData()], {type:'text/csv'});
           const url = URL.createObjectURL(blob);
           const a = document.createElement('a'); a.href=url; a.download='eeg_data.csv'; a.click();
        }} className="p-4 flex-col gap-2">
           <Download size={20} className="text-emerald-500"/> <span className="text-xs font-bold">{t.exportCSV}</span>
        </NeuButton>
        <NeuButton onClick={()=>fileRef.current?.click()} className="p-4 flex-col gap-2">
           <Upload size={20} className="text-blue-500"/> <span className="text-xs font-bold">{t.import}</span>
           <input type="file" ref={fileRef} className="hidden" onChange={e => {
              if(e.target.files?.[0]) {
                 const r = new FileReader();
                 r.onload = ev => {
                    if(ev.target?.result) {
                       const res = StorageService.importData(ev.target.result as string);
                       if(res.success) {
                          showToast('success', t.importSuccess);
                          setTimeout(() => window.location.reload(), 1500);
                       } else {
                          showToast('error', t.importError);
                       }
                    }
                 };
                 r.readAsText(e.target.files[0]);
              }
           }} />
        </NeuButton>
        <NeuButton onClick={()=>{if(confirm(t.deleteConfirm)) { StorageService.clear(); showToast('info', t.dataCleared); setTimeout(()=>window.location.reload(), 1000); }}} className="p-4 flex-col gap-2 text-red-500">
           <Trash2 size={20}/> <span className="text-xs font-bold">{t.clearAll}</span>
        </NeuButton>
      </div>

      <NeuCard className="p-5">
         <button onClick={()=>setIsDevOpen(!isDevOpen)} className="flex w-full justify-between items-center mb-2">
            <div className="flex items-center gap-2 font-bold text-sm text-gray-500"><Code size={16}/> {t.devTools}</div>
            {isDevOpen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
         </button>
         
         {isDevOpen && (
           <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-slate-700 mt-2">
              <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-800 p-3 rounded-xl">
                  <div className="text-xs font-bold uppercase text-gray-500">{t.mockEndpoint}</div>
                  <NeuToggle checked={useMock} onChange={setUseMock} />
              </div>

              <div>
                 <div className="flex justify-between text-[10px] font-bold uppercase text-gray-400 mb-1"><span>{t.updateSpeed}</span><span>{devConfig.freq}ms</span></div>
                 <input type="range" min="200" max="5000" step="100" value={devConfig.freq} onChange={e=> {
                    const v = +e.target.value; setDevConfig((p:any)=>({...p, freq:v})); mockDevice.updateSettings(v, devConfig.jitter);
                 }} className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none shadow-inner accent-indigo-500"/>
              </div>
              <div>
                 <div className="flex justify-between text-[10px] font-bold uppercase text-gray-400 mb-1"><span>{t.volatility}</span><span>{devConfig.jitter}</span></div>
                 <input type="range" min="0" max="5" step="1" value={devConfig.jitter} onChange={e=> {
                    const v = +e.target.value; setDevConfig((p:any)=>({...p, jitter:v})); mockDevice.updateSettings(devConfig.freq, v);
                 }} className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none shadow-inner accent-indigo-500"/>
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-200 dark:border-slate-700">
                 <div className="text-xs font-bold uppercase text-gray-500">{t.mockGenSettings}</div>
                 
                 <div>
                   <label className="text-[10px] font-bold uppercase text-gray-400">{t.recordCount}</label>
                   <NeuInput type="number" value={mockSettings.count} onChange={(e:any) => setMockSettings({...mockSettings, count: +e.target.value})} />
                 </div>

                 <div className="grid grid-cols-2 gap-2">
                   <div>
                     <label className="text-[10px] font-bold uppercase text-gray-400">{t.start}</label>
                     <NeuInput type="datetime-local" value={mockSettings.start} onChange={(e:any) => setMockSettings({...mockSettings, start: e.target.value})} className="text-[10px]" />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold uppercase text-gray-400">{t.end}</label>
                     <NeuInput type="datetime-local" value={mockSettings.end} onChange={(e:any) => setMockSettings({...mockSettings, end: e.target.value})} className="text-[10px]" />
                   </div>
                 </div>

                 <NeuButton onClick={()=>{ 
                     StorageService.seedMockData(mockSettings.count, new Date(mockSettings.start).getTime(), new Date(mockSettings.end).getTime()); 
                     window.location.reload(); 
                   }} className="w-full py-3 gap-2 text-xs font-bold mt-2">
                   <Database size={14}/> {t.genMock}
                 </NeuButton>
              </div>
           </div>
         )}
      </NeuCard>
      
      <div className="text-center text-[10px] text-gray-400 pb-4">NeuroSense v2.4.0</div>
    </div>
  );
};

// --- Main App ---

const App = () => {
  const getSystemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  
  // Persistent State
  const [theme, setTheme] = usePersistentState<Theme>('ns_theme', getSystemTheme());
  const [lang, setLang] = usePersistentState<Language>('ns_lang', 'en');
  const [limit, setLimit] = usePersistentState<number>('ns_limit', 20);

  const [tab, setTab] = useState<'monitor'|'history'|'settings'>('monitor');
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [currentData, setCurrentData] = useState<EmotionData|null>(null);
  const [history, setHistory] = useState<EmotionData[]>([]);
  const [view, setView] = useState<ChartView>('map');
  const [allData, setAllData] = useState<EmotionData[]>([]);
  
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const addToast = useCallback((type: 'success'|'error'|'info', text: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, text }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);
  const removeToast = (id: number) => setToasts(prev => prev.filter(t => t.id !== id));

  const [devConfig, setDevConfig] = useState({ freq: 1500, jitter: 1 });
  const [useMock, setUseMock] = useState(true);
  const [isDevOpen, setIsDevOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [humanReadable, setHumanReadable] = useState(true);

  // Features State
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [taggingOpen, setTaggingOpen] = useState(false);
  const [currentTag, setCurrentTag] = useState<string|null>(null);

  const [mockSettings, setMockSettings] = useState({
    count: 1000,
    start: new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 16),
    end: new Date().toISOString().slice(0, 16)
  });

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => { if (tab === 'history') setAllData(StorageService.getAll()); }, [tab]);

  const handleConnect = async () => {
    if (!useMock) {
       if('bluetooth' in navigator) {
         try {
           await (navigator as any).bluetooth.requestDevice({ acceptAllDevices: true });
         } catch(e) { addToast('error', t.bluetoothError); }
       } else {
         addToast('error', t.webBtError);
       }
       return;
    }
    setStatus('scanning');
    await mockDevice.connect(d => {
      const packet = { ...d, tag: currentTag || undefined };
      setCurrentData(packet);
      setHistory(h => [...h, packet].slice(-50)); 
      StorageService.save(packet);
    });
    setStatus('connected');
  };

  const disconnect = () => { mockDevice.disconnect(); setStatus('disconnected'); setCurrentData(null); };

  return (
    <LanguageContext.Provider value={{ lang, t }}>
      <ToastContext.Provider value={addToast}>
        <div className="h-full flex flex-col max-w-md mx-auto overflow-hidden relative bg-[#EFEEEE] dark:bg-[#2d3748] transition-colors duration-300">
          <ToastContainer toasts={toasts} removeToast={removeToast} />
          
          <main className="flex-1 overflow-y-auto p-6 pb-28 custom-scrollbar">
             {tab === 'monitor' && (
               <MonitorView 
                 status={status} currentData={currentData} history={history} 
                 limit={limit} setLimit={setLimit} handleConnect={handleConnect} 
                 disconnect={disconnect} view={view} setView={setView} 
                 onOpenBreathing={() => setBreathingOpen(true)}
                 onTag={() => setTaggingOpen(true)}
                 currentTag={currentTag}
               />
             )}
             {tab === 'history' && <HistoryView allData={allData} setTab={setTab} />}
             {tab === 'settings' && (
               <SettingsView 
                 theme={theme} setTheme={setTheme} lang={lang} setLang={setLang}
                 isDevOpen={isDevOpen} setIsDevOpen={setIsDevOpen}
                 useMock={useMock} setUseMock={setUseMock}
                 devConfig={devConfig} setDevConfig={setDevConfig}
                 mockSettings={mockSettings} setMockSettings={setMockSettings}
                 setModalContent={setModalContent} setModalOpen={setModalOpen}
               />
             )}
          </main>

          {/* Modals */}
          {breathingOpen && <BreathingGuide onClose={() => setBreathingOpen(false)} />}
          {taggingOpen && <TaggingModal onClose={() => setTaggingOpen(false)} onSelect={setCurrentTag} current={currentTag} />}

          {modalOpen && (
             <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
               <div className="bg-[#EFEEEE] dark:bg-[#2d3748] w-full max-w-md rounded-3xl p-4 shadow-2xl h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-slate-700 dark:text-white">{t.rawData}</h3>
                     <div className="flex items-center gap-3">
                       <div className="flex items-center gap-2 bg-gray-200 dark:bg-slate-700 rounded-full px-3 py-1">
                         <span className="text-[10px] font-bold text-gray-500">{t.readable}</span>
                         <NeuToggle checked={humanReadable} onChange={setHumanReadable} />
                       </div>
                       <button onClick={()=>setModalOpen(false)} className="p-2 bg-gray-200 dark:bg-slate-700 rounded-full hover:bg-gray-300"><X size={16}/></button>
                     </div>
                  </div>
                  <div className="flex-1 relative w-full bg-gray-100 dark:bg-slate-800 rounded-xl shadow-inner overflow-hidden">
                     <textarea readOnly 
                       value={humanReadable 
                           ? modalContent.split('\n').map(l => {
                               const p = l.split(',');
                               if(p.length>=3) return `V:${p[0]} A:${p[1]} ${p[3]?`[${p[3]}]`:''} | ${new Date(parseInt(p[2])).toLocaleString()}`;
                               return l;
                             }).join('\n')
                           : modalContent} 
                       className="absolute inset-0 w-full h-full p-4 text-[10px] font-mono bg-transparent resize-none focus:outline-none text-slate-600 dark:text-slate-300"
                     />
                  </div>
               </div>
             </div>
          )}

          <nav className="fixed bottom-6 left-6 right-6 max-w-[calc(100%-3rem)] md:max-w-[400px] mx-auto h-16 rounded-2xl bg-[#EFEEEE]/80 dark:bg-[#2d3748]/90 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.1)] border border-white/20 dark:border-white/10 flex justify-around items-center z-40 pb-safe">
            {[
              {id:'monitor', icon:Activity, label:t.monitor},
              {id:'history', icon:Calendar, label:t.history},
              {id:'settings', icon:SettingsIcon, label:t.settings}
            ].map(item => (
              <button key={item.id} onClick={()=>setTab(item.id as any)} 
                className={`relative flex flex-col items-center justify-center w-14 h-full transition-all duration-300 group`}>
                 <div className={`p-2 rounded-xl transition-all duration-300 transform
                   ${tab===item.id 
                     ? 'bg-indigo-500 text-white shadow-lg scale-105 -translate-y-2' 
                     : 'text-gray-400 hover:text-gray-600'}`}>
                   <item.icon size={20} />
                 </div>
                 <span className={`absolute -bottom-1 text-[9px] font-bold text-indigo-500 transition-all duration-300 ${tab===item.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </ToastContext.Provider>
    </LanguageContext.Provider>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
