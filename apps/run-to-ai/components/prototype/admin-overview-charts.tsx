'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { categories } from '@/lib/prototype-data'

const trendData = [
  { month: '1月', added: 18, views: 42 },
  { month: '2月', added: 24, views: 51 },
  { month: '3月', added: 21, views: 49 },
  { month: '4月', added: 32, views: 63 },
  { month: '5月', added: 28, views: 72 },
  { month: '6月', added: 41, views: 86 },
  { month: '7月', added: 38, views: 79 },
  { month: '8月', added: 46, views: 94 },
  { month: '9月', added: 52, views: 108 },
  { month: '10月', added: 49, views: 121 },
  { month: '11月', added: 58, views: 133 },
  { month: '12月', added: 64, views: 149 },
]

const trendConfig = {
  added: { label: '新增工具', color: 'var(--chart-1)' },
  views: { label: '访问量(千)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const catData = categories
  .map((c) => ({ name: c.name.replace(/^AI ?/, ''), count: c.count }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 8)

const catConfig = {
  count: { label: '工具数', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function AdminOverviewCharts() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">收录与访问趋势</h2>
            <p className="text-xs text-muted-foreground">近 12 个月</p>
          </div>
        </div>
        <ChartContainer config={trendConfig} className="mt-4 h-[260px] w-full">
          <AreaChart data={trendData} margin={{ left: -16, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="fillAdded" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-added)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-added)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillViews" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-views)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-views)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <YAxis tickLine={false} axisLine={false} width={36} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              dataKey="views"
              type="monotone"
              stroke="var(--color-views)"
              fill="url(#fillViews)"
              strokeWidth={2}
            />
            <Area
              dataKey="added"
              type="monotone"
              stroke="var(--color-added)"
              fill="url(#fillAdded)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </Card>

      <Card className="p-5">
        <div>
          <h2 className="text-base font-semibold text-foreground">分类工具分布</h2>
          <p className="text-xs text-muted-foreground">各分类收录数量 Top 8</p>
        </div>
        <ChartContainer config={catConfig} className="mt-4 h-[260px] w-full">
          <BarChart data={catData} margin={{ left: -16, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={11}
              interval={0}
            />
            <YAxis tickLine={false} axisLine={false} width={36} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </Card>
    </div>
  )
}
