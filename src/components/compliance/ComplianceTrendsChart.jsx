import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function ComplianceTrendsChart({ audits }) {
  const chartData = React.useMemo(() => {
    return audits
      .filter(audit => audit.status === 'completed' && audit.audit_results)
      .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))
      .map(audit => ({
        date: format(new Date(audit.created_date), 'MMM d'),
        compliance: audit.audit_results.overall_compliance_score || 0,
        passed: audit.audit_results.requirements_passed || 0,
        failed: audit.audit_results.requirements_failed || 0,
        critical: audit.audit_results.critical_issues_count || 0,
        name: audit.audit_name
      }));
  }, [audits]);

  if (chartData.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No completed audits to display trends</p>
      </div>
    );
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
          <XAxis 
            dataKey="date" 
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1a2128',
              border: '2px solid #2d3748',
              borderRadius: '8px',
              color: '#fff'
            }}
          />
          <Legend 
            wrapperStyle={{ color: '#9ca3af', fontSize: '12px' }}
          />
          <Line 
            type="monotone" 
            dataKey="compliance" 
            stroke="#10b981" 
            strokeWidth={3}
            name="Compliance Score (%)"
            dot={{ fill: '#10b981', r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="critical" 
            stroke="#ef4444" 
            strokeWidth={2}
            name="Critical Issues"
            dot={{ fill: '#ef4444', r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}