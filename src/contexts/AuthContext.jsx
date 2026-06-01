import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { data as dataClient, setCurrentOrgId } from '@/api/dataClient';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      // Set org context if user is logged in
      if (session?.user) {
        try {
          await setUserOrgContext(session.user.id);
        } catch (error) {
          console.warn('Failed to set org context:', error);
        }
      }

      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      // Set/clear org context based on auth state
      if (session?.user) {
        try {
          await setUserOrgContext(session.user.id);
        } catch (error) {
          console.warn('Failed to set org context:', error);
        }
      } else {
        // Clear org context on logout
        setCurrentOrgId(null);
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const setUserOrgContext = useCallback(async (userId) => {
    try {
      // Get user's org_id from profile with timeout protection
      const profilePromise = supabase
        .from('profiles')
        .select('org_id')
        .eq('id', userId)
        .maybeSingle();

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile lookup timeout')), 5000)
      );

      const { data: profile, error: profileError } = await Promise.race([
        profilePromise,
        timeoutPromise
      ]);

      if (profileError) {
        console.warn('Profile lookup error:', profileError);
        return;
      }

      if (profile?.org_id) {
        // Set org context in client state only
        // Database RLS will handle org filtering automatically
        setCurrentOrgId(profile.org_id);
        console.log('✅ Org context set:', profile.org_id);
      } else {
        console.warn('No org_id found in profile for user:', userId);
      }
    } catch (error) {
      console.warn('Failed to get user profile for org context (non-critical):', error.message);
      // Don't block login if org context fails
    }
  }, []);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }, []);

  const signUp = useCallback(async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
    if (error) throw error;
    return data;
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setSession(null);
  }, []);

  const resetPassword = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const { error } = await supabase.auth.updateUser({
      data: updates,
    });
    if (error) throw error;
  }, []);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
  }), [user, session, loading, signIn, signUp, signOut, resetPassword, updatePassword, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
