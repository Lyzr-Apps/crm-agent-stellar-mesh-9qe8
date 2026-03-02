'use client'

import React, { useState } from 'react'
import { HiOutlineChartBar, HiOutlineArrowTrendingUp, HiOutlineEnvelope, HiOutlineExclamationTriangle, HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineArrowRight } from 'react-icons/hi2'

interface DealUpdated {
  deal_name?: string
  deal_value?: string
  old_stage?: string
  new_stage?: string
  reason?: string
}

interface DealAttention {
  deal_name?: string
  issue?: string
  recommended_action?: string
}

interface CommLogged {
  contact_name?: string
  deal_name?: string
  email_subject?: string
  direction?: string
  logged_at?: string
}

interface FlaggedLead {
  lead_name?: string
  company?: string
  last_activity_date?: string
  days_inactive?: number
  deal_value?: string
  severity?: string
  recommended_action?: string
  deal_stage?: string
}

interface SyncData {
  sync_timestamp?: string
  overall_summary?: string
  deal_updates?: {
    deals_analyzed?: number
    deals_updated?: DealUpdated[]
    deals_attention_needed?: DealAttention[]
  }
  communication_log?: {
    emails_processed?: number
    communications_logged?: CommLogged[]
    unmatched_emails?: Array<{ email_subject?: string; sender?: string; reason?: string }>
  }
  stale_leads?: {
    total_contacts_scanned?: number
    flagged_leads?: FlaggedLead[]
    summary_by_severity?: { critical?: number; warning?: number; watch?: number }
  }
  sync_status?: string
}

interface DashboardSectionProps {
  syncData: SyncData | null
  loading: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number | string; color: string }) {
  return (
    <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>{value}</p>
        <p className="text-xs font-medium mt-0.5" style={{ color: 'hsl(160 25% 40%)' }}>{label}</p>
      </div>
    </div>
  )
}

function CollapsibleSection({ title, count, children, defaultOpen }: { title: string; count: number; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  return (
    <div className="border rounded-lg overflow-hidden" style={{ borderColor: 'hsl(160 28% 88%)' }}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-white/40 transition-colors" style={{ color: 'hsl(160 35% 8%)' }}>
        <span className="flex items-center gap-2">
          {title}
          <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'hsl(160 30% 93%)', color: 'hsl(160 85% 35%)' }}>{count}</span>
        </span>
        {open ? <HiOutlineChevronUp className="w-4 h-4" /> : <HiOutlineChevronDown className="w-4 h-4" />}
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  )
}

function SeverityBadge({ severity }: { severity: string }) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700">Critical</span>
  if (s === 'warning') return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700">Warning</span>
  return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-100 text-blue-700">Watch</span>
}

