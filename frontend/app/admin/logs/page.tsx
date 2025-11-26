'use client'

import { useEffect, useState } from 'react'
import { Activity, Loader2, RefreshCcw } from 'lucide-react'
import { AuditLog, getAuditLogs } from '@/lib/api'

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLogs = async () => {
    try {
      setLoading(true)
      const response = await getAuditLogs()
      setLogs(response)
      setError(null)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Unable to load audit logs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4 max-w-6xl space-y-8">
        <header className="flex flex-col gap-2">
          <p className="text-indigo-600 font-semibold text-sm uppercase tracking-wide">Administrator</p>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-7 h-7 text-indigo-500" />
            Audit Logs
          </h1>
          <p className="text-slate-600">
            Every certificate action is recorded for compliance and traceability. Use this view to inspect recent events.
          </p>
        </header>

        <section className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-slate-900 font-semibold">Recent activity</p>
              <p className="text-slate-500 text-sm">
                {logs.length ? `${logs.length} events loaded` : 'No events captured yet.'}
              </p>
            </div>
            <button
              onClick={fetchLogs}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCcw className="w-4 h-4" />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Fetching audit logs...
            </div>
          ) : error ? (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl px-4 py-4">
              {error}
            </div>
          ) : logs.length === 0 ? (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-6 text-center text-slate-500">
              No audit events to display.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 uppercase text-xs tracking-wide">
                    <th className="pb-3">Action</th>
                    <th className="pb-3">Certificate</th>
                    <th className="pb-3">Details</th>
                    <th className="pb-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="py-3">
                        <ActionBadge action={log.action} />
                      </td>
                      <td className="py-3 text-slate-700 font-semibold">
                        {log.certificate_id ? log.certificate_id.slice(0, 10) + '…' : '—'}
                      </td>
                      <td className="py-3 text-slate-500">
                        {log.details
                          ? JSON.stringify(log.details).replace(/[{}"]/g, '')
                          : 'No additional context.'}
                      </td>
                      <td className="py-3 text-right text-slate-500">
                        {new Date(log.timestamp).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

function ActionBadge({ action }: { action: string }) {
  const normalized = action.toLowerCase()
  const palette =
    normalized === 'upload'
      ? 'bg-indigo-100 text-indigo-700'
      : normalized === 'verify'
        ? 'bg-emerald-100 text-emerald-700'
        : normalized === 'delete'
          ? 'bg-rose-100 text-rose-700'
          : 'bg-slate-100 text-slate-600'
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${palette}`}>
      {action}
    </span>
  )
}

