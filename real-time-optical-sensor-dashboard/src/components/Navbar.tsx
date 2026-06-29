import React from "react";
import { Radio, ShieldCheck, ShieldAlert, Cpu } from "lucide-react";

interface NavbarProps {
  isConnected: boolean;
  dbConnected: boolean;
  uptime: string;
}

export default function Navbar({ isConnected, dbConnected, uptime }: NavbarProps) {
  return (
    <header className="relative flex flex-col justify-between gap-4 border-b border-white/5 bg-[#05070a] px-6 py-5 sm:flex-row sm:items-end z-10" id="navbar">
      {/* Laser Brand Title & Subtitle */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
              isConnected ? "animate-ping bg-cyan-400" : "bg-rose-500"
            }`}></span>
            <span className={`relative inline-flex h-2 w-2 rounded-full ${
              isConnected ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]" : "bg-rose-500"
            }`}></span>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-cyan-500">
            {isConnected ? "SYSTEM LIVE" : "TELEMETRY LINK DOWN"}
          </span>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-white">
          OPT-LASER-<span className="font-semibold">001</span>
        </h1>
        <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
          Optical Sensing & Power Monitoring Interface
        </p>
      </div>

      {/* Connection status badges & Session Uptime clock */}
      <div className="flex flex-wrap items-center gap-4 sm:text-right font-mono text-xs">
        {/* Database & Socket Integrations */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* DB Indicator */}
          <div className="flex items-center gap-1.5 rounded-md bg-white/5 border border-white/5 px-2.5 py-1 text-[10px] tracking-wider text-slate-400 uppercase">
            <span className="text-slate-500">DB:</span>
            {dbConnected ? (
              <span className="font-bold text-emerald-400">ACTIVE</span>
            ) : (
              <span className="font-bold text-amber-400">MOCK CACHE</span>
            )}
          </div>

          {/* Socket.IO Indicator */}
          <div className="flex items-center gap-1.5 rounded-md bg-white/5 border border-white/5 px-2.5 py-1 text-[10px] tracking-wider text-slate-400 uppercase">
            <span className="text-slate-500">WS:</span>
            {isConnected ? (
              <span className="font-bold text-cyan-400 animate-pulse">1HZ</span>
            ) : (
              <span className="font-bold text-rose-500">OFFLINE</span>
            )}
          </div>
        </div>

        {/* Dynamic Running Uptime Clock */}
        <div className="border-l border-white/10 pl-4 text-left sm:text-right">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-0.5">Uptime</div>
          <div className="font-mono text-xl font-medium text-slate-300 tracking-wider">
            {uptime}
          </div>
        </div>
      </div>
    </header>
  );
}

