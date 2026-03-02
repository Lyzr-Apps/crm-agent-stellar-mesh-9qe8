'use client'

import React, { useState, useMemo } from 'react'
import { HiOutlineArrowsRightLeft, HiOutlineEnvelope, HiOutlineExclamationTriangle, HiOutlineClock } from 'react-icons/hi2'

interface SyncData {
  deal_updates?: {
    deals_updated?: Array<{
      deal_name?: string
      deal_value?: string
      old_stage?: string
      new_stage?: string
      reason?: string
    }>
  }
  communication_log?: {
    communications_logged?: Array<{
      contact_name?: string
      deal_name?: string
      email_subject?: string
      direction?: string
      logged_at?: string
    }>
  }
  stale_leads?: {
    flagged_leads?: Array<{
      lead_name?: string
      company?: string
      days_inactive?: number
      severity?: string
      recommended_action?: string
      deal_value?: string
    }>
  }
  sync_timestamp?: string
}

interface ActivityEntry {
  type: 'deal' | 'comm' | 'stale'
  title: string
  description: string
  detail?: string
  timestamp: string
  severity?: string
}

interface ActivityLogSectionProps {
  syncData: SyncData | null
}

type FilterType = 'all' | 'deal' | 'comm' | 'stale'

function buildActivityLog(syncData: SyncData | null): ActivityEntry[] {
  if (!syncData) return []
  const entries: ActivityEntry[] = []
  const ts = syncData?.sync_timestamp ?? ''

  const dealsUpdated = Array.isArray(syncData?.deal_updates?.deals_updated) ? syncData.deal_updates.deals_updated : []
  dealsUpdated.forEach(deal => {
    entries.push({
      type: 'deal',
      title: `Deal Stage Updated: ${deal?.deal_name ?? 'Unknown'}`,
      description: `${deal?.old_stage ?? '?'} --> ${deal?.new_stage ?? '?'}`,
      detail: deal?.reason ?? '',
      timestamp: ts,
    })
  })

  const commsLogged = Array.isArray(syncData?.communication_log?.communications_logged) ? syncData.communication_log.communications_logged : []
  commsLogged.forEach(comm => {
    entries.push({
      type: 'comm',
      title: `Communication Logged: ${comm?.deal_name ?? 'Unknown Deal'}`,
      description: `${comm?.email_subject ?? 'No subject'} (${comm?.direction ?? ''})`,
      detail: `Contact: ${comm?.contact_name ?? 'Unknown'}`,
      timestamp: comm?.logged_at ?? ts,
    })
  })

  const flaggedLeads = Array.isArray(syncData?.stale_leads?.flagged_leads) ? syncData.stale_leads.flagged_leads : []
  flaggedLeads.forEach(lead => {
    entries.push({
      type: 'stale',
      title: `Lead Flagged: ${lead?.lead_name ?? 'Unknown'}`,
      description: `${lead?.days_inactive ?? 0} days inactive at ${lead?.company ?? 'Unknown Company'}`,
      detail: lead?.recommended_action ?? '',
      timestamp: ts,
      severity: lead?.severity ?? 'watch',
    })
  })

  return entries
}

function TypeIcon({ type }: { type: string }) {
  if (type === 'deal') return <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0"><HiOutlineArrowsRightLeft className="w-4 h-4 text-emerald-600" /></div>
  if (type === 'comm') return <div className="w-8 h-8 rounded-full bg-cyan-100 flex items-center justify-center flex-shrink-0"><HiOutlineEnvelope className="w-4 h-4 text-cyan-600" /></div>
  return <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0"><HiOutlineExclamationTriangle className="w-4 h-4 text-amber-600" /></div>
}

function SeverityDot({ severity }: { severity?: string }) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
  if (s === 'warning') return <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
  if (s === 'watch') return <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
  return null
}

export default function ActivityLogSection({ syncData }: ActivityLogSectionProps) {
  const [filter, setFilter] = useState<FilterType>('all')
  const entries = useMemo(() => buildActivityLog(syncData), [syncData])

  const filtered = useMemo(() => {
    if (filter === 'all') return entries
    return entries.filter(e => e.type === filter)
  }, [entries, filter])

  const filterChips: { label: string; value: FilterType; count: number }[] = [
    { label: 'All', value: 'all', count: entries.length },
    { label: 'Deal Updates', value: 'deal', count: entries.filter(e => e.type === 'deal').length },
    { label: 'Communications', value: 'comm', count: entries.filter(e => e.type === 'comm').length },
    { label: 'Stale Alerts', value: 'stale', count: entries.filter(e => e.type === 'stale').length },
  ]

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'hsl(160 30% 93%)' }}>
          <HiOutlineClock className="w-8 h-8" style={{ color: 'hsl(160 85% 35%)' }} />
        </div>
        <h3 className="text-lg font-semibold tracking-tight mb-2" style={{ color: 'hsl(160 35% 8%)' }}>No activity yet</h3>
        <p className="text-sm max-w-md" style={{ color: 'hsl(160 25% 40%)' }}>Activity will appear here after running a CRM sync. Each action is logged as a timeline event.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {filterChips.map(chip => (
          <button
            key={chip.value}
            onClick={() => setFilter(chip.value)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-all border ${filter === chip.value ? 'border-emerald-300 shadow-sm' : 'border-transparent hover:border-gray-200'}`}
            style={{
              background: filter === chip.value ? 'hsl(160 85% 35%)' : 'hsl(160 30% 93%)',
              color: filter === chip.value ? 'white' : 'hsl(160 25% 40%)',
            }}
          >
            {chip.label}
            <span className={`text-xs ${filter === chip.value ? 'opacity-80' : 'opacity-60'}`}>({chip.count})</span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((entry, i) => (
          <div key={i} className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-sm p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
            <TypeIcon type={entry.type} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-sm font-medium truncate" style={{ color: 'hsl(160 35% 8%)' }}>{entry.title}</h4>
                {entry.severity && <SeverityDot severity={entry.severity} />}
              </div>
              <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>{entry.description}</p>
              {entry.detail && <p className="text-xs mt-1 opacity-70" style={{ color: 'hsl(160 25% 40%)' }}>{entry.detail}</p>}
              {entry.timestamp && (
                <p className="text-xs mt-2 opacity-50" style={{ color: 'hsl(160 25% 40%)' }}>{entry.timestamp}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-center pt-2" style={{ color: 'hsl(160 25% 40%)' }}>
        Showing {filtered.length} of {entries.length} activities
      </p>
    </div>
  )
}
