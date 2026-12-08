import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function DistributionChart({ data }) {
  return (
    <div className="h-72" role="img" aria-label="Distribution of top detected actions">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke="rgba(148,163,184,0.25)" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "currentColor" }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="action" width={140} tick={{ fontSize: 12, fill: "currentColor" }} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: "rgba(100,116,139,0.1)" }} formatter={(v) => [v, "Videos"]} />
          <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
