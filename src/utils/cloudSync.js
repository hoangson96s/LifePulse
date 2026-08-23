// High-Reliability Cloud Sync Service for LifePulse Multi-Device Sync

const CLOUD_API_BASE = 'https://api.restful-api.dev/objects';

export class CloudSyncService {
  constructor() {
    this.syncKey = null;
    this.isSyncing = false;
    this.lastSyncTime = null;
    this.listeners = [];
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  notify(status) {
    this.listeners.forEach((cb) => cb(status));
  }

  init() {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlSyncKey = urlParams.get('sync');

      if (urlSyncKey) {
        this.saveSyncKey(urlSyncKey);
        // Clean URL query params without reloading
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        const savedKey = localStorage.getItem('lifepulse_sync_key');
        if (savedKey) {
          this.syncKey = savedKey.trim();
        }
      }
    }
    return this.syncKey;
  }

  saveSyncKey(key) {
    if (!key) return;
    this.syncKey = key.trim();
    localStorage.setItem('lifepulse_sync_key', this.syncKey);
    this.notify({ status: 'connected', syncKey: this.syncKey });
  }

  disconnect() {
    this.syncKey = null;
    localStorage.removeItem('lifepulse_sync_key');
    this.notify({ status: 'disconnected', syncKey: null });
  }

  // Create a brand new cloud sync room
  async createCloudRoom(initialData) {
    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    try {
      // Stringify payload inside a single text field to guarantee 100% API schema compatibility
      const requestBody = {
        name: 'LifePulse_Sync_Room',
        data: {
          app: 'LifePulse',
          v: '1.0',
          t: new Date().toISOString(),
          content: JSON.stringify(initialData)
        }
      };

      const res = await fetch(CLOUD_API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!res.ok) {
        throw new Error(`Lỗi máy chủ (${res.status}). Vui lòng thử lại.`);
      }

      const resJson = await res.json();
      const newKey = resJson.id;

      if (!newKey) {
        throw new Error('Không nhận được mã định danh từ máy chủ đám mây.');
      }

      this.saveSyncKey(newKey);
      this.lastSyncTime = new Date();
      this.isSyncing = false;
      this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: newKey });
      return { success: true, syncKey: newKey };
    } catch (err) {
      console.error('CloudSync create error:', err);
      this.isSyncing = false;
      this.notify({ status: 'error', error: err.message });
      return { success: false, error: err.message || 'Lỗi kết nối máy chủ đám mây' };
    }
  }

  // Push local changes to cloud
  async pushData(data) {
    if (!this.syncKey) return { success: false, error: 'Chưa có mã đồng bộ' };

    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    try {
      const requestBody = {
        name: 'LifePulse_Sync_Room',
        data: {
          app: 'LifePulse',
          v: '1.0',
          t: new Date().toISOString(),
          content: JSON.stringify(data)
        }
      };

      const res = await fetch(`${CLOUD_API_BASE}/${encodeURIComponent(this.syncKey)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!res.ok) {
        throw new Error(`Lỗi cập nhật (${res.status})`);
      }

      this.lastSyncTime = new Date();
      this.isSyncing = false;
      this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
      return { success: true };
    } catch (err) {
      console.error('CloudSync push error:', err);
      this.isSyncing = false;
      this.notify({ status: 'error', error: err.message });
      return { success: false, error: err.message };
    }
  }

  // Pull latest data from cloud
  async pullData() {
    if (!this.syncKey) return { success: false, error: 'Chưa có mã đồng bộ' };

    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    try {
      const res = await fetch(`${CLOUD_API_BASE}/${encodeURIComponent(this.syncKey)}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error('Mã đồng bộ không tồn tại hoặc đã hết hạn.');
        }
        throw new Error(`Lỗi tải dữ liệu (${res.status})`);
      }

      const resJson = await res.json();
      let extractedData = null;

      if (resJson.data && resJson.data.content) {
        try {
          extractedData = JSON.parse(resJson.data.content);
        } catch {
          extractedData = resJson.data.content;
        }
      } else if (resJson.data) {
        extractedData = resJson.data;
      }

      if (!extractedData) {
        throw new Error('Không có nội dung dữ liệu trên đám mây.');
      }

      this.lastSyncTime = new Date();
      this.isSyncing = false;
      this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
      return { success: true, data: extractedData };
    } catch (err) {
      console.error('CloudSync pull error:', err);
      this.isSyncing = false;
      this.notify({ status: 'error', error: err.message });
      return { success: false, error: err.message || 'Không thể kết nối máy chủ đám mây' };
    }
  }
}

export const cloudSync = new CloudSyncService();
