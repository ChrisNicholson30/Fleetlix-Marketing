// Made-up data for the film. Nothing here is a real company or person.
const T = '11111111-1111-4111-8111-111111111111'
const U = '22222222-2222-4222-8222-222222222222'

const user = {
  id: U, aud: 'authenticated', role: 'authenticated', email: 'maya@riverside-waste.example',
  email_confirmed_at: '2026-01-05T09:00:00Z', app_metadata: { provider: 'email' },
  created_at: '2026-01-05T09:00:00Z', factors: [],
  user_metadata: { mfa_prompt_snoozed_until: '2099-01-01T00:00:00Z' },
}

const profile = {
  id: U, tenant_id: T, role: 'office', full_name: 'Maya Robertson', email: user.email, active: true,
  section_permissions: {}, has_seen_tour: true, sign_in_method: 'password', portal_permission: 'none',
  driver_type: 'hgv', driver_training_override: 'default', created_at: '2026-01-05T09:00:00Z', updated_at: '2026-01-05T09:00:00Z',
}

const tenant = {
  id: T, name: 'Riverside Waste Co.', active: true, business_type: 'skip_hire', tenant_type: 'carrier',
  plan: 'depot', depot_postcode: 'G51 4TD', depot_lat: 55.8580, depot_lng: -4.3290, job_number_prefix: 'RW', created_at: '2026-01-05T09:00:00Z',
}

// ── Drivers and the day's jobs (Thu 03/12/2026) ─────────────────────────────
const D = (n) => `33333333-3333-4333-8333-33333333330${n}`
const drivers = [
  ['Sam Reid', 1], ['Aisha Khan', 2], ['Tom Brodie', 3], ['Euan Grant', 4], ['Lena Novak', 5],
  ['Callum Fraser', 6], ['Dan Whyte', 7], ['Kirsty Moore', 8], ['Priya Shah', 9],
].map(([full_name, n]) => ({ id: D(n), tenant_id: T, role: 'driver', full_name, email: `${full_name.split(' ')[0].toLowerCase()}@riverside-waste.example`, active: true,
  section_permissions: {}, has_seen_tour: true, sign_in_method: 'password', portal_permission: 'none', driver_type: 'hgv', driver_training_override: 'default', created_at: '2026-01-05T09:00:00Z', updated_at: '2026-01-05T09:00:00Z' }))

