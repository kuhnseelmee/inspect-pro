import { supabase } from '@/lib/supabase';

const storageBucket = import.meta.env.SUPABASE_STORAGE_BUCKET ?? import.meta.env.VITE_SUPABASE_STORAGE_BUCKET;
const storagePrefix = import.meta.env.SUPABASE_STORAGE_PREFIX ?? import.meta.env.VITE_SUPABASE_STORAGE_PREFIX;

const getStorageBucket = () => {
  if (!storageBucket) {
    throw new Error('Missing SUPABASE_STORAGE_BUCKET in .env.');
  }
  return storageBucket;
};

const normalizePrefix = (prefix) => {
  if (!prefix) return '';
  return String(prefix).replace(/^\/+|\/+$/g, '');
};

const normalizeFileName = (name) => {
  const baseName = name || 'upload';
  return baseName.replace(/[^a-zA-Z0-9._-]/g, '_');
};

export const isSupabaseStorageConfigured = () => Boolean(storageBucket);

export const uploadFileToSupabaseStorage = async ({ file, prefix } = {}) => {
  if (!file) {
    throw new Error('No file provided for upload.');
  }

  const bucket = getStorageBucket();
  const safeName = normalizeFileName(file.name);
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const effectivePrefix = normalizePrefix(prefix ?? storagePrefix);
  const path = effectivePrefix
    ? `${effectivePrefix}/${unique}-${safeName}`
    : `${unique}-${safeName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: false,
  });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Failed to resolve a public URL for the uploaded file.');
  }

  return { file_url: data.publicUrl, path, bucket };
};