export default function DashboardSection({ syncData, loading }: DashboardSectionProps) {
  const dealsAnalyzed = syncData?.deal_updates?.deals_analyzed ?? 0
  const dealsUpdated = Array.isArray(syncData?.deal_updates?.deals_updated) ? syncData.deal_updates.deals_updated : []
  const dealsAttention = Array.isArray(syncData?.deal_updates?.deals_attention_needed) ? syncData.deal_updates.deals_attention_needed : []
  const emailsProcessed = syncData?.communication_log?.emails_processed ?? 0
  const commsLogged = Array.isArray(syncData?.communication_log?.communications_logged) ? syncData.communication_log.communications_logged : []
  const unmatchedEmails = Array.isArray(syncData?.communication_log?.unmatched_emails) ? syncData.communication_log.unmatched_emails : []
  const flaggedLeads = Array.isArray(syncData?.stale_leads?.flagged_leads) ? syncData.stale_leads.flagged_leads : []
  const severity = syncData?.stale_leads?.summary_by_severity

  if (!syncData && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'hsl(160 30% 93%)' }}>
          <HiOutlineChartBar className="w-8 h-8" style={{ color: 'hsl(160 85% 35%)' }} />
        </div>
        <h3 className="text-lg font-semibold tracking-tight mb-2" style={{ color: 'hsl(160 35% 8%)' }}>No sync data yet</h3>
        <p className="text-sm max-w-md" style={{ color: 'hsl(160 25% 40%)' }}>Click "Run CRM Sync" in the header to analyze your deals, log communications, and flag stale leads.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {syncData?.overall_summary && (
        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-5">
          <h3 className="text-sm font-semibold mb-2" style={{ color: 'hsl(160 35% 8%)' }}>Sync Summary</h3>
          <div style={{ color: 'hsl(160 25% 40%)' }}>{renderMarkdown(syncData.overall_summary)}</div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<HiOutlineChartBar className="w-5 h-5 text-white" />} label="Deals Analyzed" value={dealsAnalyzed} color="bg-emerald-600" />
        <StatCard icon={<HiOutlineArrowTrendingUp className="w-5 h-5 text-white" />} label="Deals Updated" value={dealsUpdated.length} color="bg-teal-600" />
        <StatCard icon={<HiOutlineEnvelope className="w-5 h-5 text-white" />} label="Emails Processed" value={emailsProcessed} color="bg-cyan-600" />
        <StatCard icon={<HiOutlineExclamationTriangle className="w-5 h-5 text-white" />} label="Stale Leads" value={flaggedLeads.length} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>Sync Report</h3>
          <CollapsibleSection title="Deal Updates" count={dealsUpdated.length} defaultOpen={dealsUpdated.length > 0}>
            {dealsUpdated.length === 0 && <p className="text-sm" style={{ color: 'hsl(160 25% 40%)' }}>No deal updates in this sync.</p>}
            {dealsUpdated.map((deal, i) => (
              <div key={i} className="p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>{deal?.deal_name ?? 'Unknown Deal'}</span>
                  <span className="text-xs font-medium" style={{ color: 'hsl(160 85% 35%)' }}>{deal?.deal_value ?? ''}</span>
                </div>
                <div className="flex items-center gap-2 text-xs" style={{ color: 'hsl(160 25% 40%)' }}>
                  <span className="px-2 py-0.5 rounded" style={{ background: 'hsl(160 25% 90%)' }}>{deal?.old_stage ?? '?'}</span>
                  <HiOutlineArrowRight className="w-3 h-3" />
                  <span className="px-2 py-0.5 rounded font-medium" style={{ background: 'hsl(160 85% 35%)', color: 'white' }}>{deal?.new_stage ?? '?'}</span>
                </div>
                {deal?.reason && <p className="text-xs mt-2" style={{ color: 'hsl(160 25% 40%)' }}>{deal.reason}</p>}
              </div>
            ))}
            {dealsAttention.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-amber-700">Attention Needed</p>
                {dealsAttention.map((d, i) => (
                  <div key={i} className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <p className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>{d?.deal_name ?? 'Unknown'}</p>
                    <p className="text-xs text-amber-700 mt-1">{d?.issue ?? ''}</p>
                    {d?.recommended_action && <p className="text-xs mt-1" style={{ color: 'hsl(160 25% 40%)' }}>{d.recommended_action}</p>}
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection title="Communication Logs" count={commsLogged.length}>
            {commsLogged.length === 0 && <p className="text-sm" style={{ color: 'hsl(160 25% 40%)' }}>No communications logged.</p>}
            {commsLogged.map((comm, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
                <HiOutlineEnvelope className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'hsl(160 85% 35%)' }} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate" style={{ color: 'hsl(160 35% 8%)' }}>{comm?.email_subject ?? 'No subject'}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'hsl(160 25% 40%)' }}>
                    {comm?.contact_name ?? ''} {comm?.deal_name ? `/ ${comm.deal_name}` : ''} {comm?.direction ? `(${comm.direction})` : ''}
                  </p>
                  {comm?.logged_at && <p className="text-xs mt-0.5 opacity-60">{comm.logged_at}</p>}
                </div>
              </div>
            ))}
            {unmatchedEmails.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-amber-700">Unmatched Emails ({unmatchedEmails.length})</p>
                {unmatchedEmails.map((e, i) => (
                  <div key={i} className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                    <p className="font-medium">{e?.email_subject ?? ''}</p>
                    <p className="text-amber-600">{e?.sender ?? ''} - {e?.reason ?? ''}</p>
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection title="Stale Lead Alerts" count={flaggedLeads.length}>
            {flaggedLeads.length === 0 && <p className="text-sm" style={{ color: 'hsl(160 25% 40%)' }}>No stale leads detected.</p>}
            {flaggedLeads.map((lead, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>{lead?.lead_name ?? 'Unknown'}</p>
                  <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>{lead?.company ?? ''} - {lead?.days_inactive ?? 0} days inactive</p>
                </div>
                <SeverityBadge severity={lead?.severity ?? 'watch'} />
              </div>
            ))}
          </CollapsibleSection>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>Severity Breakdown</h3>
          <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-5 space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-sm font-medium text-red-700">Critical</span>
              </div>
              <span className="text-lg font-semibold text-red-700">{severity?.critical ?? 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm font-medium text-amber-700">Warning</span>
              </div>
              <span className="text-lg font-semibold text-amber-700">{severity?.warning ?? 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-sm font-medium text-blue-700">Watch</span>
              </div>
              <span className="text-lg font-semibold text-blue-700">{severity?.watch ?? 0}</span>
            </div>
          </div>

          {syncData?.sync_status && (
            <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-5">
              <h4 className="text-sm font-semibold mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Sync Status</h4>
              <p className="text-sm" style={{ color: 'hsl(160 85% 35%)' }}>{syncData.sync_status}</p>
            </div>
          )}

          {syncData?.stale_leads?.total_contacts_scanned != null && (
            <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-5">
              <h4 className="text-sm font-semibold mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Contacts Scanned</h4>
              <p className="text-2xl font-semibold" style={{ color: 'hsl(160 85% 35%)' }}>{syncData.stale_leads.total_contacts_scanned}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
