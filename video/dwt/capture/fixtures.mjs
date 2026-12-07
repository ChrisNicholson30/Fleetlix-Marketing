// Made-up data for the Scottish digital waste tracking film. Nothing here is a real company, person,
// site, permit or Defra record. Riverside Waste (Glasgow), office user Maya Robertson; the hero job
// RW-24851 is a collection for Calder Homes Ltd, weighed in at the Riverside Depot.
//
// phase:
//   ask    the job is weighed and its WTN generated, own-site not yet ticked ("Needs a DEFRA receipt")
//   own    own-site ticked, no waste items yet ("Fill from WTN")
//   check  one waste item filled from the WTN, container still blank: the app flags it before Defra sees it
//   ready  the item is valid (Waste items valid ✓), WTN waiting for sign-off
//   filed  WTN signed: sent automatically, Defra's Waste Tracking ID saved on the job
const T = '11111111-1111-4111-8111-111111111111'
const U = '22222222-2222-4222-8222-222222222222'
const JOB = '44444444-4444-4444-8444-000000024851'
const SITE = '66666666-6666-4666-8666-000000000001'
const user = {
  id: U, aud: 'authenticated', role: 'authenticated', email: 'maya@riverside-waste.example',
  email_confirmed_at: '2026-01-05T09:00:00Z', app_metadata: { provider: 'email' }, created_at: '2026-01-05T09:00:00Z', factors: [],
  user_metadata: { mfa_prompt_snoozed_until: '2099-01-01T00:00:00Z' },
}
const profile = {
  id: U, tenant_id: T, role: 'office', full_name: 'Maya Robertson', email: user.email, active: true, section_permissions: {}, has_seen_tour: true,
  sign_in_method: 'password', portal_permission: 'none', driver_type: 'hgv', driver_training_override: 'default', created_at: '2026-01-05T09:00:00Z', updated_at: '2026-01-05T09:00:00Z',
}
const tenant = {
  id: T, name: 'Riverside Waste', active: true, business_type: 'skip_hire', tenant_type: 'carrier', plan: 'depot', job_number_prefix: 'RW',
  depot_postcode: 'G51 4TD', defra_enabled: true, defra_environment: 'live', defra_site_name: 'Riverside Depot', defra_site_postcode: 'G51 4TD',
  defra_default_ewc_codes: [], defra_default_disposal_recovery_code: 'R13', created_at: '2026-01-05T09:00:00Z',
}
const site = {
  id: SITE, tenant_id: T, name: 'Riverside Depot', address: 'Riverside Depot, Govan, Glasgow', postcode: 'G51 4TD', active: true,
  defra_api_code: 'film-site-code', defra_authorisation_number: 'PPC/A/0000001', defra_default_disposal_recovery_code: 'R13', exemption_numbers: [],
  created_at: '2026-01-05T09:00:00Z', updated_at: '2026-01-05T09:00:00Z',
}
const ewc = [
  ['170904', 'mixed construction and demolition wastes other than those mentioned in 17 09 01, 17 09 02 and 17 09 03', false],
  ['170903', 'other construction and demolition wastes (including mixed wastes) containing hazardous substances', true],
  ['170107', 'mixtures of concrete, bricks, tiles and ceramics other than those mentioned in 17 01 06', false],
  ['170201', 'wood', false], ['170802', 'gypsum-based construction materials other than those mentioned in 17 08 01', false],
  ['200301', 'mixed municipal waste', false], ['200201', 'biodegradable waste', false], ['150106', 'mixed packaging', false],
].map(([code, description, is_hazardous]) => ({ code, description, is_hazardous, chapter: code.slice(0, 2), sub_chapter: code.slice(0, 4), entry_type_desc: is_hazardous ? 'Absolute hazardous' : 'Absolute non-hazardous', synced_at: '2026-12-06T02:00:00Z' }))
const containers = [['SKI', 'Skip'], ['RORO', 'Roll-on roll-off container'], ['WBI', 'Wheelie bin'], ['BAG', 'Bag'], ['TNK', 'Tank']]
  .map(([code, description]) => ({ code, description, synced_at: '2026-12-06T02:00:00Z' }))
