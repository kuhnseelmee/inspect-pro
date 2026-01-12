import React, { useState, useEffect, useRef } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, X, Check, Eye, Wrench, FileText, CheckCircle2, Calendar, FileCheck } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function NotificationBell({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      const allNotifications = await dataClient.entities.Notification.filter(
        { user_id: user.id },
        '-created_date',
        50
      );
      return allNotifications;
    },
    enabled: !!user?.id,
    refetchInterval: 120000,
    initialData: [],
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const unreadCount = notifications.filter(n => !n.read).length;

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
    }
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const getNotificationIcon = (type) => {
    const icons = {
      work_order_assigned: '🔧',
      work_order_status_updated: '📝',
      quote_received: '💰',
      quote_accepted: '✅',
      work_completed: '🎉',
      inspection_scheduled: '📋',
      entry_notice_created: '📄'
    };
    return icons[type] || '🔔';
  };

  const getNotificationLink = (notification) => {
    if (notification.related_entity_type === 'WorkOrder') {
      // Check if user is contractor
      if (user?.role !== 'admin') {
        return createPageUrl(`ContractorWorkOrder?id=${notification.related_entity_id}`);
      }
      return createPageUrl(`WorkOrderDetails?id=${notification.related_entity_id}`);
    }
    if (notification.related_entity_type === 'Inspection') {
      return createPageUrl(`InspectionReport?id=${notification.related_entity_id}`);
    }
    if (notification.related_entity_type === 'EntryNotice') {
      return createPageUrl(`PropertyDashboard?id=${notification.metadata?.property_id}`);
    }
    return null;
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative text-gray-400 hover:text-white"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <div className="fixed lg:absolute right-4 lg:right-0 left-4 lg:left-auto mt-2 lg:w-96 bg-[#151b23] border border-[#2d3748] rounded-lg shadow-2xl z-50 max-h-[calc(100vh-8rem)] lg:max-h-[600px] flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-[#2d3748] flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Notifications</h3>
              <p className="text-xs text-gray-500">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markAllAsReadMutation.mutate()}
                  disabled={markAllAsReadMutation.isPending}
                  className="text-xs text-emerald-500 hover:text-emerald-400"
                >
                  <Check className="w-3 h-3 mr-1" />
                  Mark all read
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-[#2d3748]">
                {notifications.map((notification) => {
                  const link = getNotificationLink(notification);
                  const NotificationWrapper = link ? Link : 'div';
                  const wrapperProps = link ? { to: link, onClick: () => {
                    handleNotificationClick(notification);
                    setIsOpen(false);
                  }} : {};

                  return (
                    <NotificationWrapper
                      key={notification.id}
                      {...wrapperProps}
                      className={`p-4 hover:bg-[#1a2128] transition-colors cursor-pointer ${
                        !notification.read ? 'bg-emerald-500/5' : ''
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="text-2xl flex-shrink-0">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className={`text-sm font-medium ${
                              notification.read ? 'text-gray-300' : 'text-white'
                            }`}>
                              {notification.title}
                            </h4>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-xs text-gray-400 line-clamp-2 mb-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-600">
                            {formatDistanceToNow(new Date(notification.created_date), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </NotificationWrapper>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}