'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Plus, Settings } from 'lucide-react'
import Link from 'next/link'

export function DashboardHeader() {
  const router = useRouter()
  const today = new Date()

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Expense Tracker
        </h1>
        <p className="text-gray-600 mt-2">
          {today.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>
      <div className="flex gap-3 mt-4 md:mt-0">
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/expenses/new">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Pengeluaran
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/settings">
            <Settings className="w-4 h-4" />
          </Link>
        </Button>
      </div>
    </div>
  )
}
