'use client'

import { BarChart3, FileText, Shield, AlertTriangle } from 'lucide-react'

export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-3 mb-8">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Analytics</h1>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<FileText className="w-8 h-8" />}
            title="Total Certificates"
            value="0"
            color="text-blue-600"
          />
          <StatCard
            icon={<Shield className="w-8 h-8" />}
            title="Authentic"
            value="0"
            color="text-green-600"
          />
          <StatCard
            icon={<AlertTriangle className="w-8 h-8" />}
            title="Suspicious"
            value="0"
            color="text-yellow-600"
          />
          <StatCard
            icon={<AlertTriangle className="w-8 h-8" />}
            title="Tampered"
            value="0"
            color="text-red-600"
          />
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-semibold mb-4">Analytics Dashboard</h2>
          <p className="text-gray-600">
            Analytics and reporting features will be implemented here. This will include:
          </p>
          <ul className="list-disc list-inside mt-4 space-y-2 text-gray-600">
            <li>Certificate verification trends over time</li>
            <li>Trust score distribution charts</li>
            <li>Component score analysis</li>
            <li>Tamper detection statistics</li>
            <li>User activity logs</li>
          </ul>
        </div>
      </div>
    </main>
  )
}

function StatCard({ icon, title, value, color }: { icon: React.ReactNode, title: string, value: string, color: string }) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className={`${color} mb-4`}>{icon}</div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      <div className="text-gray-600">{title}</div>
    </div>
  )
}

