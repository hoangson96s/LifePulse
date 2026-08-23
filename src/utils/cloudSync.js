// Universal Multi-Device Cloud Sync Client (Pure POST-based architecture to prevent 405 errors)

const CLOUD_DIRECT_URL = 'https://api.restful-api.dev/objects';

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

  // Create a new cloud sync room
  async createCloudRoom(initialData) {
    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    // 1. Try Netlify Serverless Function first
    try {
      const res = await fetch('/.netlify/functions/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          data: initialData
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.syncKey) {
          this.saveSyncKey(data.syncKey);
          this.lastSyncTime = new Date();
          this.isSyncing = false;
          this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: data.syncKey });
          return { success: true, syncKey: data.syncKey };
        }
      }
    } catch (e) {
      console.warn('Netlify function unavailable, trying direct cloud...', e);
    }

    // 2. Direct Cloud API Fallback
    try {
      const res2 = await fetch(CLOUD_DIRECT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: 'LifePulse_Room',
          data: {
            app: 'LifePulse',
            content: JSON.stringify(initialData)
          }
        })
      });

      if (res2.ok) {
        const data2 = await res2.json();
        if (data2.id) {
          this.saveSyncKey(data2.id);
          this.lastSyncTime = new Date();
          this.isSyncing = false;
          this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: data2.id });
          return { success: true, syncKey: data2.id };
        }
      }
      throw new Error(`Máy chủ báo mã ${res2.status}`);
    } catch (err) {
      console.error('Cloud create error:', err);
      this.isSyncing = false;
      this.notify({ status: 'error', error: err.message });
      return { success: false, error: err.message || 'Lỗi tạo phòng đám mây' };
    }
  }

  // Push local changes to cloud
  async pushData(data) {
    if (!this.syncKey) return { success: false, error: 'Chưa có mã đồng bộ' };

    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    // 1. Try Netlify Serverless Function
    try {
      const res = await fetch('/.netlify/functions/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'push',
          syncKey: this.syncKey,
          data
        })
      });

      if (res.ok) {
        this.lastSyncTime = new Date();
        this.isSyncing = false;
        this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
        return { success: true };
      }
    } catch (e) {
      // Fallback
    }

    // 2. Direct Cloud API Fallback
    try {
      const res2 = await fetch(`${CLOUD_DIRECT_URL}/${encodeURIComponent(this.syncKey)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: 'LifePulse_Room',
          data: {
            app: 'LifePulse',
            content: JSON.stringify(data)
          }
        })
      });

      if (res2.ok) {
        this.lastSyncTime = new Date();
        this.isSyncing = false;
        this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
        return { success: true };
      }
    } catch (err) {
      console.error('Cloud push error:', err);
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

    // 1. Try Netlify Serverless Function
    try {
      const res = await fetch('/.netlify/functions/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'pull',
          syncKey: this.syncKey
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          this.lastSyncTime = new Date();
          this.isSyncing = false;
          this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
          return { success: true, data: json.data };
        }
      }
    } catch (e) {
      // Fallback
    }

    // 2. Direct Cloud API Fallback
    try {
      const res2 = await fetch(`${CLOUD_DIRECT_URL}/${encodeURIComponent(this.syncKey)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (res2.ok) {
        const json2 = await res2.json();
        let extracted = null;
        if (json2.data && json2.data.content) {
          try {
            extracted = JSON.parse(json2.data.content);
          } catch {
            extracted = json2.data.content;
          }
        } else {
          extracted = json2.data;
        }

        if (extracted) {
          this.lastSyncTime = new Date();
          this.isSyncing = false;
          this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
          return { success: true, data: extracted };
        }
      }
    } catch (err) {
      console.error('Cloud pull error:', err);
    }

    this.isSyncing = false;
    this.notify({ status: 'error', error: 'Không thể tải dữ liệu đám mây' });
    return { success: false, error: 'Không tìm thấy dữ liệu hoặc mã đồng bộ không khớp' };
  }
}

export const cloudSync = new CloudSyncService();
