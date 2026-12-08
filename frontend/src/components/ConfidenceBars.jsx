import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Horizontal bar chart of the model's top predictions
export default function ConfidenceBars({ predictions }) {
  const data = predictions.map((p) => ({ action: p.action, value: +(p.confidence * 100).toFixed(1) }));
  return (
    <div style={{ height: Math.max(data.length * 48, 120) }} role="img" aria-label="Confidence per predicted action">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 40, top: 0, bottom: 0 }}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis type="category" dataKey="action" width={150} tickLine={false} axisLine={false} tick={{ fontSize: 13, fill: "currentColor" }} />
          <Tooltip cursor={{ fill: "rgba(100,116,139,0.1)" }} formatter={(v) => [`${v}%`, "Confidence"]} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20} label={{ position: "right", fontSize: 12, fill: "currentColor", formatter: (v) => `${v}%` }}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === 0 ? "#4f46e5" : "#94a3b8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
