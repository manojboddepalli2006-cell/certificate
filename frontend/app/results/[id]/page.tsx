'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Loader2,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react'
import { CertificateResult, getCertificateResults } from '@/lib/api'

const verdictColors: Record<string, string> = {
  authentic: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  suspicious: 'bg-amber-100 text-amber-800 border-amber-200',
  tampered: 'bg-rose-100 text-rose-800 border-rose-200',
  unknown: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function ResultsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const certificateId = params?.id
  const [data, setData] = useState<CertificateResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchResults = async () => {
      if (!certificateId) return
      try {
        setLoading(true)
        const response = await getCertificateResults(certificateId)
        setData(response)
        setError(null)
      } catch (err: any) {
        setError(err?.response?.data?.detail || err?.message || 'Unable to load results.')
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [certificateId])

  const heatmapUrl = useMemo(() => {
    const path =
      data?.tamper?.heatmap_metadata?.path ||
      (data?.tamper as any)?.heatmap_path ||
      data?.tamper?.heatmap_metadata?.url
    if (!path) return null
    if (path.startsWith('http')) return path
    if (path.startsWith('/')) {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      return `${base}${path}`
    }
    return null
  }, [data])

  const trustScore = data?.trust?.score ?? 0
  const verdict = (data?.trust?.verdict || data?.verdict || 'unknown').toLowerCase()
  const verdictClass = verdictColors[verdict] || verdictColors.unknown

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <p className="text-slate-600 font-medium">Gathering evidence...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-lg text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900">Unable to load results</h1>
          <p className="text-slate-600">{error}</p>
          <button
            onClick={() => router.push('/upload')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white px-6 py-3 font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to upload
          </button>
        </div>
      </main>
    )
  }

  if (!data) return null

  const combinedOcrText =
    data.ocr?.pages?.map((page) => `Page ${page.page}\n${page.text?.trim() || '(no text found)'}`).join('\n\n') ||
    'No OCR text detected.'

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4 max-w-6xl space-y-8">
        <button
          onClick={() => router.push('/upload')}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Upload another certificate
        </button>

        <header className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-slate-500 uppercase tracking-wide font-semibold">Verification Summary</p>
            <h1 className="text-4xl font-bold text-slate-900 mt-2">{data.filename || 'Certificate'}</h1>
            <p className="text-slate-500 mt-1 text-sm">Certificate ID: {data._id || data.certificate_id}</p>
            <div className={`inline-flex items-center gap-2 mt-4 px-3 py-1 rounded-full border ${verdictClass}`}>
              {verdict === 'authentic' ? <ShieldCheck className="w-4 h-4" /> : <ShieldQuestion className="w-4 h-4" />}
              <span className="text-sm font-semibold capitalize">{verdict}</span>
            </div>
          </div>

          <div className="bg-slate-900 rounded-2xl px-6 py-5 text-white w-full lg:w-72">
            <p className="text-sm text-slate-300">Trust score</p>
            <p className="text-5xl font-bold mt-2">{trustScore.toFixed(1)}</p>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Confidence</span>
                <span>100</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-emerald-400 via-indigo-400 to-blue-400"
                  style={{ width: `${Math.min(100, Math.max(0, trustScore))}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card title="OCR Extraction" defaultOpen>
            <div className="bg-slate-900/90 text-slate-100 rounded-xl p-4 h-64 overflow-auto text-sm whitespace-pre-wrap">
              {combinedOcrText}
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Average confidence: {(data.ocr?.average_confidence ?? 0).toFixed(2)}%
            </p>
          </Card>

          <Card title="Metadata & Flags" defaultOpen>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {Object.entries(data.metadata?.pdf_info || {}).map(([key, value]) => (
                <div key={key} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs uppercase text-slate-400">{key.replace(/_/g, ' ')}</p>
                  <p className="text-slate-900 font-semibold">{String(value ?? '—')}</p>
                </div>
              ))}
            </div>
            {data.metadata?.flags?.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {data.metadata.flags.map((flag) => (
                  <span key={flag} className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-700">
                    {flag}
                  </span>
                ))}
              </div>
            ) : null}
          </Card>

          <Card title="QR Verification">
            <div className="flex items-center gap-3">
              <Badge status={data.qr?.verification_status || 'not_found'} />
              <p className="text-slate-600">
                {data.qr?.verification_status === 'verified'
                  ? 'QR payload verified against trusted source.'
                  : data.qr?.verification_status === 'failed'
                    ? 'QR payload failed verification.'
                    : 'No verifiable QR codes detected.'}
              </p>
            </div>
            {data.qr?.codes?.length ? (
              <div className="mt-4 space-y-3">
                {data.qr.codes.map((code, index) => (
                  <div key={index} className="bg-slate-50 rounded-xl p-3 text-sm">
                    <p className="text-slate-900 font-semibold truncate">{code.data}</p>
                    <p className="text-xs text-slate-500">Page {code.page}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>

          <Card title="Tamper Evidence">
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                Score: {(data.tamper?.tamper_score ?? 0).toFixed(2)}
              </span>
              <span
                className={`px-3 py-1 rounded-full ${
                  data.tamper?.tamper_detected ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {data.tamper?.tamper_detected ? 'Tamper indicators present' : 'No tamper signals'}
              </span>
            </div>

            <div className="mt-4">
              {heatmapUrl ? (
                <img
                  src={heatmapUrl}
                  alt="Tamper heatmap"
                  className="rounded-2xl w-full h-64 object-cover border border-slate-200"
                />
              ) : (
                <div className="rounded-2xl w-full h-64 bg-gradient-to-br from-slate-200 to-slate-100 flex items-center justify-center text-slate-500 text-sm">
                  Heatmap stored at {data.tamper?.heatmap_metadata?.path || 'N/A'}
                </div>
              )}
            </div>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card title="Explainability" defaultOpen>
            {data.trust?.explanations?.length ? (
              <div className="space-y-3">
                {data.trust.explanations.map((item, idx) => (
                  <div key={idx} className="bg-slate-50 rounded-xl p-4">
                    <p className="text-sm text-slate-500 uppercase">{item.component}</p>
                    <p className="text-slate-900 font-semibold mt-1">{item.reason}</p>
                    <p className="text-xs text-slate-400 mt-1">Score contribution: {item.score?.toFixed(1) ?? '0'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No explainability notes recorded.</p>
            )}
          </Card>

          <Card title="Audit trail">
            {data.audit_logs?.length ? (
              <div className="space-y-3">
                {data.audit_logs.map((log) => (
                  <div key={log._id} className="bg-white rounded-xl border border-slate-100 p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-700 capitalize">{log.action}</span>
                      <span className="text-slate-400 text-xs">
                        {new Date(log.timestamp).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    {log.details && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {JSON.stringify(log.details).replace(/[{}"]/g, '')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No audit events recorded for this certificate.</p>
            )}
          </Card>
        </section>
      </div>
    </main>
  )
}

function Card({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <span className="font-semibold text-slate-900">{title}</span>
        <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-5 pb-5 space-y-4">{children}</div>}
    </div>
  )
}

function Badge({ status }: { status: string }) {
  const normalized = status?.toLowerCase()
  const classes =
    normalized === 'verified'
      ? 'bg-emerald-100 text-emerald-700'
      : normalized === 'partial'
        ? 'bg-amber-100 text-amber-700'
        : normalized === 'failed'
          ? 'bg-rose-100 text-rose-700'
          : 'bg-slate-100 text-slate-600'
  return <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${classes}`}>{status || 'unknown'}</span>
}

