'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { HiOutlineClock, HiOutlineAdjustmentsHorizontal, HiOutlineLink, HiOutlinePlay, HiOutlinePause, HiOutlineArrowPath, HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi2'
import { listSchedules, pauseSchedule, resumeSchedule, triggerScheduleNow, cronToHuman, getScheduleLogs } from '@/lib/scheduler'
import type { Schedule, ExecutionLog } from '@/lib/scheduler'

const AGENT_ID = '69a51ad128202d241f5de7ff'
const INITIAL_SCHEDULE_ID = '69a51ad625d4d77f732fea38'

export default function SettingsSection() {
  const [threshold, setThreshold] = useState(30)
  const [pipelineRules, setPipelineRules] = useState('')
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [scheduleSuccess, setScheduleSuccess] = useState<string | null>(null)
  const [triggerLoading, setTriggerLoading] = useState(false)

  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [logsExpanded, setLogsExpanded] = useState(false)

  const loadSchedules = useCallback(async () => {
    setScheduleLoading(true)
    setScheduleError(null)
    try {
      const result = await listSchedules({ agentId: AGENT_ID })
      if (result.success && Array.isArray(result.schedules) && result.schedules.length > 0) {
        const found = result.schedules.find(s => s.id === INITIAL_SCHEDULE_ID) ?? result.schedules[0]
        setSchedule(found ?? null)
      } else {
        setScheduleError(result.error ?? 'No schedules found')
      }
    } catch (err) {
      setScheduleError('Failed to load schedule')
    }
    setScheduleLoading(false)
  }, [])

  const loadLogs = useCallback(async () => {
    if (!schedule) return
    setLogsLoading(true)
    try {
      const result = await getScheduleLogs(schedule.id, { limit: 10 })
      if (result.success && Array.isArray(result.executions)) {
        setLogs(result.executions)
      }
    } catch (err) {
      // silent fail for logs
    }
    setLogsLoading(false)
  }, [schedule])

  useEffect(() => {
    loadSchedules()
  }, [loadSchedules])

  useEffect(() => {
    if (schedule && logsExpanded) {
      loadLogs()
    }
  }, [schedule, logsExpanded, loadLogs])

  const handleToggleSchedule = async () => {
    if (!schedule) return
    setScheduleLoading(true)
    setScheduleError(null)
    setScheduleSuccess(null)
    try {
      const result = schedule.is_active
        ? await pauseSchedule(schedule.id)
        : await resumeSchedule(schedule.id)
      if (result.success) {
        setScheduleSuccess(schedule.is_active ? 'Schedule paused successfully' : 'Schedule activated successfully')
      } else {
        setScheduleError(result.error ?? 'Failed to toggle schedule')
      }
      await loadSchedules()
    } catch (err) {
      setScheduleError('Failed to toggle schedule')
    }
    setScheduleLoading(false)
  }

  const handleTriggerNow = async () => {
    if (!schedule) return
    setTriggerLoading(true)
    setScheduleError(null)
    setScheduleSuccess(null)
    try {
      const result = await triggerScheduleNow(schedule.id)
      if (result.success) {
        setScheduleSuccess('Manual sync triggered successfully')
      } else {
        setScheduleError(result.error ?? 'Failed to trigger sync')
      }
    } catch (err) {
      setScheduleError('Failed to trigger sync')
    }
    setTriggerLoading(false)
  }

  const handleSaveSettings = () => {
    try {
      localStorage.setItem('crm_threshold', String(threshold))
      localStorage.setItem('crm_pipeline_rules', pipelineRules)
      setSavedMsg('Settings saved successfully')
      setTimeout(() => setSavedMsg(null), 3000)
    } catch {
      // localStorage unavailable
    }
  }

  useEffect(() => {
    try {
      const savedThreshold = localStorage.getItem('crm_threshold')
      const savedRules = localStorage.getItem('crm_pipeline_rules')
      if (savedThreshold) setThreshold(parseInt(savedThreshold) || 30)
      if (savedRules) setPipelineRules(savedRules)
    } catch {
      // localStorage unavailable
    }
  }, [])

  return (
    <div className="space-y-6 max-w-2xl">
      {savedMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-sm text-emerald-700">
          <HiOutlineCheckCircle className="w-4 h-4 flex-shrink-0" />
          {savedMsg}
        </div>
      )}

      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-100">
            <HiOutlineAdjustmentsHorizontal className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(160 35% 8%)' }}>Stale Lead Threshold</h3>
            <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Set the number of days of inactivity before a lead is flagged</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={7}
            max={365}
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value) || 30)}
            className="w-24 px-3 py-2 text-sm rounded-lg border bg-white/80 outline-none focus:ring-2"
            style={{ borderColor: 'hsl(160 28% 88%)', color: 'hsl(160 35% 8%)' }}
          />
          <span className="text-sm" style={{ color: 'hsl(160 25% 40%)' }}>days of inactivity</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <input
            type="range"
            min={7}
            max={120}
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value))}
            className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: 'hsl(160 85% 35%)' }}
          />
          <span className="text-xs w-8 text-right" style={{ color: 'hsl(160 25% 40%)' }}>{threshold}d</span>
        </div>
        <p className="text-xs mt-2" style={{ color: 'hsl(160 25% 40%)' }}>
          Leads inactive for {threshold}+ days will be flagged. 14-30 = Watch, 30-60 = Warning, 60+ = Critical.
        </p>
      </div>

      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-100">
            <HiOutlineAdjustmentsHorizontal className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(160 35% 8%)' }}>Pipeline Stage Rules</h3>
            <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Define custom rules for automatic deal stage transitions</p>
          </div>
        </div>
        <textarea
          value={pipelineRules}
          onChange={(e) => setPipelineRules(e.target.value)}
          rows={5}
          placeholder={"Example rules:\n- If email reply received within 48h, move from 'Lead' to 'Contacted'\n- If proposal sent and no response in 7 days, flag as 'Needs Follow-up'\n- If contract signed, move to 'Closed Won'"}
          className="w-full px-3 py-2 text-sm rounded-lg border bg-white/80 outline-none focus:ring-2 resize-none"
          style={{ borderColor: 'hsl(160 28% 88%)', color: 'hsl(160 35% 8%)' }}
        />
        <div className="mt-3 flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="px-4 py-2 text-sm font-medium rounded-lg text-white transition-all hover:opacity-90"
            style={{ background: 'hsl(160 85% 35%)' }}
          >
            Save Settings
          </button>
        </div>
      </div>

      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-100">
            <HiOutlineClock className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(160 35% 8%)' }}>Schedule Management</h3>
            <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Manage the automated CRM sync schedule</p>
          </div>
        </div>

        {scheduleError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{scheduleError}</div>
        )}
        {scheduleSuccess && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">{scheduleSuccess}</div>
        )}

        {schedule ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
              <div>
                <p className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>Sync Schedule</p>
                <p className="text-xs mt-0.5" style={{ color: 'hsl(160 25% 40%)' }}>
                  {schedule.cron_expression ? cronToHuman(schedule.cron_expression) : 'No schedule set'}
                  {schedule.timezone ? ` (${schedule.timezone})` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${schedule.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${schedule.is_active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                  {schedule.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
                <p className="text-xs font-medium" style={{ color: 'hsl(160 25% 40%)' }}>Next Run</p>
                <p className="text-sm font-medium mt-0.5" style={{ color: 'hsl(160 35% 8%)' }}>
                  {schedule.next_run_time
                    ? new Date(schedule.next_run_time).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                    : 'Not scheduled'}
                </p>
              </div>
              <div className="p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
                <p className="text-xs font-medium" style={{ color: 'hsl(160 25% 40%)' }}>Last Run</p>
                <p className="text-sm font-medium mt-0.5" style={{ color: 'hsl(160 35% 8%)' }}>
                  {schedule.last_run_at
                    ? new Date(schedule.last_run_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                    : 'Never'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleSchedule}
                disabled={scheduleLoading}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all disabled:opacity-50 ${schedule.is_active ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'text-white hover:opacity-90'}`}
                style={!schedule.is_active ? { background: 'hsl(160 85% 35%)' } : undefined}
              >
                {scheduleLoading ? (
                  <HiOutlineArrowPath className="w-4 h-4 animate-spin" />
                ) : schedule.is_active ? (
                  <HiOutlinePause className="w-4 h-4" />
                ) : (
                  <HiOutlinePlay className="w-4 h-4" />
                )}
                {schedule.is_active ? 'Pause Schedule' : 'Activate Schedule'}
              </button>
              <button
                onClick={handleTriggerNow}
                disabled={triggerLoading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-all disabled:opacity-50 hover:bg-white/50"
                style={{ borderColor: 'hsl(160 28% 88%)', color: 'hsl(160 35% 8%)' }}
              >
                {triggerLoading ? <HiOutlineArrowPath className="w-4 h-4 animate-spin" /> : <HiOutlinePlay className="w-4 h-4" />}
                Trigger Now
              </button>
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'hsl(160 28% 88%)' }}>
              <button
                onClick={() => setLogsExpanded(!logsExpanded)}
                className="flex items-center gap-2 text-xs font-medium w-full justify-between"
                style={{ color: 'hsl(160 35% 8%)' }}
              >
                <span className="flex items-center gap-2">
                  <HiOutlineDocumentText className="w-4 h-4" />
                  Schedule Run History
                </span>
                {logsExpanded ? <HiOutlineArrowPath className="w-3.5 h-3.5" style={{ color: 'hsl(160 25% 40%)' }} /> : <span className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>View</span>}
              </button>
              {logsExpanded && (
                <div className="mt-3 space-y-2">
                  {logsLoading && (
                    <div className="flex items-center justify-center gap-2 py-4">
                      <HiOutlineArrowPath className="w-4 h-4 animate-spin" style={{ color: 'hsl(160 85% 35%)' }} />
                      <span className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Loading logs...</span>
                    </div>
                  )}
                  {!logsLoading && logs.length === 0 && (
                    <p className="text-xs text-center py-4" style={{ color: 'hsl(160 25% 40%)' }}>No execution logs yet.</p>
                  )}
                  {logs.map((log, i) => (
                    <div key={log.id || i} className="flex items-center justify-between p-3 rounded-lg text-xs" style={{ background: 'hsl(160 30% 97%)' }}>
                      <div className="flex items-center gap-2">
                        {log.success ? (
                          <HiOutlineCheckCircle className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <HiOutlineXCircle className="w-4 h-4 text-red-600" />
                        )}
                        <span style={{ color: 'hsl(160 35% 8%)' }}>
                          {new Date(log.executed_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span style={{ color: 'hsl(160 25% 40%)' }}>Attempt {log.attempt}/{log.max_attempts}</span>
                        <span className={`px-2 py-0.5 rounded-full font-medium ${log.success ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {log.success ? 'Success' : 'Failed'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-lg text-center" style={{ background: 'hsl(160 30% 97%)' }}>
            {scheduleLoading ? (
              <div className="flex items-center justify-center gap-2">
                <HiOutlineArrowPath className="w-4 h-4 animate-spin" style={{ color: 'hsl(160 85% 35%)' }} />
                <span className="text-sm" style={{ color: 'hsl(160 25% 40%)' }}>Loading schedule...</span>
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'hsl(160 25% 40%)' }}>No schedule found for this agent.</p>
            )}
          </div>
        )}
      </div>

      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-100">
            <HiOutlineLink className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(160 35% 8%)' }}>Integration Status</h3>
            <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Connected services used by the CRM orchestrator</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                <span className="text-sm font-bold text-orange-600">H</span>
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>HubSpot CRM</p>
                <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Deals, contacts, and pipeline data</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Connected
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'hsl(160 30% 97%)' }}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <span className="text-sm font-bold text-blue-600">G</span>
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: 'hsl(160 35% 8%)' }}>Gmail</p>
                <p className="text-xs" style={{ color: 'hsl(160 25% 40%)' }}>Email communication tracking</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Connected
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
