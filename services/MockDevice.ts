import { EmotionData } from "./StorageService";

export class MockEEGDevice {
  private intervalId: NodeJS.Timeout | null = null;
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
    this.intervalId = setInterval(() => {
      const { jitter } = this.config;
      const deltaV = Math.floor(Math.random() * (jitter * 2 + 1)) - jitter;
      const deltaA = Math.floor(Math.random() * (jitter * 2 + 1)) - jitter;
      this.state.v = Math.max(1, Math.min(9, this.state.v + deltaV));
      this.state.a = Math.max(1, Math.min(9, this.state.a + deltaA));
      
      const data: EmotionData = { 
        valence: this.state.v, 
        arousal: this.state.a, 
        timestamp: Date.now() 
      };
      this.onDataCallback!(data);
    }, this.config.freq);
  }
}

export const mockDevice = new MockEEGDevice();
