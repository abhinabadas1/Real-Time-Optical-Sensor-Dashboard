import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

interface SensorReading {
  sensorID: string;
  readingType: string;
  value: number;
  unit: string;
  timestamp: string;
  isAnomaly?: boolean;
}

interface DashboardChartsProps {
  data: SensorReading[];
}

export default function DashboardCharts({ data }: DashboardChartsProps) {
  const [timeWindow, setTimeWindow] = useState<"1M" | "5M" | "1H">("1M");

  // Format the data for the chart by extracting local HH:MM:SS string
  const chartData = [...data].reverse().map((item) => {
    try {
      const date = new Date(item.timestamp);
      const timeStr = date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      return {
        ...item,
        timeFormatted: timeStr,
      };
    } catch (e) {
      return {
        ...item,
        timeFormatted: item.timestamp,
      };
    }
  });

  return (
    <div className="flex flex-col bg-[#0b0e14] border border-white/5 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl" id="dashboard-chart-container">
      {/* Background radial highlight for the chart container */}
      <div className="absolute top-0 left-0 h-40 w-40 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none"></div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center mb-6 z-10">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <h3 className="text-sm font-medium text-slate-300">Power Output Timeline</h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Main Beam</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-slate-700"></div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Baseline</span>
            </div>
          </div>
        </div>

        {/* Dynamic Window Selection buttons to match design mockup */}
        <div className="flex gap-1.5 self-start sm:self-auto font-mono">
          {(["1M", "5M", "1H"] as const).map((window) => (
            <button
              key={window}
              onClick={() => setTimeWindow(window)}
              className={`px-3 py-1 text-[10px] uppercase tracking-wider rounded-md transition-all duration-200 ${
                timeWindow === window
                  ? "bg-white/10 text-white font-semibold ring-1 ring-white/10"
                  : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
              }`}
            >
              {window}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[300px] w-full relative z-10" id="real-time-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
          >
            <defs>
              {/* Elegant glow fill matching design mockup */}
              <linearGradient id="chartGlowGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#121824" vertical={false} />
            <XAxis
              dataKey="timeFormatted"
              stroke="#475569"
              fontSize={10}
              fontFamily="monospace"
              tickLine={false}
              axisLine={{ stroke: "#1e293b" }}
            />
            <YAxis
              domain={[35, 65]}
              stroke="#475569"
              fontSize={10}
              fontFamily="monospace"
              tickLine={false}
              axisLine={{ stroke: "#1e293b" }}
              unit=" mW"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#05070a",
                borderColor: "rgba(255,255,255,0.08)",
                borderRadius: "0.75rem",
                color: "#e2e8f0",
                fontFamily: "monospace",
                fontSize: "12px",
                backdropFilter: "blur(12px)"
              }}
              labelStyle={{ color: "#64748b", fontWeight: "bold" }}
              itemStyle={{ color: "#22d3ee" }}
            />
            {/* Lower critical threshold at 42.0 mW */}
            <ReferenceLine
              y={42.0}
              stroke="#f43f5e"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              label={{
                value: "CRITICAL LOW (42 mW)",
                position: "insideBottomRight",
                fill: "#f43f5e",
                fontSize: 9,
                fontFamily: "monospace",
                opacity: 0.8
              }}
            />
            {/* Upper critical threshold at 58.0 mW */}
            <ReferenceLine
              y={58.0}
              stroke="#f43f5e"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              label={{
                value: "CRITICAL HIGH (58 mW)",
                position: "insideTopRight",
                fill: "#f43f5e",
                fontSize: 9,
                fontFamily: "monospace",
                opacity: 0.8
              }}
            />
            {/* Ambient baseline line at 50mW */}
            <ReferenceLine
              y={50.0}
              stroke="#334155"
              strokeDasharray="2 2"
              strokeOpacity={0.4}
            />
            {/* The main glowing area waveform */}
            <Area
              type="monotone"
              dataKey="value"
              name="Intensity"
              stroke="#22d3ee"
              strokeWidth={2.5}
              fill="url(#chartGlowGradient)"
              dot={(props) => {
                const { cx, cy, payload } = props;
                const isOutOfBound = payload.value < 42.0 || payload.value > 58.0;
                if (payload.isAnomaly || isOutOfBound) {
                  return (
                    <g key={payload.timestamp}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill="#f43f5e"
                        stroke="#05070a"
                        strokeWidth={1.5}
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={12}
                        fill="#f43f5e"
                        fillOpacity={0.15}
                        className="animate-ping"
                      />
                    </g>
                  );
                }
                return null;
              }}
              activeDot={{ r: 5, fill: "#22d3ee", stroke: "#05070a", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
