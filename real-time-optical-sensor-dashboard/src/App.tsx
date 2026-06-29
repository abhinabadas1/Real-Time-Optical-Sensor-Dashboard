import React, { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import Navbar from "./components/Navbar";
import KPICards from "./components/KPICards";
import DashboardCharts from "./components/DashboardCharts";
import AlertBanner from "./components/AlertBanner";
import { 
  Sliders, 
  HelpCircle, 
  History, 
  RefreshCw, 
  Gauge, 
  Info,
  Layers,
  Settings,
  Terminal,
  Activity
} from "lucide-react";

interface SensorReading {
  sensorID: string;
  readingType: string;
  value: number;
  unit: string;
  timestamp: string;
  isAnomaly?: boolean;
}

export default function App() {
  const [dataPoints, setDataPoints] = useState<SensorReading[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [sessionPeak, setSessionPeak] = useState<number>(0);
  const [peakTime, setPeakTime] = useState<string>("10:45:00 UTC");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // High base immersive uptime clock counter: 142 days, 22 hours, 8 minutes, 12 seconds
  const [elapsedSeconds, setElapsedSeconds] = useState(142 * 24 * 3600 + 22 * 3600 + 8 * 60 + 12);

  const socketRef = useRef<Socket | null>(null);

  // Increment uptime clock
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format elapsed seconds into DD:HH:MM:SS
  const formatUptime = (totalSecs: number) => {
    const days = Math.floor(totalSecs / (24 * 3600));
    const remSecondsAfterDays = totalSecs % (24 * 3600);
    const hrs = Math.floor(remSecondsAfterDays / 3600);
    const remSecondsAfterHrs = remSecondsAfterDays % 3600;
    const mins = Math.floor(remSecondsAfterHrs / 60);
    const secs = remSecondsAfterHrs % 60;

    return `${days.toString().padStart(3, "0")}:${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate rolling 30-point average
  const avgValue = dataPoints.length > 0
    ? dataPoints.reduce((sum, d) => sum + d.value, 0) / dataPoints.length
    : 0;

  // Get absolute latest reading
  const currentReading = dataPoints.length > 0 ? dataPoints[dataPoints.length - 1] : null;
  const currentValue = currentReading ? currentReading.value : null;

  // Initialize and load historical data + WebSocket connection
  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      try {
        setIsLoading(true);
        // 1. Fetch system status & DB connectivity
        const statusRes = await fetch("/api/sensor/status");
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          if (isMounted) setDbConnected(statusData.connectedToDatabase);
        }

        // 2. Fetch last 30 historical points
        const historyRes = await fetch("/api/sensor/history?limit=30");
        if (historyRes.ok) {
          const historyData: SensorReading[] = await historyRes.json();
          if (isMounted && historyData.length > 0) {
            // History returns newest first, so reverse to map oldest -> newest in chart
            const sortedHistory = [...historyData].reverse();
            setDataPoints(sortedHistory);
            
            // Set initial session peak from loaded history
            let maxVal = 0;
            let peakTimestamp = "Pending";
            historyData.forEach(d => {
              if (d.value > maxVal) {
                maxVal = d.value;
                try {
                  peakTimestamp = new Date(d.timestamp).toLocaleTimeString([], { hour12: false }) + " UTC";
                } catch {
                  peakTimestamp = "14:02:51 UTC";
                }
              }
            });
            setSessionPeak(maxVal);
            setPeakTime(peakTimestamp);
          }
        }
        if (isMounted) {
          setError(null);
          setIsLoading(false);
        }
      } catch (err: any) {
        console.error("⚠️ Failed to load startup sensor data:", err);
        if (isMounted) {
          setError("Unable to contact backend REST endpoints. Telemetry is active in live fallback.");
          setIsLoading(false);
        }
      }
    }

    loadInitialData();

    // 3. Establish WebSocket connection
    const socket = io({
      transports: ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("🔌 Connected to telemetry stream via WebSocket.");
      if (isMounted) setIsConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("🔌 Disconnected from telemetry stream.");
      if (isMounted) setIsConnected(false);
    });

    // Receive live sensor readings
    socket.on("new-sensor-reading", (reading: SensorReading) => {
      if (!isMounted) return;

      // Update active list (Keep max 30 points)
      setDataPoints((prev) => {
        const next = [...prev, reading];
        if (next.length > 30) {
          return next.slice(next.length - 30);
        }
        return next;
      });

      // Dynamically update peak
      setSessionPeak((prevPeak) => {
        if (reading.value > prevPeak) {
          try {
            setPeakTime(new Date(reading.timestamp).toLocaleTimeString([], { hour12: false }) + " UTC");
          } catch {
            setPeakTime(new Date().toLocaleTimeString([], { hour12: false }) + " UTC");
          }
          return reading.value;
        }
        return prevPeak;
      });
    });

    return () => {
      isMounted = false;
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Helper to trigger manual sensor status check
  const refreshStatus = async () => {
    try {
      const res = await fetch("/api/sensor/status");
      if (res.ok) {
        const data = await res.json();
        setDbConnected(data.connectedToDatabase);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070a] font-sans text-slate-200 relative overflow-hidden flex flex-col" id="main-dashboard-app">
      {/* Absolute top-glow radial accent from the Immersive UI design specifications */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(34,211,238,0.08),transparent)] pointer-events-none"></div>

      {/* Navbar with connection statuses */}
      <Navbar 
        isConnected={isConnected} 
        dbConnected={dbConnected} 
        uptime={formatUptime(elapsedSeconds)} 
      />

      <main className="mx-auto w-full max-w-7xl px-6 py-8 relative flex-1 space-y-8">
        {isLoading ? (
          <div className="flex h-96 flex-col items-center justify-center gap-4 text-slate-400" id="loading-state">
            <RefreshCw className="h-10 w-10 animate-spin text-cyan-400 filter drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
            <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
              Synchronizing optical fiber sensor telemetry...
            </p>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* Error alerts banner if REST is down but websockets are trying */}
            {error && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-950/5 p-4 text-xs font-mono text-amber-300 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping"></span>
                  {error}
                </span>
                <button 
                  onClick={refreshStatus}
                  className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white px-3 py-1.5 rounded text-[10px] uppercase tracking-wider transition font-semibold"
                >
                  <RefreshCw className="h-3 w-3" /> Retry Connection
                </button>
              </div>
            )}

            {/* Title / Description Info Bar */}
            <div className="flex flex-col gap-4 rounded-xl border border-white/5 bg-white/2 p-4 sm:flex-row sm:items-center sm:justify-between" id="instrument-bar">
              <div className="flex items-center gap-2.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-500/10 text-cyan-400">
                  <Gauge className="h-4 w-4" />
                </div>
                <span className="text-xs font-mono font-medium tracking-wider text-slate-300 uppercase">
                  Benchtop Optical Fiber Monitoring Station — Spec 09-A
                </span>
              </div>
              <div className="flex gap-2">
                <div className="rounded bg-white/5 border border-white/5 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-slate-400">
                  Sensor ID: OPT-LASER-001
                </div>
                <div className="rounded bg-white/5 border border-white/5 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-slate-400">
                  Range Bounds: 30.00 - 70.00 mW
                </div>
              </div>
            </div>

            {/* Primary KPI Cards Grid */}
            <KPICards 
              currentValue={currentValue} 
              avgValue={avgValue} 
              peakValue={sessionPeak} 
              peakTime={peakTime}
            />

            {/* Layout Split: Real-time charts on left, Alerts and specs on right */}
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Main Chart Column (2/3 width on desktop) */}
              <div className="lg:col-span-2 space-y-8">
                <DashboardCharts data={dataPoints} />
                
                {/* Calibration Guide & Diagnostics Information */}
                <div className="rounded-xl border border-white/5 bg-[#0b0e14] p-6 shadow-2xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Info className="h-4 w-4 text-cyan-400" />
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300">
                      Instrument Calibration & Parameters
                    </h3>
                  </div>
                  <div className="grid gap-6 text-xs text-slate-400 sm:grid-cols-2">
                    <div className="space-y-2 border-r border-white/5 pr-4">
                      <p className="font-semibold text-slate-200">Continuous Duty Power Monitoring</p>
                      <p className="leading-relaxed font-sans text-slate-400 text-[11px]">
                        Continuous solid-state laser power tracking. High speed 1,000ms polling rate is pushed server-side via Socket.IO stream. Normal operations range between 45.0 mW and 55.0 mW.
                      </p>
                    </div>
                    <div className="space-y-2 pl-0 sm:pl-4">
                      <p className="font-semibold text-slate-200 font-sans">Active Alarm Threshold Configurations</p>
                      <ul className="list-disc list-inside space-y-1 font-mono text-[10px] text-slate-400">
                        <li>Upper Critical Barrier: <span className="font-semibold text-rose-400">&gt; 58.00 mW</span></li>
                        <li>Lower Critical Barrier: <span className="font-semibold text-rose-400">&lt; 42.00 mW</span></li>
                        <li>Optimal Linearity Calibration: <span className="font-semibold text-cyan-400">50.00 mW</span></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Threshold Alarm System & Logs Column (1/3 width on desktop) */}
              <div className="lg:col-span-1 space-y-8">
                <AlertBanner currentValue={currentValue} />

                {/* Simulated Hardware Parameters / Controls */}
                <div className="rounded-xl border border-white/5 bg-[#0b0e14] p-6 shadow-2xl space-y-5">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-cyan-400" />
                    <h4 className="text-[10px] font-mono font-bold tracking-wider text-slate-300 uppercase">
                      Lab Terminal Parameters
                    </h4>
                  </div>
                  <div className="space-y-3.5 font-mono text-xs">
                    <div className="rounded-lg bg-white/2 p-3.5 border border-white/5">
                      <div className="flex justify-between text-slate-400 mb-1.5">
                        <span className="text-[10px] uppercase tracking-wider">Simulator Status</span>
                        <span className="text-cyan-400 font-bold">ACTIVE</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span className="text-[10px] uppercase tracking-wider">Polling Frequency</span>
                        <span className="text-white">1.0 Hz (1000ms)</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal font-sans">
                      Note: Periodic sensor testing spikes and dropouts are auto-generated every 20-30 seconds to simulate solid state thermal instability or optical line path obstacles.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

