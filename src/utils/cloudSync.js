// Cloud Sync Utility for Multi-Device Realtime Data Synchronization

const SYNC_API_ENDPOINT = 'https://jsonblob.com/api/jsonBlob';

export class CloudSyncService {
  constructor() {
    this.syncKey = null;
    this.blobId = null;
    this.isSyncing = false;
    this.lastSyncTime = null;
    this.listeners = [];
  }

  // Register listener for sync status changes
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  notify(status) {
    this.listeners.forEach((cb) => cb(status));
  }

  // Initialize from LocalStorage or URL params
  init() {
    // Check URL parameters for sync pairing (e.g. ?sync=BLOB_ID)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlSyncKey = urlParams.get('sync');
      if (urlSyncKey) {
        this.saveSyncKey(urlSyncKey);
        // Clean URL without refresh
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        const savedKey = localStorage.getItem('lifepulse_sync_key');
        if (savedKey) {
          this.syncKey = savedKey;
          this.blobId = savedKey;
        }
      }
    }
    return this.syncKey;
  }

  saveSyncKey(key) {
    this.syncKey = key;
    this.blobId = key;
    localStorage.setItem('lifepulse_sync_key', key);
    this.notify({ status: 'connected', syncKey: key });
  }

  disconnect() {
    this.syncKey = null;
    this.blobId = null;
    localStorage.removeItem('lifepulse_sync_key');
    this.notify({ status: 'disconnected', syncKey: null });
  }

  // Create a new cloud storage room
  async createCloudRoom(initialData) {
    try {
      this.isSyncing = true;
      this.notify({ status: 'syncing' });

      const payload = {
        app: 'LifePulse',
        version: '1.0',
        updatedAt: new Date().toISOString(),
        data: initialData
      };

      const res = await fetch(SYNC_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Không thể tạo phòng đồng bộ đám mây');

      // The location header or response contains the blob ID
      const location = res.headers.get('Location');
      let newBlobId = null;
      if (location) {
        const parts = location.split('/');
        newBlobId = parts[parts.length - 1];
      } else {
        // Fallback extract from json
        const data = await res.json();
        newBlobId = data.id || Date.now().toString();
      }

      this.saveSyncKey(newBlobId);
      this.lastSyncTime = new Date();
      this.isSyncing = false;
      this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: newBlobId });
      return { success: true, syncKey: newBlobId };
    } catch (e) {
      this.isSyncing = false;
      this.notify({ status: 'error', error: e.message });
      return { success: false, error: e.message };
    }
  }

  // Push local changes to cloud
  async pushData(data) {
    if (!this.blobId) return { success: false, error: 'Chưa có mã đồng bộ' };

    try {
      this.isSyncing = true;
      this.notify({ status: 'syncing' });

      const payload = {
        app: 'LifePulse',
        version: '1.0',
        updatedAt: new Date().toISOString(),
        data
      };

      const res = await fetch(`${SYNC_API_ENDPOINT}/${this.blobId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Lỗi cập nhật dữ liệu đám mây');

      this.lastSyncTime = new Date();
      this.isSyncing = false;
      this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.blobId });
      return { success: true };
    } catch (e) {
      this.isSyncing = false;
      this.notify({ status: 'error', error: e.message });
      return { success: false, error: e.message };
    }
  }

  // Pull latest data from cloud
  async pullData() {
    if (!this.blobId) return { success: false, error: 'Chưa có mã đồng bộ' };

    try {
      this.isSyncing = true;
      this.notify({ status: 'syncing' });

      const res = await fetch(`${SYNC_API_ENDPOINT}/${this.blobId}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!res.ok) throw new Error('Không tìm thấy dữ liệu trên đám mây với mã này');

      const result = await res.json();
      this.lastSyncTime = new Date();
      this.isSyncing = false;
      this.notify({ status: 'synced', lastSyncTime: this.lastSyncTime, syncKey: this.blobId });
      return { success: true, data: result.data, updatedAt: result.updatedAt };
    } catch (e) {
      this.isSyncing = false;
      this.notify({ status: 'error', error: e.message });
      return { success: false, error: e.message };
    }
  }
}

export const cloudSync = new CloudSyncService();
