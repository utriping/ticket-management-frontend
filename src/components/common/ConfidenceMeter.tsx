import React from 'react';

interface ConfidenceMeterProps {
  confidence?: number;
  label?: string;
  showPercent?: boolean;
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({ 
  confidence = 0, 
  label = "AI Confidence Score",
  showPercent = true 
}) => {
  const percent = Math.round(confidence * 100);

  let barColor = "bg-rose-500 shadow-rose-500/50";
  let textColor = "text-rose-400";
  if (confidence >= 0.85) {
    barColor = "bg-emerald-500 shadow-emerald-500/50 shadow-sm";
    textColor = "text-emerald-400";
  } else if (confidence >= 0.5) {
    barColor = "bg-amber-500 shadow-amber-500/50";
    textColor = "text-amber-400";
  }

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400 font-medium">{label}</span>
        {showPercent && (
          <span className={`font-mono font-bold text-sm ${textColor}`}>
            {percent}%
          </span>
        )}
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-700/50">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
