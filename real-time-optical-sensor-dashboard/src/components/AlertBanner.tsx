import React, { useState, useEffect } from "react";
import { AlertTriangle, Clock, XCircle, ShieldCheck } from "lucide-react";

interface AlertLog {
  id: string;
  timestamp: string;
  value: number;
  type: "SPIKE" | "DROP";
}

interface AlertBannerProps {
  currentValue: number | null;
}

export default function AlertBanner({ currentValue }: AlertBannerProps) {
  const [alertHistory, setAlertHistory] = useState<AlertLog[]>([]);

  const isTooLow = currentValue !== null && currentValue < 42.0;
  const isTooHigh = currentValue !== null && currentValue > 58.0;
  const isAlertActive = isTooLow || isTooHigh;

  // Track and log alert history
  useEffect(() => {
    if (currentValue !== null) {
      if (currentValue < 42.0) {
        const newAlert: AlertLog = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          value: currentValue,
          type: "DROP",
        };
        // Add to history and prevent overflow (keep last 5)
        setAlertHistory((prev) => [newAlert, ...prev].slice(0, 5));
      } else if (currentValue > 58.0) {
        const newAlert: AlertLog = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          value: currentValue,
          type: "SPIKE",
        };
        setAlertHistory((prev) => [newAlert, ...prev].slice(0, 5));
      }
    }
  }, [currentValue]);

  return (
    <div className="space-y-4 z-10" id="alert-system">
      {/* Active Alert Banner styled as a glowing footer block/alert box */}
      {isAlertActive ? (
        <div className="relative overflow-hidden rounded-xl bg-rose-500/5 border border-rose-500/20 p-5 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          {/* Background alert pulse glow */}
          <div className="absolute top-0 right-0 h-16 w-16 rounded-full bg-rose-500/5 blur-lg animate-pulse pointer-events-none"></div>
          
          <div className="flex items-start gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-bounce">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                Operational Status: Critical Alert
              </span>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                OPT-LASER-001 has breached safety bounds (42.0 mW - 58.0 mW). Thermal or transient path blockages detected.
              </p>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-[9px] uppercase text-slate-500 tracking-widest mb-1 font-mono">Breach Type</div>
              <div className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                {isTooLow ? "UNDER CRITICAL" : "OVER CRITICAL"}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                Operational Status: Nominal
              </span>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                Continuous laser power output in spec. Optical path unobstructed. No anomalies detected within active cycles.
              </p>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-[9px] uppercase text-slate-500 tracking-widest mb-1 font-mono">Beam State</div>
              <div className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                NOMINAL
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert Log History Card (Immersive Terminal Style) */}
      <div className="rounded-xl border border-white/5 bg-[#0b0e14] p-5 shadow-2xl">
        <h4 className="flex items-center gap-2 text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase mb-4">
          <Clock className="h-3.5 w-3.5 text-cyan-500" /> Real-time Anomaly Event Log
        </h4>
        <div className="space-y-2.5">
          {alertHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <p className="text-[10px] font-mono text-slate-600 leading-normal">
                No telemetry violations recorded during this monitoring session.
              </p>
            </div>
          ) : (
            alertHistory.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between border-b border-white/5 pb-2.5 text-xs font-mono last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-2">
                  <XCircle className="h-3.5 w-3.5 text-rose-500/80" />
                  <span className="text-slate-500">[{log.timestamp}]</span>
                  <span className="font-semibold text-rose-400/90 text-[10px]">
                    {log.type === "DROP" ? "CRITICAL_LOW" : "CRITICAL_HIGH"}
                  </span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  Value:{" "}
                  <span className="font-semibold text-white">
                    {log.value.toFixed(2)} mW
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