const REGS = ['KX24 RTL', 'SN73 WHK', 'SF22 KLO', 'SK71 PZD', 'SY23 FNA', 'SJ72 RBE', 'SA24 TCV', 'SN21 DXE', 'SV73 MLU']
let jn = 10460
const job = (driver, hhmm, job_type, customer_name, collect_address, collect_postcode, skip_size, status = 'planned', extra = {}) => {
  const [h, m] = hhmm.split(':').map(Number)
  const at = new Date(Date.UTC(2026, 11, 3, h, m)).toISOString()
  jn += 1
  return { id: `44444444-4444-4444-8444-${String(jn).padStart(12, '0')}`, tenant_id: T, job_number: `RW-${jn}`, job_type, status,
    collect_at: at, customer_name, collect_address, collect_postcode, skip_size, container_type: null, quantity: 1,
    assigned_driver: driver ? D(driver) : null, assigned_driver_name: driver ? drivers[driver - 1].full_name : null, driver_name: driver ? drivers[driver - 1].full_name : null, vehicle_reg: driver ? REGS[driver - 1] : null,
    rolled: false, rollover_queue: null, priority: false, hazardous: false, deleted_at: null, created_at: '2026-12-01T09:00:00Z',
    waste_type: 'Mixed construction', collect_lat: 55.86 + (jn % 7) * 0.004, collect_lng: -4.30 - (jn % 5) * 0.006, navigation_lookup: 'resolved', ...extra }
}
const jobs = [
  job(1, '07:30', 'delivery', 'Bell & Co Builders', '14 Argyle Street, Glasgow', 'G2 8AG', '8', 'delivered'),
  job(1, '09:15', 'collection', 'Fernhill School', 'Fernhill Road, Rutherglen', 'G73 4DA', '6', 'delivered'),
  job(1, '13:15', 'exchange', 'Kelvin Works', '2 Dobbies Loan, Glasgow', 'G4 0JE', '12'),
  job(1, '15:00', 'delivery', 'Moss Lane Garage', '40 Moss Lane, Paisley', 'PA1 2HG', '8'),
  job(2, '08:00', 'delivery', 'Orchard Road Homes', '7 Orchard Road, Clydebank', 'G81 1QW', '6', 'delivered'),
  job(2, '10:00', 'exchange', 'Harbour Flats Ltd', '1 Pacific Quay, Glasgow', 'G51 1DZ', '8', 'on_site'),
  job(2, '12:30', 'collection', 'St Anne’s Church', '20 Whitehill Street, Glasgow', 'G31 2LH', '4'),
  job(3, '08:15', 'collection', 'North Dock Recycling', 'Dock Road, Renfrew', 'PA4 8LS', '40 Yard RoRo', 'delivered'),
  job(3, '10:30', 'delivery', 'Bridge Street Dental', '9 Bridge Street, Glasgow', 'G5 9HT', '4', 'en_route'),
  job(3, '13:30', 'tip_and_return', 'Park Lane Joinery', '55 Park Lane, Hamilton', 'ML3 0QP', '8'),
  job(4, '08:30', 'delivery', 'Ashfield Nursery', '3 Ashfield Street, Glasgow', 'G21 3AZ', '4', 'delivered'),
  job(4, '11:00', 'wait_and_load', 'Merchant Row Café', '18 Merchant Row, Glasgow', 'G1 1LX', '6', 'dispatched'),
  job(4, '14:00', 'exchange', 'Eastgate Builders', '1 Eastgate, Coatbridge', 'ML5 3AA', '12'),
  job(5, '08:00', 'collection', 'North Quay Offices', 'Lancefield Quay, Glasgow', 'G3 8HA', '8', 'delivered'),
  job(5, '10:45', 'delivery', 'Linden Avenue Lofts', '22 Linden Avenue, Glasgow', 'G13 1EN', '6', 'en_route'),
  job(5, '14:30', 'collection', 'Hope Street Studios', '120 Hope Street, Glasgow', 'G2 6LH', '8'),
  job(6, '07:45', 'collection', 'Clyde View Apartments', '5 Riverview Drive, Glasgow', 'G5 8EH', '8', 'delivered'),
  job(6, '10:15', 'exchange', 'Westfield Dental', '30 Westfield Road, Paisley', 'PA2 6PQ', '6', 'on_site'),
  job(6, '13:00', 'delivery', 'Broomhill Lofts', '2 Broomhill Drive, Glasgow', 'G11 7AA', '8'),
  job(6, '15:30', 'collection', 'Kingsway Retail', '50 Kingsway, Glasgow', 'G14 0LL', '12'),
  job(7, '08:00', 'delivery', 'Elm Court Builders', '12 Elm Court, Motherwell', 'ML1 2AB', '8', 'delivered'),
  job(7, '11:15', 'collection', 'Riverbank Cafe', '4 Riverbank Street, Glasgow', 'G43 2XY', '4', 'en_route'),
  job(7, '14:15', 'tip_and_return', 'Langside Homes', '81 Langside Road, Glasgow', 'G42 7JT', '6'),
  job(8, '08:30', 'exchange', 'Govan Works', '10 Helen Street, Glasgow', 'G51 3HQ', '12', 'delivered'),
  job(8, '10:45', 'wait_and_load', 'Southside Kitchens', '9 Pollokshaws Road, Glasgow', 'G41 1PZ', '4', 'dispatched'),
  job(8, '13:45', 'delivery', 'Thornliebank Studios', '7 Main Street, Thornliebank', 'G46 7SH', '8'),
  job(9, '07:30', 'delivery', 'Ashgrove Primary', '1 Ashgrove Road, Bearsden', 'G61 1AB', '6', 'delivered'),
  job(9, '09:45', 'collection', 'Barrland Joinery', '3 Barrland Street, Glasgow', 'G41 1QH', '8', 'delivered'),
  job(9, '12:00', 'exchange', 'Kelvinhaugh Flats', '40 Kelvinhaugh Street, Glasgow', 'G3 8NU', '8'),
]
// The hero job: a website booking for Calder Homes, waiting in Unallocated.
const HERO = job(null, '11:30', 'exchange', 'Calder Homes Ltd', 'Linden Park, Govan Road, Glasgow', 'G51 2SE', '8', 'booked',
  { waste_type: 'Mixed construction and demolition', source: 'website' })
