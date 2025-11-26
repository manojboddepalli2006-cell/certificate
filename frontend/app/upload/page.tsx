'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { uploadCertificate } from '@/lib/api'

type StepKey = 'upload' | 'analyzing' | 'results' | 'idle'

const steps: Array<{ key: StepKey; label: string; description: string }> = [
  { key: 'upload', label: 'Upload', description: 'Send PDF to the verifier' },
  { key: 'analyzing', label: 'Analyzing', description: 'OCR, metadata & tamper checks' },
  { key: 'results', label: 'Results', description: 'Review trust score & evidence' },
]

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [currentStep, setCurrentStep] = useState<StepKey>('idle')
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('Select a PDF to begin the pipeline.')
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [resultId, setResultId] = useState<string | null>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) {
      setFile(event.target.files[0])
      setError(null)
      setStatusMessage('Ready to upload your certificate.')
    }
  }

  const handleUpload = async () => {
    if (!file) return

    try {
      setUploading(true)
      setError(null)
      setResultId(null)
      setCurrentStep('upload')
      setProgress(20)
      setStatusMessage('Uploading certificate...')

      setTimeout(() => {
        setCurrentStep((prev) => {
          if (prev === 'upload') {
            setProgress((p) => Math.max(p, 60))
            setStatusMessage('Analyzing document layers...')
            return 'analyzing'
          }
          return prev
        })
      }, 800)

      const response = await uploadCertificate(file)

      setCurrentStep('results')
      setProgress(100)
      setStatusMessage('Analysis complete!')
      setResultId(response.certificate_id)

      setTimeout(() => {
        router.push(`/results/${response.certificate_id}`)
      }, 1200)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Upload failed. Please try again.')
      setStatusMessage('We could not finish processing this file.')
      setCurrentStep('idle')
      setProgress(0)
    } finally {
      setUploading(false)
    }
  }

  const activeIndex =
    currentStep === 'idle'
      ? -1
      : steps.findIndex((step) => step.key === currentStep || (currentStep === 'results' && step.key === 'results'))

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4 max-w-3xl space-y-8">
        <header className="text-center space-y-3">
          <p className="text-indigo-600 text-sm font-semibold uppercase tracking-wide">Smart Intake</p>
          <h1 className="text-4xl font-bold text-slate-900">Upload & Verify a Certificate</h1>
          <p className="text-slate-600">
            The verifier will automatically run OCR, metadata parsing, QR validation, tamper analysis, and trust scoring.
          </p>
        </header>

        <section className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-slate-900 font-semibold">Progress</p>
                <p className="text-slate-500 text-sm">{statusMessage}</p>
              </div>
              <span className="text-sm font-semibold text-slate-500">{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-blue-500 to-teal-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-6">
              <StepIndicator activeIndex={activeIndex} />
            </div>
          </div>

          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center bg-slate-50 hover:border-indigo-200 transition">
            <Upload className="w-14 h-14 mx-auto text-indigo-400 mb-4" />
            <input
              type="file"
              id="certificate-upload"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
            <label htmlFor="certificate-upload" className="cursor-pointer text-indigo-600 font-semibold">
              {file ? file.name : 'Click to choose a PDF'}
            </label>
            {file && (
              <p className="mt-2 text-sm text-slate-500 flex items-center justify-center gap-2">
                <FileText className="w-4 h-4" />
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            )}
            <p className="text-xs text-slate-400 mt-2">Max size 25 MB · PDF only</p>
          </div>

          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-white py-3 font-semibold shadow-lg shadow-indigo-200 disabled:bg-slate-300 disabled:text-slate-600 disabled:shadow-none transition"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Upload & Analyze
              </>
            )}
          </button>

          {resultId && (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5" />
                <div>
                  <p className="font-semibold">Certificate analyzed successfully</p>
                  <p className="text-sm text-emerald-600">ID: {resultId}</p>
                </div>
              </div>
              <button
                onClick={() => router.push(`/results/${resultId}`)}
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-900"
              >
                View results →
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-4 rounded-2xl">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Upload failed</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

function StepIndicator({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-0 sm:justify-between">
      {steps.map((step, index) => {
        const isActive = index <= activeIndex && activeIndex !== -1
        return (
          <div key={step.key} className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                isActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {index + 1}
            </div>
            <div>
              <p className={`font-semibold ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>{step.label}</p>
              <p className="text-xs text-slate-400 max-w-[160px]">{step.description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

