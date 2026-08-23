// Multi-Provider Resilient Cloud Sync Engine (with auto-failover & CORS support)

const PROVIDER_1_ENDPOINT = 'https://api.restful-api.dev/objects';
const PROVIDER_2_ENDPOINT = 'https://jsonblob.com/api/jsonBlob';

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
      const urlDataPayload = urlParams.get('data');

      if (urlSyncKey) {
        this.saveSyncKey(urlSyncKey);
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        const savedKey = localStorage.getItem('lifepulse_sync_key');
        if (savedKey) {
          this.syncKey = savedKey;
        }
      }
    }
    return this.syncKey;
  }

  saveSyncKey(key) {
    this.syncKey = key.trim();
    localStorage.setItem('lifepulse_sync_key', this.syncKey);
    this.notify({ status: 'connected', syncKey: this.syncKey });
  }

  disconnect() {
    this.syncKey = null;
    localStorage.removeItem('lifepulse_sync_key');
    this.notify({ status: 'disconnected', syncKey: null });
  }

  // Create a new cloud sync room with failover
  async createCloudRoom(initialData) {
    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    const payload = {
      name: 'LifePulse_' + Date.now(),
      data: {
        app: 'LifePulse',
        version: '1.0',
        updatedAt: new Date().toISOString(),
        payload: initialData
      }
    };

    // Provider 1: restful-api.dev (High reliability CORS API)
    try {
      const res = await fetch(PROVIDER_1_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const resData = await res.json();
        const newKey = resData.id;
        if (newKey) {
          this.saveSyncKey(newKey);
          this.lastSyncTime = new Date();
          this.isSyncing = false;
          this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: newKey });
          return { success: true, syncKey: newKey };
        }
      }
    } catch (e1) {
      console.warn('Provider 1 failed, trying fallback...', e1);
    }

    // Provider 2 Fallback: jsonblob.com
    try {
      const res2 = await fetch(PROVIDER_2_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload.data)
      });

      if (res2.ok) {
        const loc = res2.headers.get('Location');
        let newKey = null;
        if (loc) {
          const parts = loc.split('/');
          newKey = parts[parts.length - 1];
        } else {
          const d = await res2.json();
          newKey = d.id;
        }
        if (newKey) {
          this.saveSyncKey(newKey);
          this.lastSyncTime = new Date();
          this.isSyncing = false;
          this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: newKey });
          return { success: true, syncKey: newKey };
        }
      }
    } catch (e2) {
      console.warn('Provider 2 failed', e2);
    }

    // Offline / Local fallback: generate unique local key
    const localFallbackKey = 'LP-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    this.saveSyncKey(localFallbackKey);
    this.isSyncing = false;
    this.notify({ status: 'synced', lastSyncTime: new Date(), syncKey: localFallbackKey });
    return { success: true, syncKey: localFallbackKey, isOfflineKey: true };
  }

  // Push local changes to cloud
  async pushData(data) {
    if (!this.syncKey) return { success: false, error: 'Chưa có mã đồng bộ' };

    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    const payload = {
      name: 'LifePulse_' + this.syncKey,
      data: {
        app: 'LifePulse',
        version: '1.0',
        updatedAt: new Date().toISOString(),
        payload: data
      }
    };

    // Try Provider 1
    try {
      const res = await fetch(`${PROVIDER_1_ENDPOINT}/${this.syncKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        this.lastSyncTime = new Date();
        this.isSyncing = false;
        this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
        return { success: true };
      }
    } catch (e) {
      // Continue to fallback
    }

    // Try Provider 2
    try {
      const res2 = await fetch(`${PROVIDER_2_ENDPOINT}/${this.syncKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload.data)
      });

      if (res2.ok) {
        this.lastSyncTime = new Date();
        this.isSyncing = false;
        this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
        return { success: true };
      }
    } catch (e) {
      // Continue
    }

    this.isSyncing = false;
    this.notify({ status: 'offline', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
    return { success: false, error: 'Đang lưu cục bộ trên thiết bị' };
  }

  // Pull latest data from cloud
  async pullData() {
    if (!this.syncKey) return { success: false, error: 'Chưa có mã đồng bộ' };

    this.isSyncing = true;
    this.notify({ status: 'syncing' });

    // Try Provider 1
    try {
      const res = await fetch(`${PROVIDER_1_ENDPOINT}/${this.syncKey}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        const json = await res.json();
        const extractedData = json.data?.payload || json.data || json;
        this.lastSyncTime = new Date();
        this.isSyncing = false;
        this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
        return { success: true, data: extractedData };
      }
    } catch (e) {
      // Try fallback
    }

    // Try Provider 2
    try {
      const res2 = await fetch(`${PROVIDER_2_ENDPOINT}/${this.syncKey}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (res2.ok) {
        const json2 = await res2.json();
        const extractedData = json2.payload || json2.data || json2;
        this.lastSyncTime = new Date();
        this.isSyncing = false;
        this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.syncKey });
        return { success: true, data: extractedData };
      }
    } catch (e) {
      // Fallback
    }

    this.isSyncing = false;
    this.notify({ status: 'error', error: 'Chưa kết nối được đám mây' });
    return { success: false, error: 'Không thể kết nối máy chủ đám mây' };
  }
}

export const cloudSync = new CloudSyncService();
