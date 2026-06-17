import React from "react";
import { motion as Motion } from "framer-motion";

const SkeletonCard = () => {
  return (
    <Motion.div
      className="h-[220px] bg-white border border-slate-200 shadow-lg rounded-3xl p-6 flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header skeleton */}
      <div className="flex items-start gap-4 mb-4 flex-1">
        <div className="h-16 w-16 bg-slate-200 rounded-2xl animate-pulse flex-shrink-0 mt-2"></div>
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-slate-200 rounded animate-pulse"></div>
          <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse"></div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="space-y-3 mb-4 flex-1">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 bg-slate-200 rounded animate-pulse"></div>
          <div className="h-4 bg-slate-200 rounded flex-1 animate-pulse"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 bg-slate-200 rounded animate-pulse"></div>
          <div className="h-4 bg-slate-200 rounded flex-1 animate-pulse"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 bg-slate-200 rounded animate-pulse"></div>
          <div className="h-4 bg-slate-200 rounded flex-1 animate-pulse"></div>
        </div>
      </div>

      {/* Buttons skeleton */}
      <div className="flex gap-3 mt-auto">
        <div className="flex-1 h-10 bg-slate-200 rounded-xl animate-pulse"></div>
        <div className="flex-1 h-10 bg-slate-200 rounded-xl animate-pulse"></div>
      </div>
    </Motion.div>
  );
};

export default SkeletonCard;
