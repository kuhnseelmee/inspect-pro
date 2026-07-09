import { uploadFileToSupabaseStorage } from '@/utils/supabaseStorage';
import { createSignalLedgerIntegration } from '@/api/signalLedgerClient';

// Import modules
import {
  entities,
  isEntityMapped,
} from './modules/entities.js';

import { agents } from './modules/agents.js';

import {
  setCurrentOrgId,
  getCurrentOrgId,
  initializeOrgContext,
  setOrgContext,
  clearOrgContext,
  getOrgContext,
} from './modules/auth.js';

import {
  functionHandlers,
  isFunctionAvailable,
  createIntegrationProxy,
  isIntegrationAvailable,
} from './modules/functions.js';

/**
 * Main data client providing access to entities, functions, and integrations.
 *
 * This is the primary interface for database operations and external service integrations
 * in the Inspect Pro application. It provides a unified API for CRUD operations on all
 * entities and access to business logic functions.
 *
 * @namespace data
 */
export const data = {
  /**
   * Entity operations proxy providing CRUD methods for all database entities.
   * @type {Proxy}
   */
  entities,
  /**
    * AI Agents interface for chat and automation.
    */
  agents,
  /**
   * Checks if an entity name is mapped to a database table.
   * @function
   * @param {string} entityName - Name of the entity to check
   * @returns {boolean} True if entity is mapped to a table
   */
  isEntityMapped,
  /**
   * Checks if a function is available locally.
   * @function
   * @param {string} functionName - Name of the function to check
   * @returns {boolean} True if function is implemented
   */
  isFunctionAvailable,
  /**
   * Checks if an integration method is available.
   * @function
   * @param {string} namespace - Integration namespace
   * @param {string} method - Method name
   * @returns {boolean} True if integration is available
   */
  isIntegrationAvailable,
  /**
   * Function invocation interface for business logic operations.
   * @namespace functions
   */
  functions: {
    /**
     * Invokes a named function with the provided payload.
     *
     * This method provides access to all business logic functions including
     * data extraction, file processing, notifications, and more.
     *
     * @param {string} name - Name of the function to invoke
     * @param {Object} [payload={}] - Function parameters
     * @returns {Promise<Object>} Function result wrapped in data object
     * @returns {any} return.data - Function execution result
     *
     * @throws {Error} When function is not available
     *
     * @example
     * ```javascript
     * // Extract contract data
     * const result = await data.functions.invoke('extractFormData', {
     *   submission_id: 'uuid',
     *   template_id: 'uuid',
     *   file_url: 'https://...'
     * });
     *
     * // Create notification
     * await data.functions.invoke('createNotification', {
     *   recipient_id: 'user-uuid',
     *   title: 'Processing complete',
     *   message: 'Your form has been processed'
     * });
     * ```
     */
    invoke: async (name, payload = {}) => {
      if (!functionHandlers[name]) {
        throw new Error(`Function "${name}" is not available locally yet.`);
      }
      const result = await functionHandlers[name](payload.csv_data ?? payload);
      return { data: result };
    },
  },
  integrations: new Proxy(
    {
      Core: createIntegrationProxy('integrations.Core', {
        UploadFile: async ({ file }) => uploadFileToSupabaseStorage({ file }),
      }),
      SignalLedger: createSignalLedgerIntegration(),
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (prop === 'then') return undefined;
        if (typeof prop === 'symbol') return undefined;
        return createIntegrationProxy(`integrations.${String(prop)}`);
      },
    }
  ),
};

// Export auth functions for direct use
export { setCurrentOrgId, getCurrentOrgId, initializeOrgContext, setOrgContext, clearOrgContext, getOrgContext };
