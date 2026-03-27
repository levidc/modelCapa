import React from 'react';
import { Star } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';

export interface ModelCardProps {
  title: string;
  description: string;
  tags: string[];
  badges: Array<{ text: string; type: 'purple' | 'green' | 'orange' }>;
  stats: Array<{ label: string; value: string }>;
  rating: number;
  icon?: React.ReactNode;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  title,
  description,
  tags,
  badges,
  stats,
  rating,
  icon,
}) => {
  return (
    <div className="group relative bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 p-5 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="h-10 w-10 rounded-lg bg-accent-purple/10 flex items-center justify-center text-accent-purple shrink-0 mr-3">
          {icon || <div className="h-6 w-6 rounded bg-accent-purple" />}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-gray-900 leading-tight truncate pr-2">
            {title}
          </h3>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {badges.map((badge, idx) => (
            <span
              key={idx}
              className={cn(
                "px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap",
                badge.type === 'purple' && "bg-accent-purple/10 text-accent-purple",
                badge.type === 'green' && "bg-accent-green/10 text-accent-green",
                badge.type === 'orange' && "bg-accent-orange/10 text-accent-orange"
              )}
            >
              {badge.text}
            </span>
          ))}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed h-9">
        {description}
      </p>

      {/* Stats Bar */}
      <div className="bg-gray-50 rounded-lg py-3 px-4 mb-4 flex justify-between items-center">
        {stats.map((stat, idx) => (
          <div key={idx} className="flex flex-col items-center flex-1 border-r last:border-0 border-gray-200">
            <span className="text-[10px] text-gray-400 mb-1">{stat.label}</span>
            <span className="text-sm font-bold text-gray-900">{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-5 mt-auto">
        {tags.map((tag, idx) => (
          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-500 text-[10px] rounded-sm">
            {tag}
          </span>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center text-accent-orange font-bold text-sm">
          <Star className="h-4 w-4 fill-current mr-1" />
          <span>{rating.toFixed(1)}</span>
          <span className="text-gray-300 ml-1 font-normal text-xs">/ 5.0</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" className="h-8 px-3 rounded-full bg-blue-50 text-primary hover:bg-blue-100 text-xs font-medium border-none">
            领取下载
          </Button>
          <Button size="sm" className="h-8 px-3 rounded-full bg-primary hover:bg-primary/90 text-white shadow-md shadow-blue-500/20 text-xs font-medium border-none">
            立即体验
          </Button>
        </div>
      </div>
    </div>
  );
};
