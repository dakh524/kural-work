'use client';

import React from 'react';

export function PageSkeleton({ maxWidth = 'max-w-5xl' }: { maxWidth?: string }) {
  return (
    <div className={`${maxWidth} mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1 animate-pulse`}>
      {/* Header Shimmer Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 w-full sm:w-2/3">
          <div className="w-12 h-12 rounded-xl bg-gray-200 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-3 w-28 bg-emerald-100 rounded-full" />
            <div className="h-5 w-3/4 bg-gray-200 rounded-lg" />
            <div className="h-3 w-1/2 bg-gray-100 rounded-lg" />
          </div>
        </div>
        <div className="h-9 w-32 bg-gray-200 rounded-xl shrink-0" />
      </div>

      {/* Main Content Grid Shimmer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs space-y-4">
          <div className="h-4 w-40 bg-gray-200 rounded-lg" />
          <div className="h-32 w-full bg-gray-100 rounded-xl" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-14 bg-gray-100 rounded-xl" />
            <div className="h-14 bg-gray-100 rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs space-y-4">
          <div className="h-4 w-36 bg-gray-200 rounded-lg" />
          <div className="h-24 w-full bg-gray-200/70 rounded-xl" />
          <div className="h-16 w-full bg-gray-100 rounded-xl" />
        </div>
      </div>

      {/* Secondary Row Shimmer */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs space-y-3">
        <div className="h-4 w-48 bg-gray-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="h-16 bg-gray-100 rounded-xl" />
          <div className="h-16 bg-gray-100 rounded-xl" />
          <div className="h-16 bg-gray-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
