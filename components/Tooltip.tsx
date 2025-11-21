import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  content: string;
  children?: React.ReactNode;
  icon?: boolean;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, icon = false }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="cursor-help inline-flex items-center"
      >
        {children || (icon && <HelpCircle size={14} className="text-core-grey/60 hover:text-strategic-light transition-colors" />)}
      </div>
      {isVisible && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-core-navy border border-strategic-blue/40 rounded-lg shadow-glow text-xs text-white whitespace-nowrap animate-fade-in pointer-events-none">
          {content}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-px">
            <div className="border-4 border-transparent border-t-core-navy"></div>
          </div>
        </div>
      )}
    </div>
  );
};
