"use client";

import { AlertTriangle } from "lucide-react";

export const DisclaimerBanner = () => {
  return (
    <div className="fixed top-0 left-0 w-full h-10 bg-amber-950/30 backdrop-blur-md border-b border-amber-500/20 text-amber-500 flex items-center justify-center z-[100] px-4">
      <div className="flex items-center gap-2 text-xs md:text-sm font-medium animate-pulse">
        <AlertTriangle className="w-4 h-4" />
        <span>
          <span className="font-bold">DISCLAIMER:</span> This platform is in a validation/testing phase. Data displayed is not accurate or predictive of future outcomes.
        </span>
      </div>
    </div>
  );
};
