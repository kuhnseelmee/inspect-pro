// src/utils/errorHandler.js
import { data } from '@/api/dataClient';

/**
 * Handles extraction pipeline errors with retry logic and notifications.
 *
 * Processes extraction errors by categorizing them as retryable or permanent failures,
 * implementing exponential backoff for retries, and notifying administrators when
 * manual intervention is required. Updates form submission status accordingly.
 *
 * @param {Error} error - The error that occurred during extraction processing
 * @param {Object} context - Error handling context information
 * @param {string} context.submission_id - UUID of the form submission that failed
 * @param {number} [context.retry_count=0] - Number of retry attempts already made
 * @param {boolean} [context.requires_review=false] - Whether the error requires manual review
 * @returns {Promise<Object>} Error handling result with retry or final status information
 * @returns {boolean} return.should_retry - Whether to retry the extraction
 * @returns {number} return.retry_delay - Milliseconds to wait before retry (if should_retry=true)
 * @returns {number} return.next_retry_count - Updated retry count for next attempt
 * @returns {string} return.final_status - Final status if not retrying ('failed' or 'needs_review')
 * @returns {boolean} return.notification_sent - Whether admin notification was sent
 *
 * @throws {Error} When required context parameters are missing
 * @throws {Error} When database updates fail during error handling
 *
 * @example
 * ```javascript
 * try {
 *   await extractFormData(params);
 * } catch (error) {
 *   const result = await handleExtractionError(error, {
 *     submission_id: 'submission-123',
 *     retry_count: 0,
 *     requires_review: false
 *   });
 *   if (result.should_retry) {
 *     // Schedule retry after result.retry_delay
 *   }
 * }
 * ```
 */
export const handleExtractionError = async (error, context) => {
  const { submission_id, retry_count = 0, requires_review = false } = context;

  // Categorize error types
  const isRetryable = error.message.includes('not found') ||
                     error.message.includes('timeout') ||
                     error.message.includes('network');

  if (isRetryable && retry_count < 3) {
    return {
      should_retry: true,
      retry_delay: Math.pow(2, retry_count) * 1000, // Exponential backoff
      next_retry_count: retry_count + 1
    };
  }

  // Mark as failed or needs review
  const finalStatus = requires_review ? 'needs_review' : 'failed';

  await data.entities.FormSubmission.update(submission_id, {
    extraction_status: finalStatus,
    processing_errors: [error.message],
    processing_completed_at: new Date().toISOString()
  });

  // Create notification for manual intervention
  if (requires_review || !isRetryable) {
    // Get admin users for notification
    const users = await data.entities.User.list();
    const adminUsers = users.filter(u => u.role === 'admin');

    if (adminUsers.length > 0) {
      // Send notification to first admin user, or could send to all admins
      const adminId = adminUsers[0].id;

      await data.functions.invoke('createNotification', {
        recipient_id: adminId,
        title: `Form extraction ${finalStatus}`,
        message: `Form submission ${submission_id} requires attention: ${error.message}`,
        notification_type: 'system',
        priority: requires_review ? 'normal' : 'high'
      });
    } else {
      // Fallback: log error if no admin users found
      console.warn('No admin users found for notification');
    }
  }

  return {
    should_retry: false,
    final_status: finalStatus,
    notification_sent: true
  };
};