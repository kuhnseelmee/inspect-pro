import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import MobileDialog from '@/components/mobile/MobileDialog';
import { MobileTextarea } from '@/components/mobile/MobileInput';
import { Star, CheckCircle2, XCircle } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function WorkOrderReviewDialog({ 
  isOpen, 
  onClose, 
  workOrder,
  contractor 
}) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [reviewData, setReviewData] = useState({
    approved: true,
    quality_rating: 0,
    timeliness_rating: 0,
    communication_rating: 0,
    review_notes: '',
    reject_reason: ''
  });

  const reviewMutation = useMutation({
    mutationFn: async (data) => {
      if (!user) {
        throw new Error('User not available');
      }
      // Update work order with review
      await dataClient.entities.WorkOrder.update(workOrder.id, {
        review_status: data.approved ? 'approved' : 'rejected',
        review_notes: data.review_notes,
        reviewed_by: user.email,
        reviewed_date: new Date().toISOString(),
        reject_reason: data.reject_reason
      });

      // If approved, update contractor rating
      if (data.approved && contractor) {
        const currentRating = contractor.contractor_rating || {
          overall_rating: 0,
          quality_rating: 0,
          timeliness_rating: 0,
          communication_rating: 0,
          total_reviews: 0
        };

        const totalReviews = currentRating.total_reviews + 1;
        const newQuality = ((currentRating.quality_rating * currentRating.total_reviews) + data.quality_rating) / totalReviews;
        const newTimeliness = ((currentRating.timeliness_rating * currentRating.total_reviews) + data.timeliness_rating) / totalReviews;
        const newCommunication = ((currentRating.communication_rating * currentRating.total_reviews) + data.communication_rating) / totalReviews;
        const newOverall = (newQuality + newTimeliness + newCommunication) / 3;

        await dataClient.entities.Staff.update(contractor.id, {
          contractor_rating: {
            overall_rating: parseFloat(newOverall.toFixed(2)),
            quality_rating: parseFloat(newQuality.toFixed(2)),
            timeliness_rating: parseFloat(newTimeliness.toFixed(2)),
            communication_rating: parseFloat(newCommunication.toFixed(2)),
            total_reviews: totalReviews,
            last_review_date: new Date().toISOString()
          }
        });

        // Send notification to contractor
        if (contractor.user_id) {
          await dataClient.functions.invoke('createNotification', {
            user_id: contractor.user_id,
            type: 'work_completed',
            title: 'Work Order Reviewed',
            message: `Your work on "${workOrder.title}" has been reviewed and approved with ${newOverall.toFixed(1)}/5.0 rating.`,
            related_entity_type: 'WorkOrder',
            related_entity_id: workOrder.id,
            metadata: { rating: newOverall }
          });
        }
      } else if (!data.approved && contractor?.user_id) {
        // Send rejection notification
        await dataClient.functions.invoke('createNotification', {
          user_id: contractor.user_id,
          type: 'work_order_status_updated',
          title: 'Work Order Needs Revision',
          message: `Your work on "${workOrder.title}" requires revision. Reason: ${data.reject_reason}`,
          related_entity_type: 'WorkOrder',
          related_entity_id: workOrder.id
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrder'] });
      queryClient.invalidateQueries({ queryKey: ['contractors'] });
      toast.success(reviewData.approved ? 'Work approved and contractor rated' : 'Work rejected, contractor notified');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to submit review: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (reviewData.approved) {
      if (reviewData.quality_rating === 0 || reviewData.timeliness_rating === 0 || reviewData.communication_rating === 0) {
        toast.error('Please provide all ratings');
        return;
      }
    } else {
      if (!reviewData.reject_reason.trim()) {
        toast.error('Please provide a reason for rejection');
        return;
      }
    }

    reviewMutation.mutate(reviewData);
  };

  const StarRating = ({ label, value, onChange }) => {
    return (
      <div className="space-y-2">
        <Label className="text-gray-300">{label} *</Label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="transition-transform hover:scale-110 active:scale-95"
            >
              <Star
                className={`w-8 h-8 ${
                  star <= value
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-gray-600 hover:text-amber-500/50'
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-lg font-semibold text-white self-center">
            {value > 0 ? `${value}.0` : '-'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <MobileDialog 
      isOpen={isOpen} 
      onClose={onClose}
      title="Review Work Order"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Approval Toggle */}
        <div className="flex gap-4">
          <Button
            type="button"
            onClick={() => setReviewData({ ...reviewData, approved: true })}
            className={`flex-1 h-14 ${
              reviewData.approved 
                ? 'bg-green-500 hover:bg-green-600' 
                : 'bg-[#1a2128] text-gray-400 hover:bg-[#1a2128]'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 mr-2" />
            Approve
          </Button>
          <Button
            type="button"
            onClick={() => setReviewData({ ...reviewData, approved: false })}
            className={`flex-1 h-14 ${
              !reviewData.approved 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-[#1a2128] text-gray-400 hover:bg-[#1a2128]'
            }`}
          >
            <XCircle className="w-5 h-5 mr-2" />
            Reject
          </Button>
        </div>

        {reviewData.approved ? (
          <>
            {/* Rating Section */}
            <div className="space-y-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <h3 className="font-semibold text-white mb-2">Rate Contractor Performance</h3>
              
              <StarRating
                label="Quality of Work"
                value={reviewData.quality_rating}
                onChange={(rating) => setReviewData({ ...reviewData, quality_rating: rating })}
              />

              <StarRating
                label="Timeliness"
                value={reviewData.timeliness_rating}
                onChange={(rating) => setReviewData({ ...reviewData, timeliness_rating: rating })}
              />

              <StarRating
                label="Communication"
                value={reviewData.communication_rating}
                onChange={(rating) => setReviewData({ ...reviewData, communication_rating: rating })}
              />

              <div className="pt-3 border-t border-[#2d3748]">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Overall Rating</span>
                  <span className="text-2xl font-bold text-amber-500">
                    {reviewData.quality_rating > 0 && reviewData.timeliness_rating > 0 && reviewData.communication_rating > 0
                      ? ((reviewData.quality_rating + reviewData.timeliness_rating + reviewData.communication_rating) / 3).toFixed(1)
                      : '-'}
                  </span>
                </div>
              </div>
            </div>

            <MobileTextarea
              label="Review Notes"
              value={reviewData.review_notes}
              onChange={(value) => setReviewData({ ...reviewData, review_notes: value })}
              placeholder="Add comments about the completed work..."
              rows={4}
            />
          </>
        ) : (
          <MobileTextarea
            label="Reason for Rejection"
            value={reviewData.reject_reason}
            onChange={(value) => setReviewData({ ...reviewData, reject_reason: value })}
            placeholder="Explain why this work needs to be redone..."
            required
            rows={6}
          />
        )}

        <div className="flex gap-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onClose} 
            className="flex-1 border-[#2d3748] text-gray-300 h-12"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={reviewMutation.isPending}
            className={`flex-1 h-12 ${
              reviewData.approved 
                ? 'bg-green-500 hover:bg-green-600' 
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {reviewMutation.isPending ? 'Submitting...' : reviewData.approved ? 'Approve & Rate' : 'Reject Work'}
          </Button>
        </div>
      </form>
    </MobileDialog>
  );
}
