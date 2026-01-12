import React from 'react';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function FuzzyMatchScoreBar({ score, showLabel = true, size = 'default' }) {
  const percentage = Math.round(score * 100);
  
  const getConfig = () => {
    if (percentage >= 80) {
      return {
        color: 'bg-emerald-500',
        bgColor: 'bg-emerald-500/20',
        textColor: 'text-emerald-400',
        icon: CheckCircle2,
        label: 'High Confidence'
      };
    }
    if (percentage >= 60) {
      return {
        color: 'bg-amber-500',
        bgColor: 'bg-amber-500/20',
        textColor: 'text-amber-400',
        icon: AlertTriangle,
        label: 'Medium Confidence'
      };
    }
    return {
      color: 'bg-red-500',
      bgColor: 'bg-red-500/20',
      textColor: 'text-red-400',
      icon: AlertTriangle,
      label: 'Low Confidence'
    };
  };

  const config = getConfig();
  const Icon = config.icon;
  const barHeight = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm' : 'text-xs';

  return (
    <div className="space-y-1">
      {showLabel && (
        <div className="flex items-center justify-between">
          <Badge className={`${config.bgColor} ${config.textColor} flex items-center gap-1 ${textSize}`}>
            <Icon className="w-3 h-3" />
            {config.label}
          </Badge>
          <span className={`${textSize} font-semibold ${config.textColor}`}>
            {percentage}%
          </span>
        </div>
      )}
      <div className={`w-full ${barHeight} bg-[#1a2128] rounded-full overflow-hidden`}>
        <div
          className={`${config.color} ${barHeight} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}