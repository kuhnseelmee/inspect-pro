// src/api/modules/auth.js
import { supabase } from '@/lib/supabase';
import { TENANT_SCOPED_TABLES } from '@/lib/authz';

// Org context management
let currentOrgId = null;
let orgContextPromise = null;

export const setCurrentOrgId = (orgId) => {
  currentOrgId = orgId;
};

export const getCurrentOrgId = () => currentOrgId;

export const orgScopedTables = TENANT_SCOPED_TABLES;

export const initializeOrgContext = async () => {
  if (currentOrgId) return currentOrgId;
  if (orgContextPromise) return orgContextPromise;

  orgContextPromise = (async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('org_id')
        .eq('id', user.id)
        .single();

      if (profile?.org_id) {
        currentOrgId = profile.org_id;
        return currentOrgId;
      }
    } catch (error) {
      console.warn('Failed to initialize org context:', error);
    }
    return null;
  })();

  return orgContextPromise;
};

export const setOrgContext = async ({ org_id }) => {
  if (!org_id) {
    throw new Error('Missing org_id');
  }

  try {
    const { error } = await supabase.rpc('set_org_context', { p_org_id: org_id });
    if (error) {
      // If RPC function doesn't exist, that's okay - we set it in client state
      console.warn('set_org_context RPC not available:', error.message);
      return { success: false, org_id, message: 'RPC function not available' };
    }
    return { success: true, org_id };
  } catch (error) {
    console.warn('setOrgContext error:', error);
    return { success: false, org_id, message: error.message };
  }
};

export const clearOrgContext = async () => {
  try {
    const { error } = await supabase.rpc('clear_org_context');
    if (error) {
      console.warn('clear_org_context RPC not available:', error.message);
      return { success: false, message: 'RPC function not available' };
    }
    return { success: true };
  } catch (error) {
    console.warn('clearOrgContext error:', error);
    return { success: false, message: error.message };
  }
};

export const getOrgContext = async () => {
  try {
    const { data, error } = await supabase.rpc('get_org_context');
    if (error) {
      console.warn('get_org_context RPC not available:', error.message);
      return { org_id: null, message: 'RPC function not available' };
    }
    return { org_id: data };
  } catch (error) {
    console.warn('getOrgContext error:', error);
    return { org_id: null, message: error.message };
  }
};
