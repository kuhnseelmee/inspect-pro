import { data as dataClient } from '@/api/dataClient';

const DB_NAME = 'InspectProOffline';
const DB_VERSION = 1;

class OfflineStorage {
  constructor() {
    this.db = null;
    this.initDB();
  }

  async initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains('cached_data')) {
          const cachedStore = db.createObjectStore('cached_data', { keyPath: 'key' });
          cachedStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('pending_sync')) {
          const syncStore = db.createObjectStore('pending_sync', { keyPath: 'id', autoIncrement: true });
          syncStore.createIndex('type', 'type', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('draft_inspections')) {
          const draftStore = db.createObjectStore('draft_inspections', { keyPath: 'inspection_id' });
          draftStore.createIndex('last_modified', 'last_modified', { unique: false });
        }

        if (!db.objectStoreNames.contains('offline_photos')) {
          const photoStore = db.createObjectStore('offline_photos', { keyPath: 'id', autoIncrement: true });
          photoStore.createIndex('inspection_id', 'inspection_id', { unique: false });
          photoStore.createIndex('uploaded', 'uploaded', { unique: false });
        }
      };
    });
  }

  async ensureDB() {
    if (!this.db) {
      await this.initDB();
    }
    return this.db;
  }

  async cacheData(key, data, ttl = 24 * 60 * 60 * 1000) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['cached_data'], 'readwrite');
    const store = transaction.objectStore('cached_data');
    await store.put({ key, data, timestamp: Date.now(), ttl });
  }

  async getCachedData(key) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['cached_data'], 'readonly');
    const store = transaction.objectStore('cached_data');

    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => {
        const result = request.result;
        if (!result || Date.now() - result.timestamp > result.ttl) {
          resolve(null);
        } else {
          resolve(result.data);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async saveDraftInspection(inspectionId, data) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['draft_inspections'], 'readwrite');
    const store = transaction.objectStore('draft_inspections');
    await store.put({ inspection_id: inspectionId, data, last_modified: Date.now() });
  }

  async getDraftInspection(inspectionId) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['draft_inspections'], 'readonly');
    const store = transaction.objectStore('draft_inspections');
    return new Promise((resolve, reject) => {
      const request = store.get(inspectionId);
      request.onsuccess = () => resolve(request.result?.data || null);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteDraftInspection(inspectionId) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['draft_inspections'], 'readwrite');
    const store = transaction.objectStore('draft_inspections');
    await store.delete(inspectionId);
  }

  async storeOfflinePhoto(inspectionId, file, metadata = {}) {
    const db = await this.ensureDB();
    const base64 = await this.fileToBase64(file);
    const transaction = db.transaction(['offline_photos'], 'readwrite');
    const store = transaction.objectStore('offline_photos');

    return new Promise((resolve, reject) => {
      const request = store.add({
        inspection_id: inspectionId,
        file_data: base64,
        file_name: file.name,
        file_type: file.type,
        metadata,
        uploaded: false,
        timestamp: Date.now()
      });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getOfflinePhotos(inspectionId, includeUploaded = false) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['offline_photos'], 'readonly');
    const store = transaction.objectStore('offline_photos');
    const index = store.index('inspection_id');

    return new Promise((resolve, reject) => {
      const request = index.getAll(inspectionId);
      request.onsuccess = () => {
        let photos = request.result;
        if (!includeUploaded) photos = photos.filter(p => !p.uploaded);
        resolve(photos);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async markPhotoAsUploaded(photoId, uploadedUrl) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['offline_photos'], 'readwrite');
    const store = transaction.objectStore('offline_photos');

    const photo = await new Promise((resolve, reject) => {
      const request = store.get(photoId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (photo) {
      photo.uploaded = true;
      photo.uploaded_url = uploadedUrl;
      photo.uploaded_at = Date.now();
      await store.put(photo);
    }
  }

  async queueForSync(type, data, priority = 'normal') {
    const db = await this.ensureDB();
    const transaction = db.transaction(['pending_sync'], 'readwrite');
    const store = transaction.objectStore('pending_sync');

    return new Promise((resolve, reject) => {
      const request = store.add({ type, data, priority, timestamp: Date.now(), retry_count: 0 });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingSyncItems() {
    const db = await this.ensureDB();
    const transaction = db.transaction(['pending_sync'], 'readonly');
    const store = transaction.objectStore('pending_sync');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingSyncCount() {
    const db = await this.ensureDB();
    const transaction = db.transaction(['pending_sync'], 'readonly');
    const store = transaction.objectStore('pending_sync');
    return new Promise((resolve, reject) => {
      const request = store.count();
      request.onsuccess = () => resolve(request.result || 0);
      request.onerror = () => reject(request.error);
    });
  }

  async removeSyncItem(id) {
    const db = await this.ensureDB();
    const transaction = db.transaction(['pending_sync'], 'readwrite');
    const store = transaction.objectStore('pending_sync');
    await store.delete(id);
  }

  async syncPendingData() {
    if (!navigator.onLine) throw new Error('Cannot sync while offline');

    const pendingItems = await this.getPendingSyncItems();
    let synced = 0, failed = 0;

    await this.uploadPendingPhotos();

    for (const item of pendingItems) {
      try {
        await this.syncItem(item);
        await this.removeSyncItem(item.id);
        synced++;
      } catch (error) {
        console.error('Failed to sync item:', error);
        failed++;
        const db = await this.ensureDB();
        const transaction = db.transaction(['pending_sync'], 'readwrite');
        const store = transaction.objectStore('pending_sync');
        item.retry_count = (item.retry_count || 0) + 1;
        if (item.retry_count > 5) {
          await this.removeSyncItem(item.id);
        } else {
          await store.put(item);
        }
      }
    }

    return { success: failed === 0, synced, failed };
  }

  async syncItem(item) {
    switch (item.type) {
      case 'inspection_update':
        return await dataClient.entities.Inspection.update(item.data.inspection_id, item.data.update_data);
      case 'inspection_create':
        return await dataClient.entities.Inspection.create(item.data);
      case 'property_create':
        return await dataClient.entities.Property.create(item.data);
      case 'property_update':
        return await dataClient.entities.Property.update(item.data.property_id, item.data.update_data);
      default:
        throw new Error('Unknown sync type: ' + item.type);
    }
  }

  async uploadPendingPhotos() {
    const db = await this.ensureDB();
    const transaction = db.transaction(['offline_photos'], 'readonly');
    const store = transaction.objectStore('offline_photos');

    const allPhotos = await new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });

    const pendingPhotos = allPhotos.filter(p => !p.uploaded);

    for (const photo of pendingPhotos) {
      try {
        const blob = this.base64ToBlob(photo.file_data, photo.file_type);
        const file = new File([blob], photo.file_name, { type: photo.file_type });
        const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
        await this.markPhotoAsUploaded(photo.id, file_url);
      } catch (error) {
        console.error('Failed to upload photo:', error);
      }
    }
  }

  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  base64ToBlob(base64, mimeType) {
    const byteString = atob(base64.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeType });
  }

  async clearAllData() {
    const db = await this.ensureDB();
    const stores = ['cached_data', 'pending_sync', 'draft_inspections', 'offline_photos'];
    for (const storeName of stores) {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      await store.clear();
    }
  }
}

export const offlineStorage = new OfflineStorage();