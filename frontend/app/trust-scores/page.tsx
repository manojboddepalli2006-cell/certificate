'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Shield, TrendingUp, TrendingDown } from 'lucide-react'
import axios from 'axios'

interface TrustScore {
  _id: string
  certificate_id: string
  overall_score: number
  verdict: string
  created_at: string
}

export default function TrustScoresPage() {
  const [trustScores, setTrustScores] = useState<TrustScore[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: Implement API endpoint to fetch all trust scores
    // For now, this is a placeholder
    setLoading(false)
  }, [])

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'authentic':
        return 'bg-green-100 text-green-800'
      case 'suspicious':
        return 'bg-yellow-100 text-yellow-800'
      case 'tampered':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-3 mb-8">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Trust Scores</h1>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          {loading ? (
            <div className="text-center py-12">Loading trust scores...</div>
          ) : trustScores.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No trust scores available. Upload and analyze certificates to see trust scores.
            </div>
          ) : (
            <div className="space-y-4">
              {trustScores.map((score) => (
                <Link
                  key={score._id}
                  href={`/certificates/${score.certificate_id}`}
                  className="block border rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-lg mb-2">Certificate {score.certificate_id.slice(0, 8)}</div>
                      <div className="text-gray-600 text-sm">
                        {new Date(score.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {score.overall_score.toFixed(1)}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getVerdictColor(score.verdict)}`}>
                        {score.verdict}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

