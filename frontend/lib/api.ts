import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const client = axios.create({
  baseURL: API_URL,
})

export interface UploadResponse {
  certificate_id: string
  filename?: string
  status?: string
  verdict?: string
  trust_score?: {
    score?: number
    verdict?: string
  }
}

export interface CertificateResult {
  _id?: string
  certificate_id?: string
  filename?: string
  file_size?: number
  status?: string
  verdict?: string
  ocr?: {
    pages?: Array<{ page: number; text: string; confidence: number }>
    average_confidence?: number
  } | null
  metadata?: {
    pdf_info?: Record<string, string | number | null>
    flags?: string[]
  } | null
  qr?: {
    verification_status?: string
    codes?: Array<{ data: string; page: number }>
  } | null
  tamper?: {
    tamper_score?: number
    tamper_detected?: boolean
    heatmap_metadata?: { path?: string }
  } | null
  trust?: {
    score?: number
    verdict?: string
    explanations?: Array<{ component: string; reason: string; score: number }>
    component_scores?: Record<string, number>
  } | null
  authenticity?: {
    status?: string
    modification_indicators?: string[]
  } | null
  audit_logs?: Array<AuditLog>
}

export interface AuditLog {
  _id?: string
  certificate_id?: string
  action: string
  timestamp: string
  details?: Record<string, any>
}

export const uploadCertificate = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await client.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return data
}

export const getCertificateResults = async (certificateId: string): Promise<CertificateResult> => {
  const { data } = await client.get(`/certificate/${certificateId}`)
  return data
}

export const getAuditLogs = async (): Promise<AuditLog[]> => {
  const { data } = await client.get('/audit/logs')
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.logs)) return data.logs
  return []
}

