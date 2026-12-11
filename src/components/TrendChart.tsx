import React, { useId } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatDate, formatDateFull } from "../lib/dates"
import { fmt } from "../lib/numbers"
import type { TrendPoint } from "../types"

/** Gráfico de evolução (peso ou uma medida). Recebe os pontos em ordem crescente de data. */
export default function TrendChart({
  data,
  unit,
  label,
  height = 240,
}: {
  data: TrendPoint[]
  unit: string
  label: string
  height?: number
}) {
  const gradientId = "trend-" + useId().replace(/:/g, "")
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => formatDate(d, true)}
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            axisLine={false}
            tickLine={false}
            minTickGap={16}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            axisLine={false}
            tickLine={false}
            width={44}
            allowDecimals={false}
            domain={[(min: number) => Math.floor(min - 1), (max: number) => Math.ceil(max + 1)]}
          />
          <Tooltip
            cursor={{ stroke: "#06b6d4", strokeOpacity: 0.3 }}
            contentStyle={{
              background: "var(--tooltip-bg)",
              border: "1px solid var(--tooltip-border)",
              borderRadius: 14,
              color: "var(--tooltip-text)",
              boxShadow: "0 10px 30px rgba(0,0,0,.15)",
            }}
            labelStyle={{ color: "var(--chart-axis)", fontSize: 12 }}
            itemStyle={{ color: "var(--tooltip-text)", fontWeight: 700 }}
            labelFormatter={(d: any) => formatDateFull(String(d))}
            formatter={(v: any) => [`${fmt(Number(v))} ${unit}`, label]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#06b6d4"
            strokeWidth={3}
            fill={`url(#${gradientId})`}
            dot={{ r: 3.5, fill: "#06b6d4", stroke: "var(--chart-dot-ring)", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "#06b6d4", stroke: "var(--chart-dot-ring)", strokeWidth: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
