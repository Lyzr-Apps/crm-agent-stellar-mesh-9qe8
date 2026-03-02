'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { HiOutlineSquares2X2, HiOutlineExclamationTriangle, HiOutlineClock, HiOutlineCog6Tooth, HiOutlineArrowPath, HiOutlineBolt, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi2'
import DashboardSection from './sections/DashboardSection'
import StaleLeadsSection from './sections/StaleLeadsSection'
import ActivityLogSection from './sections/ActivityLogSection'
import SettingsSection from './sections/SettingsSection'

const AGENT_ID = '69a51ad128202d241f5de7ff'

const THEME_VARS = {
  '--background': '160 35% 96%',
  '--foreground': '160 35% 8%',
  '--card': '160 30% 99%',
  '--card-foreground': '160 35% 8%',
  '--primary': '160 85% 35%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '160 30% 93%',
  '--secondary-foreground': '160 35% 12%',
  '--accent': '45 95% 50%',
  '--accent-foreground': '160 35% 8%',
  '--destructive': '0 84% 60%',
  '--muted': '160 25% 90%',
  '--muted-foreground': '160 25% 40%',
  '--border': '160 28% 88%',
  '--input': '160 25% 85%',
  '--ring': '160 85% 35%',
  '--sidebar-background': '160 35% 97%',
  '--sidebar-primary': '160 85% 35%',
  '--sidebar-border': '160 28% 90%',
} as React.CSSProperties

interface SyncData {
  sync_timestamp?: string
  overall_summary?: string
  deal_updates?: {
    deals_analyzed?: number
    deals_updated?: Array<{ deal_name?: string; deal_value?: string; old_stage?: string; new_stage?: string; reason?: string }>
    deals_attention_needed?: Array<{ deal_name?: string; issue?: string; recommended_action?: string }>
  }
  communication_log?: {
    emails_processed?: number
    communications_logged?: Array<{ contact_name?: string; deal_name?: string; email_subject?: string; direction?: string; logged_at?: string }>
    unmatched_emails?: Array<{ email_subject?: string; sender?: string; reason?: string }>
  }
  stale_leads?: {
    total_contacts_scanned?: number
    flagged_leads?: Array<{ lead_name?: string; company?: string; last_activity_date?: string; days_inactive?: number; deal_value?: string; severity?: string; recommended_action?: string; deal_stage?: string }>
    summary_by_severity?: { critical?: number; warning?: number; watch?: number }
  }
  sync_status?: string
}

const SAMPLE_DATA: SyncData = {
  sync_timestamp: '2025-03-01T08:00:00Z',
  overall_summary: '**CRM Sync Complete:** Analyzed 24 deals across the pipeline. 3 deals moved stages based on recent activity. 12 emails processed and logged to their respective contacts. 5 stale leads flagged for follow-up, including 2 critical ones requiring immediate attention.',
  deal_updates: {
    deals_analyzed: 24,
    deals_updated: [
      { deal_name: 'Acme Corp Enterprise License', deal_value: '$125,000', old_stage: 'Proposal Sent', new_stage: 'Negotiation', reason: 'Client responded with counter-offer via email' },
      { deal_name: 'TechStart SaaS Migration', deal_value: '$45,000', old_stage: 'Discovery', new_stage: 'Qualification', reason: 'Demo completed, budget confirmed in follow-up call' },
      { deal_name: 'GlobalRetail POS Upgrade', deal_value: '$78,500', old_stage: 'Negotiation', new_stage: 'Contract Sent', reason: 'Terms agreed, legal review in progress' },
    ],
    deals_attention_needed: [
      { deal_name: 'MedHealth Platform', issue: 'No response to proposal for 14 days', recommended_action: 'Send follow-up email with revised pricing' },
    ],
  },
  communication_log: {
    emails_processed: 12,
    communications_logged: [
      { contact_name: 'Sarah Johnson', deal_name: 'Acme Corp Enterprise License', email_subject: 'Re: Revised Pricing Proposal', direction: 'inbound', logged_at: '2025-03-01T07:45:00Z' },
      { contact_name: 'Michael Chen', deal_name: 'TechStart SaaS Migration', email_subject: 'Demo Follow-up & Budget Confirmation', direction: 'outbound', logged_at: '2025-03-01T07:30:00Z' },
      { contact_name: 'Lisa Park', deal_name: 'GlobalRetail POS Upgrade', email_subject: 'Contract Terms - Final Review', direction: 'outbound', logged_at: '2025-02-28T16:00:00Z' },
      { contact_name: 'David Kim', deal_name: 'CloudFirst Integration', email_subject: 'Technical Requirements Document', direction: 'inbound', logged_at: '2025-02-28T14:20:00Z' },
    ],
    unmatched_emails: [
      { email_subject: 'Office Holiday Schedule', sender: 'hr@company.com', reason: 'No matching contact or deal found' },
    ],
  },
  stale_leads: {
    total_contacts_scanned: 156,
    flagged_leads: [
      { lead_name: 'Robert Wilson', company: 'DataFlow Inc', last_activity_date: '2024-12-15', days_inactive: 75, deal_value: '$92,000', severity: 'critical', recommended_action: 'Immediate outreach required. High-value deal at risk of going cold.', deal_stage: 'Proposal Sent' },
      { lead_name: 'Emma Thompson', company: 'SmartBuild Co', last_activity_date: '2024-12-28', days_inactive: 62, deal_value: '$55,000', severity: 'critical', recommended_action: 'Schedule urgent call. Competitor may have engaged.', deal_stage: 'Negotiation' },
      { lead_name: 'James Miller', company: 'EcoTech Solutions', last_activity_date: '2025-01-15', days_inactive: 44, deal_value: '$33,000', severity: 'warning', recommended_action: 'Send check-in email with new case study.', deal_stage: 'Discovery' },
      { lead_name: 'Amanda Lee', company: 'UrbanPlan Studio', last_activity_date: '2025-01-25', days_inactive: 34, deal_value: '$28,000', severity: 'warning', recommended_action: 'Follow up on demo request.', deal_stage: 'Qualification' },
      { lead_name: 'Chris Davis', company: 'NexGen Labs', last_activity_date: '2025-02-05', days_inactive: 23, deal_value: '$41,000', severity: 'watch', recommended_action: 'Monitor for response to last outreach.', deal_stage: 'Lead' },
    ],
    summary_by_severity: { critical: 2, warning: 2, watch: 1 },
  },
  sync_status: 'completed',
}

