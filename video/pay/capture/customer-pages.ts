// Renders the customer's side of Fleetlix Pay with the app's own renderers
// (staging line), with made-up data. Offline: nothing here calls Blink or a database.
// Blink's hosted card fields are iframes served by Blink; here a stand-in with Blink's
// class names shows typed (test) card details, laid out by the page's own CSS.
import { writeFileSync, mkdirSync } from 'node:fs'
import { renderPayLinkEmail } from '../../../../STG/shared/pay/email'
import { renderPayPage, type PayPageData } from '../../../../STG/functions/api/pay/_lib/payPage'
import { renderCardForm, renderCardResult } from '../../../../STG/functions/api/pay/_lib/cardPage'
import { renderReceipt } from '../../../../STG/functions/api/pay/_lib/receiptPage'

const OUT = process.argv[2]
mkdirSync(OUT, { recursive: true })
// The film's copies: dark theme pinned, no external scripts (jQuery and Blink's hosted-field script never
// load in the film), and the page's system font stack resolved to Inter, standing in for an iPhone's SF Pro.
const FONT = [400, 500, 600, 700, 800].map((w) => `@font-face{font-family:"SF Pro Text";font-weight:${w};src:url(../fonts/Inter-${w}.woff2) format("woff2")}`).join('')
const write = (name: string, html: string) => writeFileSync(`${OUT}/${name}`, html
  .replace('<html lang="en">', '<html lang="en" data-theme="dark">')
  .replace(/<script[^>]*>[\s\S]*?<\/script>/g, '')
  .replace('</head>', `<style>${FONT}.hf{color:var(--muted);font-size:16px}.hf.typed{color:var(--ink)}</style></head>`))
const N = 'film'
const merchant = { name: 'Riverside Waste', logo: null, brandColor: '#0098C7', phone: '0141 496 0731' }
const AMOUNT = 27000
const base: PayPageData = {
  paymentId: '00000000-0000-4000-8000-000000000001', tenantId: 't', jobId: 'j', status: 'pending', paidByCard: false,
  amountPence: AMOUNT, capturedPence: 0, expiresOn: '2026-12-11', expired: false, jobNumber: 'J-24817',
  customerName: 'Priya Shah', merchantName: merchant.name, merchantLogo: null, merchantPhone: merchant.phone,
  brandColor: merchant.brandColor, bankEnabled: false, bankPending: false, live: true,
} as PayPageData

const mail = renderPayLinkEmail({
  operator: { name: merchant.name, logo: null, brandColor: merchant.brandColor, phone: merchant.phone, replyTo: null },
  customerName: 'Priya', amountPence: AMOUNT, reference: 'J-24817', expiresOn: '2026-12-11',
  paylinkUrl: 'https://secure.fleetlix.app/pay/3f9c1e', balance: false,
} as never, 'pay@fleetlix.app')
write('email.html', mail.html)
writeFileSync(`${OUT}/email.json`, JSON.stringify({ subject: mail.subject, from: mail.from }))

write('pay-open.html', renderPayPage({ nonce: N, data: base, action: '#' }))
write('pay-paid.html', renderPayPage({ nonce: N, data: { ...base, status: 'captured', paidByCard: true, capturedPence: AMOUNT }, action: '#' }))

const field = (cls: string, id: string, ph: string) =>
  `<div class="blink-form__group-child ${cls}"><div class="hostedfield-wrapper"><div><span class="hf" data-f="${id}" data-ph="${ph}">${ph}</span></div></div></div>`
const element = `<label class="field-label">Name on Card</label>
<div class="fieldgroup-container"><input class="blink-form__input--customer-name" name="customer_name" value="Priya Shah"></div>
<label class="field-label">Card Information</label>
<div class="fieldgroup-container">${field('fieldgroup-child--width-12', 'cc', '1234 1234 1234 1234').replace('class="hf"', 'class="hf blink-form__input--card-number"')}${field('', 'exp', 'MM / YY')}${field('', 'cvv', 'CVV')}</div>`
write('card.html', renderCardForm({ nonce: N, action: '#', amountPence: AMOUNT, moto: false, customerName: 'Priya Shah', jobNumber: 'J-24817', elementHtml: element, merchant, backHref: '#' }))
write('card-paid.html', renderCardResult({ nonce: N, outcome: 'paid', paymentId: null, amountPence: AMOUNT, message: null, merchant, backHref: '#' }))
write('card-office.html', renderCardForm({ nonce: N, action: '#', amountPence: 18600, moto: true, customerName: 'Calder Homes Ltd', jobNumber: 'J-24822', elementHtml: element.replace('Priya Shah', 'Calder Homes Ltd'), merchant }))

write('receipt.html', renderReceipt(N, {
  paymentId: '7c1d2e90-0000-4000-8000-00000000a1b2', status: 'captured', amountPence: AMOUNT, refundedPence: 0,
  paidAt: '2026-12-04T09:42:00Z', method: null, provider: 'blink', channel: 'paylink', cardMode: 'ecom', cardLast4: '4242',
  transactionId: 'BL-K7Q2M9TX4R-118204', reference: null, payerName: 'Priya Shah', jobNumber: 'J-24817',
  merchantName: merchant.name, merchantLogo: null, brandColor: merchant.brandColor, merchantPhone: merchant.phone,
}, null))
console.log('wrote', OUT)
