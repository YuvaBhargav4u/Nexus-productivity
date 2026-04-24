import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { useEffect } from "react";
import { useFeatureLog } from "../hooks/useFeatureLog";

const data = [
  { name: 'Mon', uv: 400, pv: 2400, amt: 2400 },
  { name: 'Tue', uv: 300, pv: 1398, amt: 2210 },
  { name: 'Wed', uv: 200, pv: 9800, amt: 2290 },
  { name: 'Thu', uv: 278, pv: 3908, amt: 2000 },
  { name: 'Fri', uv: 189, pv: 4800, amt: 2181 },
];

export default function HeavyChart() {
  const logFeature = useFeatureLog();

  useEffect(() => {
    logFeature("heavy-chart-view");
    // Memory cleanup example
    const interval = setInterval(() => {
        // simulate some background update
    }, 1000);

    return () => clearInterval(interval);
  }, [logFeature]);

  return (
    <div className="bg-white/5 p-4 rounded-xl border border-white/10 glass-panel">
        <h3 className="text-lg text-nexus-blue mb-4">Analytics Chart</h3>
        <LineChart width={600} height={300} data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <Line type="monotone" dataKey="uv" stroke="#4f46e5" />
            <CartesianGrid stroke="#ccc" strokeDasharray="5 5" opacity={0.2} />
            <XAxis dataKey="name" stroke="#a1a1aa" />
            <YAxis stroke="#a1a1aa" />
            <Tooltip />
        </LineChart>
    </div>
  );
}