const drCodes = [['R13', 'Storage of waste pending any of the operations numbered R1 to R12', true], ['R5', 'Recycling/reclamation of other inorganic materials', false], ['D1', 'Deposit into or on to land', false]]
  .map(([code, description, x]) => ({ code, description, is_not_recovery_to_final_product: x, synced_at: '2026-12-06T02:00:00Z' }))

const job = (phase) => ({
  id: JOB, tenant_id: T, job_number: 'RW-24851', job_type: 'collection', status: 'completed', customer_name: 'Calder Homes Ltd',
  collect_at: '2026-12-31T10:30:00Z', collect_address: 'Linden Park, Govan Road, Glasgow', collect_postcode: 'G51 2SE', skip_size: '8',
  container_type: '8 yard skip', quantity: 1, unit: 'skip', waste_type: 'Mixed construction and demolition', waste_description: 'Mixed construction and demolition waste',
  ewc_code: '17 09 04', hazardous: false, weighed_gross_kg: 18420, weighed_tare_kg: 11060, weighed_net_kg: 7360, weighbridge_ticket_number: 'T-20512',
  assigned_driver_name: 'Sam Reid', driver_name: 'Sam Reid', vehicle_reg: 'KX24 RTL', receiving_site_id: SITE,
  wtn_number: 'WTN-20512', wtn_generated_at: '2026-12-31T11:52:00Z',
  wtn_signed_at: phase === 'filed' ? '2026-12-31T11:54:00Z' : null, wtn_signed_by_name: phase === 'filed' ? 'Maya Robertson' : null,
  defra_own_site: phase !== 'ask', defra_means_of_transport: 'Road', defra_no_consignment_reason: 'NON_HAZ_WASTE_TRANSFER',
  defra_submission_status: phase === 'filed' ? 'submitted' : null, defra_waste_tracking_id: phase === 'filed' ? '27GL4KXQM' : null,
  defra_submitted_at: phase === 'filed' ? '2026-12-31T11:54:20Z' : null,
  rolled: false, priority: false, deleted_at: null, created_at: '2026-12-29T09:00:00Z', updated_at: '2026-12-31T11:52:00Z',
})
const item = (phase) => ({
  id: '77777777-7777-4777-8777-000000000001', tenant_id: T, job_id: JOB, ewc_codes: ['170904'],
  waste_description: 'Mixed construction and demolition waste', physical_form: 'Mixed',
  container_type_code: phase === 'check' ? '' : 'SKI', number_of_containers: 1, weight_metric: 'Tonnes', weight_amount: 7.36, weight_is_estimate: false,
  contains_hazardous: false, hazardous: null, contains_pops: false, pops: null, disposal_recovery_codes: null,
  created_at: '2026-12-31T11:53:00Z', updated_at: '2026-12-31T11:53:00Z',
})

export default (phase = 'ask') => ({
  user,
  users: { office: user },
  tables: {
    profiles: [profile], tenants: [tenant], sites: [site], jobs: [job(phase)],
    job_waste_items: ['check', 'ready', 'filed'].includes(phase) ? [item(phase)] : [],
    defra_ewc_codes: ewc, defra_container_types: containers, defra_disposal_recovery_codes: drCodes,
    defra_hazardous_property_codes: [], defra_pop_names: [],
  },
  rpc: {
    my_context: { userId: U, homeTenantId: T, tenantId: T, valid: true, switched: false, role: 'office', extraRoles: [], canLockJobs: true,
      companies: [{ id: T, name: tenant.name, logo: null, home: true, role: 'office', organisationId: null }], organisations: [] },
    active_platform_notices: [], active_internal_notices: [], conversation_list: [], network_context: null,
    is_platform_admin: false, my_manual_trial: null,
  },
})
