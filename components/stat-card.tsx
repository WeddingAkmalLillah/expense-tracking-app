'use client'

import { TrendingDown, BarChart3, AlertCircle, Grid } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  icon: 'TrendingDown' | 'BarChart3' | 'AlertCircle' | 'Grid'
  color: string
}

export function StatCard({ title, value, icon, color }: StatCardProps) {
  const iconMap = {
    TrendingDown: <TrendingDown className="w-6 h-6" />,
    BarChart3: <BarChart3 className="w-6 h-6" />,
    AlertCircle: <AlertCircle className="w-6 h-6" />,
    Grid: <Grid className="w-6 h-6" />,
  }

  return (
    <div className={`bg-gradient-to-br ${color} rounded-lg p-6 text-white shadow-lg hover:shadow-xl transition-shadow`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm opacity-90 mb-2">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <div className="opacity-80">{iconMap[icon]}</div>
      </div>
    </div>
  )
}