jobs.push(HERO)
const ticket = (phase) => ({
  id: 9001, tenant_id: T, ticket_number: 'T-20418', status: phase === 'weighed' || phase === 'done' ? 'completed' : 'open', direction: 'in', weigh_type: 'two_pass',
  weighing_location: 'internal', job_id: HERO.id, customer_name: 'Calder Homes Ltd', customer_id: null, vehicle_reg: 'KX24 RTL', haulier_name: 'Riverside Waste Co.',
  material: 'Mixed construction and demolition waste', ewc_code: '17 09 04', container_type: '8 yard skip', gross_kg: 18420, gross_source: 'indicator',
  tare_kg: phase === 'weighed' || phase === 'done' ? 11060 : null, tare_source: phase === 'weighed' || phase === 'done' ? 'stored' : null,
  net_kg: phase === 'weighed' || phase === 'done' ? 7360 : null, first_weight_at: '2026-12-03T11:49:00Z', second_weight_at: phase === 'weighed' || phase === 'done' ? '2026-12-03T11:52:00Z' : null,
  ticket_date: '2026-12-03', reporting_date: '2026-12-03', created_at: '2026-12-03T11:49:00Z', updated_at: '2026-12-03T11:49:00Z', created_by_name: 'Jamie Kerr', weighed_by_name: 'Jamie Kerr',
  site_name: 'Riverside Depot', booking_category: 'skip', expected_at: '2026-12-03T11:45:00Z',
  ...(phase === 'weighed' || phase === 'done' ? {
    wtn_number: 'WTN-20418', wtn_revision: 1, wtn_generated_at: '2026-12-03T11:52:00Z', wtn_generated_by_name: 'Jamie Kerr',
    wtn_signed_at: phase === 'done' ? '2026-12-03T11:53:00Z' : null, wtn_signed_by_name: phase === 'done' ? 'Maya Robertson' : null,
    wtn_document: {
      transferorName: 'Calder Homes Ltd', transferorAddress: 'Linden Park, Govan Road, Glasgow', transferorPostcode: 'G51 2SE',
      transfereeName: 'Riverside Waste Co.', transfereeAddress: 'Riverside Depot, Glasgow', transfereePostcode: 'G51 4TD',
      transferorStatus: 'Producer of the waste', transfereeStatus: 'Permit or licence holder', producer: true, importer: false,
      sicCode: '41.20 Construction of buildings', carrierName: 'Riverside Waste Co.', carrierRegistration: 'WCR/R/0000001', receiverAuthorisation: 'WML/L/0000001',
      transferDate: '2026-12-03', transferTime: '11:52', transferPlace: 'Riverside Depot, Glasgow', transferPostcode: 'G51 4TD',
      description: 'Mixed construction and demolition waste', composition: 'Brick, timber, plasterboard and packaging', containment: '8 yard skip',
      ewcCode: '17 09 04', hierarchyConfirmed: true,
      number: 'WTN-20418', ticketNumber: 'T-20418', vehicleReg: 'KX24 RTL', quantityKg: 7360, createdAt: '2026-12-03T11:52:00Z', createdBy: 'Jamie Kerr',
    } } : {}),
})
const walkaround = { id: 'wa-1', tenant_id: T, driver_id: D(1), check_kind: 'walkaround', submitted_at: '2026-12-03T06:52:00Z', vehicle_reg: 'KX24 RTL', defects: [], status: 'ok' }

const yardUser = { id: '55555555-5555-4555-8555-555555555501', tenant_id: T, role: 'yard', full_name: 'Jamie Kerr', email: 'yard@riverside-waste.example', active: true,
  section_permissions: {}, has_seen_tour: true, sign_in_method: 'password', portal_permission: 'none', driver_type: 'hgv', driver_training_override: 'default', created_at: '2026-01-05T09:00:00Z', updated_at: '2026-01-05T09:00:00Z' }
const userFor = (p) => ({ ...user, id: p.id, email: p.email })
export default (phase) => {
  // phase: start (hero job unallocated) · assigned · onsite · weighed · done
  const hero = { ...HERO }
  if (phase !== 'start') Object.assign(hero, { assigned_driver: D(1), assigned_driver_name: 'Sam Reid', driver_name: 'Sam Reid', vehicle_reg: 'KX24 RTL', status: 'dispatched' })
  if (phase === 'enroute') hero.status = 'en_route'
  if (phase === 'onsite') hero.status = 'on_site'
  if (phase === 'weighed' || phase === 'done') hero.status = 'delivered'
  const allJobs = jobs.map((j) => (j.id === HERO.id ? hero : j))
  return {
  user,
  users: { office: user, driver: userFor(drivers[0]), yard: userFor(yardUser) },
  tables: {
    profiles: [profile, ...drivers, yardUser],
    jobs: allJobs,
    walkaround_reports: [walkaround],
    weighbridge_tickets: phase === 'start' || phase === 'assigned' || phase === 'enroute' ? [] : [ticket(phase === 'onsite' ? 'onsite' : phase)],
    tenants: [tenant],
  },
  rpc: {
    my_context: { __by: {
      yard: { userId: yardUser.id, homeTenantId: T, tenantId: T, valid: true, switched: false, role: 'yard', extraRoles: [], canLockJobs: false,
        companies: [{ id: T, name: tenant.name, logo: null, home: true, role: 'yard', organisationId: null }], organisations: [] },
      driver: { userId: D(1), homeTenantId: T, tenantId: T, valid: true, switched: false, role: 'driver', extraRoles: [], canLockJobs: false,
        companies: [{ id: T, name: tenant.name, logo: null, home: true, role: 'driver', organisationId: null }], organisations: [] },
      office: { userId: U, homeTenantId: T, tenantId: T, valid: true, switched: false, role: 'office', extraRoles: [], canLockJobs: true,
      companies: [{ id: T, name: tenant.name, logo: null, home: true, role: 'office', organisationId: null }], organisations: [] } } },
    active_platform_notices: [], active_internal_notices: [], conversation_list: [], network_context: null,
    is_platform_admin: false, my_manual_trial: null,
  },
}
}
