// Film capture harness (scratch worktree only, never committed to the app): the real
// JobPayPanel on its own, against the local fake Supabase.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { queryClient } from './lib/queryClient'
import JobPayPanel from './features/jobs/pay/JobPayPanel'
import type { PayRule, ManualMethod } from './features/jobs/pay/payMoney'

const q = new URLSearchParams(location.search)
function Harness() {
  const [rule, setRule] = useState<PayRule>((q.get('rule') as PayRule) ?? 'before')
  const [method, setMethod] = useState<ManualMethod>('cash')
  const [amount, setAmount] = useState('')
  const [ref, setRef] = useState('')
  return (
    <div className="p-6" style={{ width: Number(q.get('w') ?? 560) }}>
      <div id="panel" className="rounded-xl border border-brand-mist bg-surface-raised p-5">
        <JobPayPanel
          jobId={q.get('job')} grossPence={Number(q.get('gross') ?? 27000)}
          customerEmail={q.get('email') ?? 'priya.shah@example.co.uk'} customerPhone={q.get('phone') ?? '07700 900417'}
          accountCustomer={false} rule={rule} onRule={setRule} paid={false}
          manualMethod={method} onManualMethod={setMethod} manualAmount={amount} onManualAmount={setAmount}
          manualReference={ref} onManualReference={setRef} onMarkPaid={() => {}} onUnmark={() => {}}
        />
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<StrictMode><QueryClientProvider client={queryClient}><Harness /></QueryClientProvider></StrictMode>)
