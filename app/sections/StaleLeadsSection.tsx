'use client'

import React, { useState, useMemo } from 'react'
import { HiOutlineExclamationTriangle, HiOutlineFunnel, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi2'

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

interface StaleLeadsSectionProps {
  staleLeads: FlaggedLead[]
}

function SeverityBadge({ severity }: { severity: string }) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return <span className="inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700">Critical</span>
  if (s === 'warning') return <span className="inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium bg-amber-100 text-amber-700">Warning</span>
  return <span className="inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium bg-blue-100 text-blue-700">Watch</span>
}

type SeverityFilter = 'all' | 'critical' | 'warning' | 'watch'
type SortOption = 'days_inactive' | 'deal_value' | 'name'

export default function StaleLeadsSection({ staleLeads }: StaleLeadsSectionProps) {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all')
  const [sortBy, setSortBy] = useState<SortOption>('days_inactive')
  const [expandedRow, setExpandedRow] = useState<number | null>(null)

  const filteredAndSorted = useMemo(() => {
    let filtered = staleLeads
    if (severityFilter !== 'all') {
      filtered = filtered.filter(l => (l?.severity ?? '').toLowerCase() === severityFilter)
    }
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'days_inactive') return (b?.days_inactive ?? 0) - (a?.days_inactive ?? 0)
      if (sortBy === 'deal_value') {
        const av = parseFloat((a?.deal_value ?? '0').replace(/[^0-9.]/g, '')) || 0
        const bv = parseFloat((b?.deal_value ?? '0').replace(/[^0-9.]/g, '')) || 0
        return bv - av
      }
      return (a?.lead_name ?? '').localeCompare(b?.lead_name ?? '')
    })
    return sorted
  }, [staleLeads, severityFilter, sortBy])

  const filterButtons: { label: string; value: SeverityFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Critical', value: 'critical' },
    { label: 'Warning', value: 'warning' },
    { label: 'Watch', value: 'watch' },
  ]

  if (staleLeads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'hsl(160 30% 93%)' }}>
          <HiOutlineExclamationTriangle className="w-8 h-8" style={{ color: 'hsl(160 85% 35%)' }} />
        </div>
        <h3 className="text-lg font-semibold tracking-tight mb-2" style={{ color: 'hsl(160 35% 8%)' }}>No stale leads detected</h3>
        <p className="text-sm max-w-md" style={{ color: 'hsl(160 25% 40%)' }}>Run a CRM sync to scan your contacts for stale leads that need attention.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: 'hsl(160 30% 93%)' }}>
          {filterButtons.map(btn => (
            <button
              key={btn.value}
              onClick={() => setSeverityFilter(btn.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${severityFilter === btn.value ? 'bg-white shadow-sm' : 'hover:bg-white/50'}`}
              style={{ color: severityFilter === btn.value ? 'hsl(160 85% 35%)' : 'hsl(160 25% 40%)' }}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <HiOutlineFunnel className="w-4 h-4" style={{ color: 'hsl(160 25% 40%)' }} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="text-xs font-medium rounded-lg px-3 py-1.5 border bg-white/75 backdrop-blur-md outline-none"
            style={{ borderColor: 'hsl(160 28% 88%)', color: 'hsl(160 35% 8%)' }}
          >
            <option value="days_inactive">Days Inactive</option>
            <option value="deal_value">Deal Value</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'hsl(160 30% 97%)', color: 'hsl(160 25% 40%)' }}>
                <th className="text-left px-4 py-3 font-medium text-xs">Lead Name</th>
                <th className="text-left px-4 py-3 font-medium text-xs hidden sm:table-cell">Company</th>
                <th className="text-left px-4 py-3 font-medium text-xs hidden md:table-cell">Last Activity</th>
                <th className="text-left px-4 py-3 font-medium text-xs">Days Inactive</th>
                <th className="text-left px-4 py-3 font-medium text-xs hidden lg:table-cell">Deal Value</th>
                <th className="text-left px-4 py-3 font-medium text-xs">Severity</th>
                <th className="text-left px-4 py-3 font-medium text-xs w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSorted.map((lead, i) => (
                <React.Fragment key={i}>
                  <tr
                    onClick={() => setExpandedRow(expandedRow === i ? null : i)}
                    className="cursor-pointer hover:bg-white/40 transition-colors border-t"
                    style={{ borderColor: 'hsl(160 28% 88%)' }}
                  >
                    <td className="px-4 py-3 font-medium" style={{ color: 'hsl(160 35% 8%)' }}>{lead?.lead_name ?? 'Unknown'}</td>
                    <td className="px-4 py-3 hidden sm:table-cell" style={{ color: 'hsl(160 25% 40%)' }}>{lead?.company ?? '-'}</td>
                    <td className="px-4 py-3 hidden md:table-cell" style={{ color: 'hsl(160 25% 40%)' }}>{lead?.last_activity_date ?? '-'}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold" style={{ color: (lead?.days_inactive ?? 0) >= 60 ? 'hsl(0 84% 60%)' : (lead?.days_inactive ?? 0) >= 30 ? 'hsl(45 95% 40%)' : 'hsl(210 80% 50%)' }}>
                        {lead?.days_inactive ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell" style={{ color: 'hsl(160 35% 8%)' }}>{lead?.deal_value ?? '-'}</td>
                    <td className="px-4 py-3"><SeverityBadge severity={lead?.severity ?? 'watch'} /></td>
                    <td className="px-4 py-3">
                      {expandedRow === i ? <HiOutlineChevronUp className="w-4 h-4" style={{ color: 'hsl(160 25% 40%)' }} /> : <HiOutlineChevronDown className="w-4 h-4" style={{ color: 'hsl(160 25% 40%)' }} />}
                    </td>
                  </tr>
                  {expandedRow === i && (
                    <tr style={{ background: 'hsl(160 30% 97%)' }}>
                      <td colSpan={7} className="px-4 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                          <div>
                            <p className="font-semibold mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Deal Stage</p>
                            <p style={{ color: 'hsl(160 25% 40%)' }}>{lead?.deal_stage ?? 'N/A'}</p>
                          </div>
                          <div>
                            <p className="font-semibold mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Last Activity</p>
                            <p style={{ color: 'hsl(160 25% 40%)' }}>{lead?.last_activity_date ?? 'N/A'}</p>
                          </div>
                          <div>
                            <p className="font-semibold mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Deal Value</p>
                            <p style={{ color: 'hsl(160 25% 40%)' }}>{lead?.deal_value ?? 'N/A'}</p>
                          </div>
                          <div className="sm:col-span-3">
                            <p className="font-semibold mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Recommended Action</p>
                            <p style={{ color: 'hsl(160 25% 40%)' }}>{lead?.recommended_action ?? 'No recommendation available.'}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 text-xs border-t" style={{ borderColor: 'hsl(160 28% 88%)', color: 'hsl(160 25% 40%)' }}>
          Showing {filteredAndSorted.length} of {staleLeads.length} leads
        </div>
      </div>
    </div>
  )
}
