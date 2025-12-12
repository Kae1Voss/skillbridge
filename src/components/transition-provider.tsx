"use client";

import React, { createContext, useContext, useState } from "react";
import { WarpTransition } from "@/components/ui/warp-transition";
import { AnimatePresence } from "framer-motion";

interface TransitionContextType {
  startWarp: () => void;
  endWarp: () => void;
  isWarping: boolean;
}

const TransitionContext = createContext<TransitionContextType | undefined>(undefined);

export const TransitionProvider = ({ children }: { children: React.ReactNode }) => {
  const [isWarping, setIsWarping] = useState(false);

  const startWarp = () => setIsWarping(true);
  const endWarp = () => setIsWarping(false);

  return (
    <TransitionContext.Provider value={{ startWarp, endWarp, isWarping }}>
      {children}
      <AnimatePresence>
        {isWarping && <WarpTransition key="warp-transition" />}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
};

export const useTransition = () => {
  const context = useContext(TransitionContext);
  if (context === undefined) {
    throw new Error("useTransition must be used within a TransitionProvider");
  }
  return context;
};
