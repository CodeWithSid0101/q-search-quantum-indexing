import { Sigma } from 'lucide-react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const chartData = [
  { size: 32, classical: 32, quantum: 5.66 },
  { size: 128, classical: 128, quantum: 11.31 },
  { size: 512, classical: 512, quantum: 22.62 },
  { size: 1024, classical: 1024, quantum: 32 },
  { size: 4096, classical: 4096, quantum: 64 },
]

export default function ComplexityMetrics() {
  return (
    <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
      <p className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
        <Sigma size={15} />
        Complexity Metrics: O(N) vs O(sqrt(N))
      </p>
      <div className="h-[280px] w-full">
        <ResponsiveContainer>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="4 4" stroke="#1f2a44" />
            <XAxis dataKey="size" stroke="#98a8ce" />
            <YAxis stroke="#98a8ce" />
            <Tooltip
              contentStyle={{
                background: '#0b1327',
                border: '1px solid rgba(111, 92, 255, 0.35)',
                borderRadius: 10,
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="classical"
              stroke="#6f5cff"
              strokeWidth={2.5}
              dot={false}
              name="Classical O(N)"
            />
            <Line
              type="monotone"
              dataKey="quantum"
              stroke="#1ce5ff"
              strokeWidth={2.5}
              dot={false}
              name="Quantum O(sqrt(N))"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