type Tab = 'dashboard' | 'stale-leads' | 'activity' | 'settings'

const NAV_ITEMS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <HiOutlineSquares2X2 className="w-5 h-5" /> },
  { id: 'stale-leads', label: 'Stale Leads', icon: <HiOutlineExclamationTriangle className="w-5 h-5" /> },
  { id: 'activity', label: 'Activity Log', icon: <HiOutlineClock className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings', icon: <HiOutlineCog6Tooth className="w-5 h-5" /> },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [syncData, setSyncData] = useState<SyncData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [useSample, setUseSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const displayData = useSample ? SAMPLE_DATA : syncData

  const handleSync = useCallback(async () => {
    setLoading(true)
    setError(null)
    setSuccessMsg(null)
    setActiveAgentId(AGENT_ID)
    try {
      const result = await callAIAgent('Run full CRM sync - update deal stages, log communications, and flag stale leads', AGENT_ID)
      if (result.success) {
        const data = result?.response?.result as SyncData | undefined
        setSyncData(data ?? null)
        setSuccessMsg('CRM sync completed successfully')
        setActiveTab('dashboard')
      } else {
        setError(result?.error ?? 'Sync failed. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection.')
    }
    setActiveAgentId(null)
    setLoading(false)
  }, [])

  const staleLeads = Array.isArray(displayData?.stale_leads?.flagged_leads) ? displayData.stale_leads.flagged_leads : []

  const gradientBg = {
    ...THEME_VARS,
    background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)',
  } as React.CSSProperties

  return (
    <ErrorBoundary>
      <div style={gradientBg} className="min-h-screen font-sans">
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/20 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <aside className={`fixed top-0 left-0 h-full w-60 bg-white/60 backdrop-blur-lg border-r border-white/20 z-40 flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="px-5 py-6 border-b" style={{ borderColor: 'hsl(160 28% 90%)' }}>
            <h1 className="text-base font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>CRM Command Center</h1>
            <p className="text-xs mt-0.5" style={{ color: 'hsl(160 25% 40%)' }}>Pipeline Management</p>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === item.id ? 'bg-white/80 shadow-sm' : 'hover:bg-white/40'}`}
                style={{ color: activeTab === item.id ? 'hsl(160 85% 35%)' : 'hsl(160 25% 40%)' }}
              >
                {item.icon}
                {item.label}
                {item.id === 'stale-leads' && staleLeads.length > 0 && (
                  <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">{staleLeads.length}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="px-4 py-4 border-t" style={{ borderColor: 'hsl(160 28% 90%)' }}>
            <div className="p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
              <p className="text-xs font-medium mb-1" style={{ color: 'hsl(160 35% 8%)' }}>Agent Status</p>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} />
                <span className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>
                  {activeAgentId ? 'Syncing...' : 'Ready'}
                </span>
              </div>
              <p className="text-xs mt-1.5 opacity-60" style={{ color: 'hsl(160 25% 40%)' }}>CRM Orchestrator</p>
            </div>
          </div>
        </aside>

        <div className="lg:ml-60 min-h-screen flex flex-col">
          <header className="sticky top-0 z-20 bg-white/60 backdrop-blur-lg border-b border-white/20 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-lg hover:bg-white/50 transition-colors" style={{ color: 'hsl(160 35% 8%)' }}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
              </button>
              <div>
                <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'hsl(160 35% 8%)' }}>
                  {NAV_ITEMS.find(n => n.id === activeTab)?.label ?? 'Dashboard'}
                </h2>
                {displayData?.sync_timestamp && (
                  <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Last sync: {displayData.sync_timestamp}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs font-medium" style={{ color: 'hsl(160 25% 40%)' }}>Sample Data</span>
                <div className="relative inline-flex items-center">
                  <input type="checkbox" checked={useSample} onChange={(e) => setUseSample(e.target.checked)} className="sr-only peer" />
                  <div className="w-9 h-5 rounded-full peer-checked:bg-emerald-500 bg-gray-300 transition-colors" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
                </div>
              </label>
              <button
                onClick={handleSync}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white transition-all disabled:opacity-50 hover:opacity-90 shadow-md"
                style={{ background: 'hsl(160 85% 35%)' }}
              >
                {loading ? <HiOutlineArrowPath className="w-4 h-4 animate-spin" /> : <HiOutlineBolt className="w-4 h-4" />}
                <span className="hidden sm:inline">{loading ? 'Syncing...' : 'Run CRM Sync'}</span>
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 sm:px-6 py-6">
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
                <HiOutlineXCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}
            {successMsg && !useSample && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-sm text-emerald-700">
                <HiOutlineCheckCircle className="w-5 h-5 flex-shrink-0" />
                {successMsg}
              </div>
            )}

            {activeTab === 'dashboard' && <DashboardSection syncData={displayData} loading={loading} />}
            {activeTab === 'stale-leads' && <StaleLeadsSection staleLeads={staleLeads} />}
            {activeTab === 'activity' && <ActivityLogSection syncData={displayData} />}
            {activeTab === 'settings' && <SettingsSection />}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
