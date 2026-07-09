import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { SignalLedgerError } from '@/api/signalLedgerClient';
import {
  canAccessSignalLedgerView,
  canEditSignalLedgerData,
  classifySignalLedgerError,
  getSignalLedgerAccessLevel,
  getSignalLedgerAllowedViews,
  getSignalLedgerRoleLabel,
  getSignalLedgerScopes,
} from '@/utils/signalLedger';

const SignalLedgerContext = createContext(null);

const normalizeConnectionState = (connection) => {
  if (!connection) {
    return {
      status: 'disconnected',
      isConnected: false,
      hasToken: false,
      role: null,
      accessLevel: 'unknown',
      roleLabel: 'Not connected',
    };
  }

  const hasToken = Boolean(connection.accessToken);
  const status = connection.status || (hasToken ? 'connected' : 'expired');
  const role = connection.role || connection.roleMetadata?.role || null;

  return {
    ...connection,
    status,
    isConnected: status === 'connected' && hasToken,
    hasToken,
    role,
    scopes: connection.scopes || getSignalLedgerScopes(connection),
    accessLevel: getSignalLedgerAccessLevel(connection),
    roleLabel: getSignalLedgerRoleLabel(connection),
    allowedViews: getSignalLedgerAllowedViews(connection),
    canEditData: canEditSignalLedgerData(connection),
    canAccessView: (viewName) => canAccessSignalLedgerView(connection, viewName),
  };
};

export function SignalLedgerProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [connection, setConnection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const integration = dataClient.integrations.SignalLedger;

  const syncConnection = useCallback(async () => {
    if (!user) {
      setConnection(null);
      setError(null);
      setLoading(false);
      return null;
    }

    const stored = integration.getConnection();
    if (!stored) {
      setConnection(null);
      setError(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    setError(null);

    if (!stored.accessToken) {
      const expired = normalizeConnectionState({
        ...stored,
        status: stored.status || 'expired',
      });
      setConnection(expired);
      setLoading(false);
      return expired;
    }

    try {
      const refreshed = await integration.me();
      const next = normalizeConnectionState(refreshed);
      setConnection(next);
      return next;
    } catch (err) {
      const issueKind = classifySignalLedgerError(err);
      const isAuthError = err instanceof SignalLedgerError && (err.status === 401 || err.status === 403);
      const expired = normalizeConnectionState({
        ...stored,
        accessToken: null,
        refreshToken: null,
        status:
          issueKind === 'wrong_tenant'
            ? 'tenant_mismatch'
            : issueKind === 'revoked'
              ? 'revoked'
              : issueKind === 'invalid_token'
                ? 'invalid_token'
              : issueKind === 'expired'
                ? 'expired'
                : issueKind === 'forbidden'
                  ? 'forbidden'
                  : isAuthError
                    ? 'expired'
                    : stored.status || 'error',
        verifiedAt: new Date().toISOString(),
      });
      setConnection(expired);
      setError(err.message);
      return expired;
    } finally {
      setLoading(false);
    }
  }, [integration, user]);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
      return;
    }

    syncConnection();
  }, [authLoading, syncConnection]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || !event.key.includes('inspect-pro:signalledger')) return;
      syncConnection();
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [syncConnection]);

  const connect = useCallback(async (params) => {
    setLoading(true);
    setError(null);

    try {
      const result = await integration.connect(params);
      const next = normalizeConnectionState(result);
      setConnection(next);
      return next;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [integration]);

  const refreshConnection = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await integration.refresh();
      const next = normalizeConnectionState(result);
      setConnection(next);
      return next;
    } catch (err) {
      const issueKind = classifySignalLedgerError(err);
      const isAuthError = err instanceof SignalLedgerError && (err.status === 401 || err.status === 403);
      if (isAuthError) {
        const stored = integration.getConnection();
        if (stored) {
          const expired = normalizeConnectionState({
            ...stored,
            accessToken: null,
            refreshToken: null,
            status:
              issueKind === 'wrong_tenant'
                ? 'tenant_mismatch'
                : issueKind === 'revoked'
                  ? 'revoked'
                  : issueKind === 'invalid_token'
                    ? 'invalid_token'
                  : issueKind === 'expired'
                    ? 'expired'
                    : issueKind === 'forbidden'
                      ? 'forbidden'
                      : 'expired',
            verifiedAt: new Date().toISOString(),
          });
          setConnection(expired);
        } else {
          setConnection(null);
        }
      }
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [integration]);

  const disconnect = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await integration.disconnect();
      setConnection(null);
      return null;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [integration]);

  const value = useMemo(() => ({
    connection,
    loading,
    error,
    isConnected: Boolean(connection?.isConnected),
    canEditData: Boolean(connection?.canEditData),
    accessLevel: connection?.accessLevel || 'unknown',
    role: connection?.role || null,
    roleLabel: connection?.roleLabel || 'Not connected',
    connect,
    refreshConnection,
    disconnect,
    getConnection: integration.getConnection,
  }), [connection, loading, error, connect, refreshConnection, disconnect, integration]);

  return (
    <SignalLedgerContext.Provider value={value}>
      {children}
    </SignalLedgerContext.Provider>
  );
}

export function useSignalLedger() {
  const context = useContext(SignalLedgerContext);

  if (context === null) {
    throw new Error('useSignalLedger must be used within a SignalLedgerProvider');
  }

  return context;
}
