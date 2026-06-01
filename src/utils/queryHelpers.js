/**
 * Query helper utilities for optimistic updates and query management.
 *
 * These utilities provide consistent patterns for TanStack Query operations
 * across the application, including optimistic updates and error handling.
 */

/**
 * Creates an optimistic update mutation configuration for entity updates.
 *
 * Provides automatic rollback on error and proper cache invalidation on success.
 *
 * @param {Object} options - Configuration options
 * @param {import('@tanstack/react-query').QueryClient} options.queryClient - Query client instance
 * @param {string} options.entityKey - Entity query key (e.g., 'properties', 'inspections')
 * @param {Function} options.mutationFn - Async function that performs the mutation
 * @param {Function} [options.onSuccess] - Optional success callback
 * @param {Function} [options.onError] - Optional error callback
 * @returns {Object} Mutation options for useMutation
 *
 * @example
 * ```javascript
 * import { useMutation, useQueryClient } from '@tanstack/react-query';
 * import { createOptimisticUpdate } from '@/utils/queryHelpers';
 *
 * function useUpdateProperty() {
 *   const queryClient = useQueryClient();
 *
 *   return useMutation(
 *     createOptimisticUpdate({
 *       queryClient,
 *       entityKey: 'properties',
 *       mutationFn: async ({ id, data }) => {
 *         return await data.entities.Property.update(id, data);
 *       },
 *       onSuccess: () => {
 *         toast.success('Property updated successfully');
 *       }
 *     })
 *   );
 * }
 * ```
 */
export function createOptimisticUpdate({ queryClient, entityKey, mutationFn, onSuccess, onError }) {
  return {
    mutationFn,

    // Optimistically update the cache before mutation
    onMutate: async (variables) => {
      // Cancel any outgoing refetches to prevent overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: [entityKey] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData([entityKey]);

      // Optimistically update to the new value
      if (variables.id && previousData) {
        queryClient.setQueryData([entityKey], (old) => {
          if (Array.isArray(old)) {
            return old.map(item =>
              item.id === variables.id ? { ...item, ...variables.data } : item
            );
          }
          return old;
        });

        // Also update the single entity query if it exists
        const singleEntityKey = [entityKey, variables.id];
        const previousSingleData = queryClient.getQueryData(singleEntityKey);

        if (previousSingleData) {
          queryClient.setQueryData(singleEntityKey, (old) => ({
            ...old,
            ...variables.data
          }));
        }

        return { previousData, previousSingleData };
      }

      return { previousData };
    },

    // If mutation fails, roll back to the previous value
    onError: (err, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([entityKey], context.previousData);
      }
      if (context?.previousSingleData && variables.id) {
        queryClient.setQueryData([entityKey, variables.id], context.previousSingleData);
      }

      console.error(`Failed to update ${entityKey}:`, err);

      if (onError) {
        onError(err, variables, context);
      }
    },

    // Always refetch after error or success to ensure cache is in sync
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: [entityKey] });

      if (variables.id) {
        queryClient.invalidateQueries({ queryKey: [entityKey, variables.id] });
      }

      if (!error && onSuccess) {
        onSuccess(data, variables);
      }
    },
  };
}

/**
 * Creates an optimistic create mutation configuration for new entities.
 *
 * @param {Object} options - Configuration options
 * @param {import('@tanstack/react-query').QueryClient} options.queryClient - Query client instance
 * @param {string} options.entityKey - Entity query key
 * @param {Function} options.mutationFn - Async function that performs the mutation
 * @param {Function} [options.onSuccess] - Optional success callback
 * @param {Function} [options.onError] - Optional error callback
 * @returns {Object} Mutation options for useMutation
 */
export function createOptimisticCreate({ queryClient, entityKey, mutationFn, onSuccess, onError }) {
  return {
    mutationFn,

    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: [entityKey] });
      const previousData = queryClient.getQueryData([entityKey]);

      // Optimistically add the new entity with a temporary ID
      if (Array.isArray(previousData)) {
        const optimisticEntity = {
          ...variables,
          id: `temp-${Date.now()}`,
          created_at: new Date().toISOString(),
        };

        queryClient.setQueryData([entityKey], [optimisticEntity, ...previousData]);
      }

      return { previousData };
    },

    onError: (err, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([entityKey], context.previousData);
      }

      console.error(`Failed to create ${entityKey}:`, err);

      if (onError) {
        onError(err, variables, context);
      }
    },

    onSettled: (data, error) => {
      queryClient.invalidateQueries({ queryKey: [entityKey] });

      if (!error && onSuccess) {
        onSuccess(data);
      }
    },
  };
}

/**
 * Creates an optimistic delete mutation configuration.
 *
 * @param {Object} options - Configuration options
 * @param {import('@tanstack/react-query').QueryClient} options.queryClient - Query client instance
 * @param {string} options.entityKey - Entity query key
 * @param {Function} options.mutationFn - Async function that performs the mutation
 * @param {Function} [options.onSuccess] - Optional success callback
 * @param {Function} [options.onError] - Optional error callback
 * @returns {Object} Mutation options for useMutation
 */
export function createOptimisticDelete({ queryClient, entityKey, mutationFn, onSuccess, onError }) {
  return {
    mutationFn,

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: [entityKey] });
      const previousData = queryClient.getQueryData([entityKey]);

      // Optimistically remove the entity
      if (Array.isArray(previousData)) {
        queryClient.setQueryData([entityKey], previousData.filter(item => item.id !== id));
      }

      return { previousData };
    },

    onError: (err, id, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([entityKey], context.previousData);
      }

      console.error(`Failed to delete ${entityKey}:`, err);

      if (onError) {
        onError(err, id, context);
      }
    },

    onSettled: (data, error) => {
      queryClient.invalidateQueries({ queryKey: [entityKey] });

      if (!error && onSuccess) {
        onSuccess(data);
      }
    },
  };
}

/**
 * Standard query configuration with consistent staleTime and cacheTime.
 *
 * @param {Object} [options={}] - Optional configuration overrides
 * @returns {Object} Query options for useQuery
 */
export function getDefaultQueryOptions(options = {}) {
  return {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
    refetchOnWindowFocus: false,
    ...options,
  };
}
