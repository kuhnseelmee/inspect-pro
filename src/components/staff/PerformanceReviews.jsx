import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getAuthUserFullName } from '@/utils/authUser';
import { Award, Plus, Star, Calendar, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function PerformanceReviews({ staffId, staffName }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userName = getAuthUserFullName(user);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [formData, setFormData] = useState({
    review_date: new Date().toISOString().split('T')[0],
    overall_rating: 3,
    category_ratings: {
      quality_of_work: 3,
      communication: 3,
      punctuality: 3,
      professionalism: 3
    },
    strengths: '',
    areas_for_improvement: '',
    reviewer_comments: '',
    status: 'completed'
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['performance-reviews', staffId],
    queryFn: () => dataClient.entities.PerformanceReview.filter({ staff_id: staffId }),
    initialData: []
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingReview) {
        return dataClient.entities.PerformanceReview.update(editingReview.id, data);
      } else {
        if (!user) {
          throw new Error('User not available');
        }
        return dataClient.entities.PerformanceReview.create({
          ...data,
          staff_id: staffId,
          reviewer_id: user?.id,
          reviewer_name: userName
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance-reviews', staffId] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success(editingReview ? 'Review updated' : 'Review created');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dataClient.entities.PerformanceReview.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance-reviews', staffId] });
      toast.success('Review deleted');
    }
  });

  const handleOpenDialog = (review = null) => {
    if (review) {
      setEditingReview(review);
      setFormData({
        review_date: review.review_date || new Date().toISOString().split('T')[0],
        overall_rating: review.overall_rating || 3,
        category_ratings: review.category_ratings || {
          quality_of_work: 3,
          communication: 3,
          punctuality: 3,
          professionalism: 3
        },
        strengths: review.strengths?.join('\n') || '',
        areas_for_improvement: review.areas_for_improvement?.join('\n') || '',
        reviewer_comments: review.reviewer_comments || '',
        status: review.status || 'completed'
      });
    } else {
      setEditingReview(null);
      setFormData({
        review_date: new Date().toISOString().split('T')[0],
        overall_rating: 3,
        category_ratings: {
          quality_of_work: 3,
          communication: 3,
          punctuality: 3,
          professionalism: 3
        },
        strengths: '',
        areas_for_improvement: '',
        reviewer_comments: '',
        status: 'completed'
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingReview(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({
      ...formData,
      strengths: formData.strengths.split('\n').filter(s => s.trim()),
      areas_for_improvement: formData.areas_for_improvement.split('\n').filter(s => s.trim())
    });
  };

  const handleDelete = (review) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      deleteMutation.mutate(review.id);
    }
  };

  const RatingStars = ({ rating }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          className={`w-4 h-4 ${i <= rating ? 'text-amber-500 fill-amber-500' : 'text-gray-600'}`}
        />
      ))}
    </div>
  );

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.overall_rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <Card className="bg-[#1a2128] border-[#2d3748]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-500" />
              Performance Reviews ({reviews.length})
            </CardTitle>
            {reviews.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <RatingStars rating={Math.round(averageRating)} />
                <span className="text-sm text-gray-400">{averageRating} avg</span>
              </div>
            )}
          </div>
          <Button
            onClick={() => handleOpenDialog()}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Review
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No performance reviews yet</p>
        ) : (
          <div className="space-y-3">
            {reviews.map(review => (
              <div
                key={review.id}
                className="p-4 bg-[#151b23] rounded-lg border border-[#2d3748]"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <RatingStars rating={review.overall_rating} />
                      <Badge className="bg-emerald-500/20 text-emerald-500 text-xs">
                        {review.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500">
                      Reviewed by {review.reviewer_name} on {format(new Date(review.review_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                {review.reviewer_comments && (
                  <p className="text-sm text-gray-400 mt-2 line-clamp-2">{review.reviewer_comments}</p>
                )}
                <div className="flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDialog(review)}
                    className="border-[#2d3748] text-gray-300"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(review)}
                    className="border-red-500/30 text-red-500"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Review Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingReview ? 'Edit Review' : 'New Performance Review'} - {staffName}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Review Date</Label>
                <Input
                  type="date"
                  value={formData.review_date}
                  onChange={(e) => setFormData({ ...formData, review_date: e.target.value })}
                  required
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">Overall Rating</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.overall_rating}
                  onChange={(e) => setFormData({ ...formData, overall_rating: parseInt(e.target.value) })}
                  required
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Quality of Work</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.category_ratings.quality_of_work}
                  onChange={(e) => setFormData({
                    ...formData,
                    category_ratings: { ...formData.category_ratings, quality_of_work: parseInt(e.target.value) }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">Communication</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.category_ratings.communication}
                  onChange={(e) => setFormData({
                    ...formData,
                    category_ratings: { ...formData.category_ratings, communication: parseInt(e.target.value) }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">Punctuality</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.category_ratings.punctuality}
                  onChange={(e) => setFormData({
                    ...formData,
                    category_ratings: { ...formData.category_ratings, punctuality: parseInt(e.target.value) }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-gray-300">Professionalism</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.category_ratings.professionalism}
                  onChange={(e) => setFormData({
                    ...formData,
                    category_ratings: { ...formData.category_ratings, professionalism: parseInt(e.target.value) }
                  })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-300">Strengths (one per line)</Label>
              <Textarea
                value={formData.strengths}
                onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
                placeholder="List key strengths..."
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-20"
              />
            </div>

            <div>
              <Label className="text-gray-300">Areas for Improvement (one per line)</Label>
              <Textarea
                value={formData.areas_for_improvement}
                onChange={(e) => setFormData({ ...formData, areas_for_improvement: e.target.value })}
                placeholder="List areas needing improvement..."
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-20"
              />
            </div>

            <div>
              <Label className="text-gray-300">Reviewer Comments</Label>
              <Textarea
                value={formData.reviewer_comments}
                onChange={(e) => setFormData({ ...formData, reviewer_comments: e.target.value })}
                placeholder="Detailed comments..."
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-24"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                className="border-[#2d3748] text-gray-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingReview ? 'Update' : 'Create'} Review
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
