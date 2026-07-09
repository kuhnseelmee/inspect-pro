/* global process */
import { createClient } from '@supabase/supabase-js';

/**
 * Creates a Supabase client for testing with service role key (bypasses RLS).
 *
 * For local development, the service role key can be obtained from:
 * `supabase start` output or by running `supabase status`
 *
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function createTestClient() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error('Missing SUPABASE_URL or VITE_SUPABASE_URL environment variable for tests');
  }

  // If service role key is available, use it to bypass RLS
  if (serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  // Fallback to anon key for tests (will respect RLS)
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!anonKey) {
    throw new Error('Missing SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY for tests');
  }

  return createClient(supabaseUrl, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Generates a valid UUID v4 for testing.
 *
 * @returns {string} A valid UUID v4 string
 */
export function generateTestUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Cleans up test data from the database.
 *
 * @param {import('@supabase/supabase-js').SupabaseClient} client - Supabase client
 * @param {string} table - Table name
 * @param {string[]} ids - Array of record IDs to delete
 * @returns {Promise<void>}
 */
export async function cleanupTestData(client, table, ids) {
  if (!ids || ids.length === 0) return;

  for (const id of ids) {
    try {
      await client.from(table).delete().eq('id', id);
    } catch (error) {
      console.warn(`Failed to delete ${table} record ${id}:`, error.message);
    }
  }
}
