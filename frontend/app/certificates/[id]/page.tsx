'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import axios from 'axios'

interface CertificateDetails {
  _id: string
  filename: string
  status: string
  uploaded_at: string
}

interface TrustScore {
  overall_score: number
  verdict: string
  component_scores: Record<string, number>
  explanations: Array<{ component: string; score: number; reason: string }>
  recommendations: string[]
}

export default function CertificateDetailPage() {
  const params = useParams()
  const certificateId = params.id as string
  const [certificate, setCertificate] = useState<CertificateDetails | null>(null)
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCertificateDetails()
    fetchTrustScore()
  }, [certificateId])

  const fetchCertificateDetails = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await axios.get(`${apiUrl}/api/certificates/${certificateId}`)
      setCertificate(response.data)
    } catch (error) {
      console.error('Failed to fetch certificate:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTrustScore = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await axios.get(`${apiUrl}/api/trust-score/${certificateId}`)
      setTrustScore(response.data)
    } catch (error) {
      console.error('Failed to fetch trust score:', error)
    }
  }

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'authentic':
        return 'text-green-600 bg-green-100'
      case 'suspicious':
        return 'text-yellow-600 bg-yellow-100'
      case 'tampered':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">Loading...</div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {certificate && (
          <>
            <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <FileText className="w-8 h-8 text-blue-600" />
                  <h1 className="text-3xl font-bold">{certificate.filename}</h1>
                </div>
                <span className={`px-4 py-2 rounded-full font-semibold ${getVerdictColor(trustScore?.verdict || 'unknown')}`}>
                  {trustScore?.verdict.toUpperCase() || 'UNKNOWN'}
                </span>
              </div>
              <p className="text-gray-600">
                Uploaded: {new Date(certificate.uploaded_at).toLocaleString()}
              </p>
            </div>

            {trustScore && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-lg p-8">
                  <h2 className="text-2xl font-semibold mb-6">Trust Score</h2>
                  <div className="text-center mb-6">
                    <div className="text-6xl font-bold text-blue-600 mb-2">
                      {trustScore.overall_score.toFixed(1)}
                    </div>
                    <div className="text-gray-600">out of 100</div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-semibold">Component Scores</h3>
                    {Object.entries(trustScore.component_scores).map(([component, score]) => (
                      <div key={component} className="flex items-center justify-between">
                        <span className="capitalize">{component}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold w-12 text-right">{score.toFixed(0)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-lg p-8">
                  <h2 className="text-2xl font-semibold mb-6">Analysis Details</h2>
                  <div className="space-y-4">
                    {trustScore.explanations.map((explanation, index) => (
                      <div key={index} className="border-l-4 border-blue-600 pl-4">
                        <div className="font-semibold">{explanation.component}</div>
                        <div className="text-gray-600 text-sm">{explanation.reason}</div>
                        <div className="text-blue-600 font-semibold mt-1">Score: {explanation.score.toFixed(1)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {trustScore && trustScore.recommendations.length > 0 && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg mt-6">
                <h3 className="font-semibold text-yellow-800 mb-2 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2" />
                  Recommendations
                </h3>
                <ul className="list-disc list-inside text-yellow-700 space-y-1">
                  {trustScore.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}

