import React from 'react';

interface SkeletonProps {
  className?: string;
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', count = 1 }) => {
  return (
    <div className="animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`bg-gray-200 dark:bg-gray-700 rounded ${className}`} />
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC = () => (
  <div className="card animate-pulse">
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4" />
    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2" />
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 5 }) => (
  <div className="card animate-pulse">
    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4 mb-3">
        {Array.from({ length: cols }).map((_, j) => (
          <div key={j} className="h-6 bg-gray-200 dark:bg-gray-700 rounded flex-1" />
        ))}
      </div>
    ))}
  </div>
);

export const DashboardCardSkeleton: React.FC = () => (
  <div className="card animate-pulse">
    <div className="flex items-center justify-between">
      <div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32" />
      </div>
      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
    </div>
  </div>
);
