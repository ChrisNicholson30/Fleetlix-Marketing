// Film capture harness (scratch worktree only, never committed to the app): the real office job
// drawer (JobConsoleDrawer) for one job, against the local fake Supabase.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { initDomHardening } from './lib/domHardening'
import { queryClient } from './lib/queryClient'
import { supabase } from './lib/supabase'
import { AuthProvider, useAuth } from './app/auth/AuthContext'
import { ViewAsProvider } from './app/auth/ViewAsContext'
import JobConsoleDrawer from './features/jobs/JobConsoleDrawer'
import type { JobListRow } from './features/jobs/useJobs'

initDomHardening()
const q = new URLSearchParams(location.search)
function Harness() {
  const auth = useAuth()
  const [job, setJob] = useState<JobListRow | null>(null)
  useEffect(() => {
    if (auth.status !== 'signed-in') return
    supabase.from('jobs').select('*').eq('id', q.get('job') ?? '').single().then(({ data }) => setJob(data as unknown as JobListRow))
  }, [auth.status])
  if (!job) return <p id="loading">{auth.status}</p>
  return <JobConsoleDrawer key={job.id} job={job} canEdit onClose={() => {}} onEdit={() => {}} />
}
createRoot(document.getElementById('root')!).render(
  <StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><AuthProvider><ViewAsProvider><Harness /></ViewAsProvider></AuthProvider></BrowserRouter></QueryClientProvider></StrictMode>,
)
