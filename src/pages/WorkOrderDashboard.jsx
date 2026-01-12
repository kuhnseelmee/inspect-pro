import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { differenceInDays, isAfter, isBefore, startOfDay, format } from 'date-fns';

export default function WorkOrderDashboard() {
  const { user, loading } = useAuth();

  const { data: workOrders = [], isLoading } = useQuery({
    queryKey: ['workOrders'],
    queryFn: () => dataClient.entities.WorkOrder.list('-created_date'),
    initialData: [],
  });

  const canViewDashboard = user?.user_metadata?.role === 'admin' || user?.user_metadata?.account_type === 'inspector';

  if (loading || !canViewDashboard) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Access Restricted</h3>
              <p className="text-gray-400">Only administrators and inspectors can view the Work Order Dashboard.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const totalOpen = workOrders.filter(w => 
    ['draft', 'pending_quotes', 'quotes_received', 'approved', 'scheduled', 'in_progress'].includes(w.status)
  ).length;

  const statusBreakdown = {
    draft: workOrders.filter(w => w.status === 'draft').length,
    pending_quotes: workOrders.filter(w => w.status === 'pending_quotes').length,
    quotes_received: workOrders.filter(w => w.status === 'quotes_received').length,
    approved: workOrders.filter(w => w.status === 'approved').length,
    scheduled: workOrders.filter(w => w.status === 'scheduled').length,
    in_progress: workOrders.filter(w => w.status === 'in_progress').length,
    completed: workOrders.filter(w => w.status === 'completed').length,
    cancelled: workOrders.filter(w => w.status === 'cancelled').length,
  };

  const criticalHighPriority = workOrders.filter(w => 
    (w.priority === 'critical' || w.priority === 'high') && w.status !== 'completed'
  ).length;

  // Calculate overdue work orders
  const now = startOfDay(new Date());
  const overdueWorkOrders = workOrders.filter(w => {
    if (w.status === 'completed' || w.status === 'cancelled') return false;
    if (!w.scheduled_date) return false;
    const scheduledDate = startOfDay(new Date(w.scheduled_date));
    return isBefore(scheduledDate, now);
  });

  // Recently completed (last 7 days)
  const recentlyCompleted = workOrders.filter(w => {
    if (w.status !== 'completed' || !w.actual_completion) return false;
    const completedDate = new Date(w.actual_completion);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return isAfter(completedDate, sevenDaysAgo);
  });

  // Average time to complete
  const completedOrders = workOrders.filter(w => w.status === 'completed' && w.actual_completion && w.created_date);
  const avgTimeToComplete = completedOrders.length > 0
    ? Math.round(
        completedOrders.reduce((sum, wo) => {
          return sum + differenceInDays(new Date(wo.actual_completion), new Date(wo.created_date));
        }, 0) / completedOrders.length
      )
    : 0;

  // Total estimated vs actual costs
  const totalEstimated = workOrders.reduce((sum, w) => sum + (w.estimated_cost || 0), 0);
  const totalActual = workOrders.filter(w => w.actual_cost).reduce((sum, w) => sum + w.actual_cost, 0);

  // Category breakdown for chart
  const categoryData = [
    { name: 'Plumbing', value: workOrders.filter(w => w.category === 'plumbing').length },
    { name: 'Electrical', value: workOrders.filter(w => w.category === 'electrical').length },
    { name: 'HVAC', value: workOrders.filter(w => w.category === 'hvac').length },
    { name: 'Structural', value: workOrders.filter(w => w.category === 'structural').length },
    { name: 'Other', value: workOrders.filter(w => !['plumbing', 'electrical', 'hvac', 'structural'].includes(w.category)).length },
  ].filter(item => item.value > 0);

  // Status chart data
  const statusChartData = [
    { name: 'Draft', value: statusBreakdown.draft },
    { name: 'Pending', value: statusBreakdown.pending_quotes + statusBreakdown.quotes_received },
    { name: 'Approved', value: statusBreakdown.approved },
    { name: 'Active', value: statusBreakdown.scheduled + statusBreakdown.in_progress },
    { name: 'Completed', value: statusBreakdown.completed },
  ].filter(item => item.value > 0);

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-[#151b23] rounded w-1/4" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-[#151b23] rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Work Order Dashboard</h1>
            <p className="text-gray-400">Comprehensive overview of maintenance operations</p>
          </div>
          <Link to={createPageUrl('WorkOrders')}>
            <button className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors">
              View All Work Orders
            </button>
          </Link>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Total Open</p>
                  <p className="text-3xl font-bold text-white">{totalOpen}</p>
                </div>
                <Wrench className="w-10 h-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Critical/High Priority</p>
                  <p className="text-3xl font-bold text-red-500">{criticalHighPriority}</p>
                </div>
                <AlertTriangle className="w-10 h-10 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Avg. Time to Complete</p>
                  <p className="text-3xl font-bold text-white">{avgTimeToComplete}</p>
                  <p className="text-xs text-gray-500">days</p>
                </div>
                <Clock className="w-10 h-10 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Completed</p>
                  <p className="text-3xl font-bold text-green-500">{statusBreakdown.completed}</p>
                </div>
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to={createPageUrl('WorkOrders?filter=overdue')}>
            <Card className="bg-[#151b23] border-[#2d3748] hover:border-red-500/30 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Overdue</p>
                    <p className="text-3xl font-bold text-red-500">{overdueWorkOrders.length}</p>
                    <p className="text-xs text-gray-500 mt-1">Past scheduled date</p>
                  </div>
                  <AlertTriangle className="w-10 h-10 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Recently Completed</p>
                  <p className="text-3xl font-bold text-emerald-500">{recentlyCompleted.length}</p>
                  <p className="text-xs text-gray-500 mt-1">Last 7 days</p>
                </div>
                <TrendingUp className="w-10 h-10 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">In Progress</p>
                  <p className="text-3xl font-bold text-amber-500">{statusBreakdown.in_progress + statusBreakdown.scheduled}</p>
                  <p className="text-xs text-gray-500 mt-1">Active work</p>
                </div>
                <Wrench className="w-10 h-10 text-amber-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white">Work Orders by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#151b23', border: '1px solid #2d3748' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="value" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white">Work Orders by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#151b23', border: '1px solid #2d3748' }}
                    labelStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Financial Overview */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              Financial Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Estimated Cost</p>
                <p className="text-2xl font-bold text-white">${totalEstimated.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Actual Cost</p>
                <p className="text-2xl font-bold text-emerald-500">${totalActual.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Variance</p>
                <p className={`text-2xl font-bold ${totalActual > totalEstimated ? 'text-red-500' : 'text-green-500'}`}>
                  {totalActual > totalEstimated ? '+' : ''}${(totalActual - totalEstimated).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Details */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader>
            <CardTitle className="text-white">Detailed Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(statusBreakdown).map(([status, count]) => (
                <div key={status} className="p-4 bg-[#1a2128] rounded-lg">
                  <p className="text-gray-400 text-xs mb-1 capitalize">{status.replace('_', ' ')}</p>
                  <p className="text-2xl font-bold text-white">{count}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Overdue Work Orders */}
        {overdueWorkOrders.length > 0 && (
          <Card className="bg-red-500/10 border-red-500/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Overdue Work Orders ({overdueWorkOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {overdueWorkOrders.slice(0, 5).map((wo) => (
                  <Link key={wo.id} to={createPageUrl(`WorkOrderDetails?id=${wo.id}`)}>
                    <div className="p-4 bg-[#151b23] rounded-lg border border-red-500/30 hover:border-red-500 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-white">{wo.title}</h4>
                        <span className="text-xs text-red-400">
                          {Math.abs(differenceInDays(new Date(wo.scheduled_date), now))} days overdue
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span className="capitalize">{wo.priority} priority</span>
                        <span>•</span>
                        <span>Scheduled: {format(new Date(wo.scheduled_date), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  </Link>
                ))}
                {overdueWorkOrders.length > 5 && (
                  <Link to={createPageUrl('WorkOrders?filter=overdue')}>
                    <Button variant="outline" className="w-full border-red-500/30 text-red-400">
                      View All {overdueWorkOrders.length} Overdue
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}