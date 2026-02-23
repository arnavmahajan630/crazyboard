import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

interface TrendDatum {
  label: string
  actual: number
  forecast: number
  confidenceLow: number
  confidenceHigh: number
}

interface ConfidenceTrendChartProps {
  data: TrendDatum[]
}

export function ConfidenceTrendChart({ data }: ConfidenceTrendChartProps) {
  const low = Math.min(...data.map((item) => item.confidenceLow))
  const high = Math.max(...data.map((item) => item.confidenceHigh))

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
          <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
          <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} domain={[low - 4, high + 4]} />
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--panel))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '12px',
              color: 'hsl(var(--foreground))'
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {data.map((item) => (
            <ReferenceArea
              key={item.label}
              x1={item.label}
              x2={item.label}
              y1={item.confidenceLow}
              y2={item.confidenceHigh}
              strokeOpacity={0}
              fill="hsl(var(--primary) / 0.1)"
            />
          ))}
          <Line type="monotone" dataKey="actual" stroke="hsl(var(--success))" strokeWidth={2} dot={false} />
          <Line
            type="monotone"
            dataKey="forecast"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
