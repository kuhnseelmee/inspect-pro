// tests/utils/errorHandler.test.js
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleExtractionError } from '@/utils/errorHandler';
import { data } from '@/api/dataClient';

// Mock the data client
vi.mock('@/api/dataClient', () => ({
  data: {
    entities: {
      FormSubmission: {
        update: vi.fn()
      },
      User: {
        list: vi.fn()
      }
    },
    functions: {
      invoke: vi.fn()
    }
  }
}));

describe('handleExtractionError', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle document access errors with retry', async () => {
    const error = new Error('Document not found');
    const context = { submission_id: 'test-id', retry_count: 0 };

    const result = await handleExtractionError(error, context);
    expect(result.should_retry).toBe(true);
    expect(result.retry_delay).toBeDefined();
  });

  it('should mark submission as failed after max retries', async () => {
    const error = new Error('Document not found');
    const context = { submission_id: 'test-id', retry_count: 3 };

    const result = await handleExtractionError(error, context);
    expect(result.should_retry).toBe(false);
    expect(result.final_status).toBe('failed');
  });

  it('should send notification for manual review cases', async () => {
    const error = new Error('Low confidence extraction');
    const context = { submission_id: 'test-id', requires_review: true };

    // Mock admin user lookup
    data.entities.User.list.mockResolvedValue([
      { id: 'admin-1', role: 'admin' },
      { id: 'user-1', role: 'basic' }
    ]);

    await handleExtractionError(error, context);
    // Verify notification was created (mock verification)
    expect(data.functions.invoke).toHaveBeenCalledWith('createNotification', {
      recipient_id: 'admin-1',
      title: 'Form extraction needs_review',
      message: 'Form submission test-id requires attention: Low confidence extraction',
      notification_type: 'system',
      priority: 'normal'
    });
  });
});