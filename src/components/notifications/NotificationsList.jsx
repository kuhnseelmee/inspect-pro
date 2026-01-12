import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Bell, Check, Trash2 } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { toast } from 'sonner';

export default function NotificationsList({ user }) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = React.useState('all');

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      const allNotifications = await dataClient.entities.Notification.filter(
        { user_id: user.id },
        '-created_date',
        100
      );
      return allNotifications;
    },
    enabled: !!user?.id,
    initialData: [],
  });

  const markAsReadMutation = useMutation({
    mutationFn: (notificationId) => 
      dataClient.entities.Notification.update(notificationId, { read: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.read);
      await Promise.all(
        unread.map(n => dataClient.entities.Notification.update(n.id, { read: true }))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      toast.success('All notifications marked as read');
    }
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId) => dataClient.entities.Notification.delete(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      toast.success('Notification deleted');
    }
  });

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const getNotificationIcon = (type) => {
    const icons = {
      work_order_assigned: '🔧',
      work_order_status_updated: '📝',
      quote_received: '💰',
      quote_accepted: '✅',
      work_completed: '🎉',
      inspection_scheduled: '📋'
    };
    return icons[type] || '🔔';
  };

  const getNotificationLink = (notification) => {
    if (notification.related_entity_type === 'WorkOrder') {
      if (user?.role !== 'admin') {
        return createPageUrl(`ContractorWorkOrder?id=${notification.related_entity_id}`);
      }
      return createPageUrl(`WorkOrderDetails?id=${notification.related_entity_id}`);
    }
    if (notification.related_entity_type === 'Inspection') {
      return createPageUrl(`InspectionReport?id=${notification.related_entity_id}`);
    }
    return null;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Notifications</h1>
            <p className="text-gray-400">
              {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Check className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
          )}
        </div>

        {/* Filter Tabs */}
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="bg-[#151b23] border border-[#2d3748]">
            <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500">
              All ({notifications.length})
            </TabsTrigger>
            <TabsTrigger value="unread" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-500">
              Unread ({unreadCount})
            </TabsTrigger>
            <TabsTrigger value="read" className="data-[state=active]:bg-gray-500/20 data-[state=active]:text-gray-500">
              Read ({notifications.length - unreadCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                <CardContent className="p-6 space-y-3">
                  <div className="h-4 bg-[#1a2128] rounded w-3/4" />
                  <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Bell className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Notifications</h3>
              <p className="text-gray-400">
                {filter === 'unread' ? 'You have no unread notifications' : 'No notifications to display'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => {
              const link = getNotificationLink(notification);

              return (
                <Card 
                  key={notification.id}
                  className={`bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all ${
                    !notification.read ? 'border-l-4 border-l-emerald-500' : ''
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="text-3xl flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className={`font-semibold ${notification.read ? 'text-gray-300' : 'text-white'}`}>
                            {notification.title}
                          </h3>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {!notification.read && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => markAsReadMutation.mutate(notification.id)}
                                disabled={markAsReadMutation.isPending}
                                className="text-emerald-500 hover:text-emerald-400 h-7"
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteNotificationMutation.mutate(notification.id)}
                              disabled={deleteNotificationMutation.isPending}
                              className="text-red-500 hover:text-red-400 h-7"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        
                        <p className="text-gray-400 text-sm mb-3">{notification.message}</p>
                        
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-600">
                            {formatDistanceToNow(new Date(notification.created_date), { addSuffix: true })}
                          </p>
                          {link && (
                            <Link to={link}>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => !notification.read && markAsReadMutation.mutate(notification.id)}
                                className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                              >
                                View Details
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}