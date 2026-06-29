import React from "react";
import { Zap, Activity, Flame, AlertTriangle } from "lucide-react";

interface KPICardsProps {
  currentValue: number | null;
  avgValue: number;
  peakValue: number;
  peakTime?: string;
}

export default function KPICards({ currentValue, avgValue, peakValue, peakTime }: KPICardsProps) {
  // Check if current reading is in anomaly state
  const isTooLow = currentValue !== null && currentValue < 42.0;
  const isTooHigh = currentValue !== null && currentValue > 58.0;
  const isCritical = isTooLow || isTooHigh;

  // Compute variance of average against the target baseline of 50.0 mW
  const variancePercent = ((avgValue - 50.0) / 50.0) * 100;
  const varianceSign = variancePercent >= 0 ? "+" : "";
  const isVarianceOptimal = Math.abs(variancePercent) < 5.0;

  // Calculate percentage fill for progress bar (laser max is 100)
  const powerPercentage = currentValue !== null ? Math.min(100, Math.max(0, currentValue)) : 0;

  return (
    <div className="grid gap-6 sm:grid-cols-3 z-10" id="kpi-cards">
      {/* Current Intensity Reading Card with Glassmorphism and Laser Gauge */}
      <div className={`relative overflow-hidden bg-white/5 border rounded-xl p-5 backdrop-blur-md transition-all duration-300 ${
        isCritical 
          ? "border-rose-500/40 shadow-[0_0_15px_rgba(239,68,68,0.15)] bg-rose-950/5" 
          : "border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-cyan-500/20"
      }`}>
        {/* Glow behind the icon/value */}
        <div className={`absolute top-0 right-0 h-20 w-20 rounded-full blur-xl opacity-10 pointer-events-none ${
          isCritical ? "bg-rose-500" : "bg-cyan-500"
        }`}></div>

        <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-3 font-mono font-medium">
          Current Intensity
        </div>
        <div className="flex items-baseline gap-2">
          <span className={`text-4xl font-mono font-semibold tracking-tight transition-colors ${
            isCritical ? "text-rose-400" : "text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.05)]"
          }`}>
            {currentValue !== null ? currentValue.toFixed(2) : "0.00"}
          </span>
          <span className="text-slate-500 font-light text-sm">mW</span>
        </div>

        {/* Laser Intensity Percent Bar */}
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isCritical ? "bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.6)]"
              }`}
              style={{ width: `${powerPercentage}%` }}
            ></div>
          </div>
          <span className={`text-[10px] font-mono ${isCritical ? "text-rose-400 font-bold" : "text-slate-500"}`}>
            {Math.round(powerPercentage)}%
          </span>
        </div>
      </div>

      {/* Session Average Card */}
      <div className="relative overflow-hidden bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-white/20 transition-all duration-300">
        <div className="absolute top-0 right-0 h-20 w-20 rounded-full bg-emerald-500 blur-xl opacity-5 pointer-events-none"></div>
        <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-3 font-mono font-medium">
          Session Average
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-mono font-semibold text-white tracking-tight">
            {avgValue.toFixed(2)}
          </span>
          <span className="text-slate-500 font-light text-sm">mW</span>
        </div>
        <div className="mt-4 text-[10px] text-slate-500 font-mono flex items-center justify-between">
          <span>Target baseline variance:</span>
          <span className={`font-semibold px-1.5 py-0.5 rounded ${
            isVarianceOptimal ? "text-emerald-400 bg-emerald-500/5" : "text-amber-400 bg-amber-500/5"
          }`}>
            {varianceSign}{variancePercent.toFixed(1)}% {isVarianceOptimal ? "Nominal" : "Fluctuating"}
          </span>
        </div>
      </div>

      {/* Peak Recording Card */}
      <div className="relative overflow-hidden bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-amber-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 h-20 w-20 rounded-full bg-amber-500 blur-xl opacity-5 pointer-events-none"></div>
        <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-3 font-mono font-medium">
          Peak Recording
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-mono font-semibold text-amber-400 tracking-tight">
            {peakValue.toFixed(2)}
          </span>
          <span className="text-slate-500 font-light text-sm">mW</span>
        </div>
        <div className="mt-4 text-[10px] text-slate-500 font-mono flex items-center justify-between">
          <span>Last registered peak:</span>
          <span className="text-slate-300 font-mono">
            {peakTime || "14:02:51 UTC"}
          </span>
        </div>
      </div>
    </div>
  );
}
