// Made-up data for the Fleetlix Pay film. Nothing here is a real company, person or payment.
// Riverside Waste, office user Maya Robertson; the hero job J-24817 is an 8 yd skip for Priya Shah,
// £225.00 + VAT = £270.00.
const T = '11111111-1111-4111-8111-111111111111'
const U = '22222222-2222-4222-8222-222222222222'
const JOB = '44444444-4444-4444-8444-000000024817'
const user = {
  id: U, aud: 'authenticated', role: 'authenticated', email: 'maya@riverside-waste.example',
  email_confirmed_at: '2026-01-05T09:00:00Z', app_metadata: { provider: 'email' }, created_at: '2026-01-05T09:00:00Z', factors: [],
  user_metadata: { mfa_prompt_snoozed_until: '2099-01-01T00:00:00Z' },
}
const profile = { id: U, tenant_id: T, role: 'office', full_name: 'Maya Robertson', email: user.email, active: true, section_permissions: {}, has_seen_tour: true }
const tenant = { id: T, name: 'Riverside Waste', active: true, business_type: 'skip_hire', tenant_type: 'carrier', plan: 'depot' }
const account = { id: 'pa-1', tenant_id: T, status: 'live', subscription_active: true, subscription_paid_until: '2027-01-04', feature_enabled: true, environment: 'live' }
const link = (status) => ({
  id: '7c1d2e90-0000-4000-8000-00000000a1b2', tenant_id: T, job_id: JOB, kind: 'payment', provider: 'blink', channel: 'paylink',
  status, amount_pence: 27000, captured_pence: status === 'captured' ? 27000 : null, refunded_pence: 0,
  sent_to_email: 'priya.shah@example.co.uk', paylink_expires_on: '2026-12-11', hold_until_paid: true,
  captured_at: status === 'captured' ? '2026-12-04T09:42:00Z' : null, updated_at: '2026-12-04T09:42:00Z', created_at: '2026-12-04T09:38:00Z',
  blink_transaction_id: status === 'captured' ? 'BL-K7Q2M9TX4R-118204' : null, card_last4: status === 'captured' ? '4242' : null,
  pay_token: status === 'captured' ? '3f9c1e7a5b2d4c6e8f0a1b2c3d4e5f60' : null,
})
export default (phase) => ({
  user,
  users: { office: user },
  tables: {
    profiles: [profile], tenants: [tenant], pay_accounts: [account],
    job_payments: phase === 'link' ? [link('pending')] : phase === 'paid' ? [link('captured')] : [],
  },
  rpc: {},
})
