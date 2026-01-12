// src/utils/errorHandler.js
import { data } from '@/api/dataClient';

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
    await data.functions.invoke('createNotification', {
      recipient_id: 'admin-user-id', // TODO: Get actual admin user
      title: `Form extraction ${finalStatus}`,
      message: `Form submission ${submission_id} requires attention: ${error.message}`,
      notification_type: 'system',
      priority: requires_review ? 'normal' : 'high'
    });
  }

  return {
    should_retry: false,
    final_status: finalStatus,
    notification_sent: true
  };
};