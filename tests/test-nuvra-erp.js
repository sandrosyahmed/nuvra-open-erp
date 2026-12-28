const assert = require('assert');
const { NuvraERPEngine } = require('../apps/nuvra-erp-core.js');

const erp = new NuvraERPEngine('shop-flow', null);

// 1. Seeded Trial Balance MUST be 100% balanced (Debit === Credit)
const tb0 = erp.getTrialBalance();
assert.strictEqual(tb0.isBalanced, true);
assert.strictEqual(tb0.totalDebit, tb0.totalCredit);
assert.ok(tb0.totalDebit > 0);

// 2. IFRS Unbalanced Journal Entry MUST be rejected!
assert.throws(() => {
  erp.postJournalEntry({
    refDoc: 'TEST-BAD',
    description: 'Unbalanced test',
    lines: [{ account: '1010', debit: 500, credit: 0 }, { account: '4000', debit: 0, credit: 400 }]
  });
}, /Unbalanced Journal Rejected/);

// 3. ISO 27001 RBAC Enforcement: AUDITOR cannot create PO or issue Credit Notes
erp.setRole('AUDITOR');
assert.throws(() => erp.createPurchaseOrder({ supplier: 'Test', item: 'X', qty: 2, unitCost: 100 }), /RBAC Denied/);
assert.throws(() => erp.issueCreditNote(erp.state.invoices[0].id), /RBAC Denied/);

// 4. ISO 9001 P2P QC Fail -> Quarantines PO & opens NCR (does NOT post to Inventory!)
erp.setRole('PROCUREMENT');
const poFail = erp.createPurchaseOrder({ supplier: 'Vendor B', item: 'Damaged Batch', qty: 4, unitCost: 500 });
const grnFail = erp.receiveGRN(poFail.id, 'FAIL', 'Color defect');
assert.strictEqual(grnFail.status, 'QUARANTINE');
assert.strictEqual(erp.state.ncrReports.length, 1);

// 5. O2C Tax Invoice -> Payment -> Credit Note Reversal -> Trial Balance STILL 100% Balanced!
erp.setRole('ADMIN');
const inv = erp.postInvoice({ customer: 'Riyadh Corp', item: 'Cashmere Hoodie', qty: 2, unitPrice: 1350, unitCost: 620, vatPct: 14 });
assert.strictEqual(inv.status, 'POSTED');
assert.strictEqual(inv.vatAmt, Math.round(2700 * 0.14 * 100) / 100);
const cnId = erp.issueCreditNote(inv.id, 'Wrong size delivered');
assert.ok(cnId.startsWith('CN-2026-'));
assert.strictEqual(inv.status, 'REVERSED');

const tb1 = erp.getTrialBalance();
assert.strictEqual(tb1.isBalanced, true);
assert.strictEqual(tb1.totalDebit, tb1.totalCredit);
assert.ok(erp.state.auditLog.length >= 10);
assert.ok(erp.state.auditLog[0].hash.startsWith('SHA-'));

// 6. HR & Multi-Branch Payroll -> Posts Balanced IFRS JE (DR 6000 / CR 1010) & enforces RBAC
erp.setRole('AUDITOR');
assert.throws(() => erp.runPayroll('ALL'), /RBAC Denied/);
erp.setRole('ACCOUNTANT');
const payRun = erp.runPayroll('HQ — Cairo');
assert.ok(payRun.id.startsWith('PAY-2026-'));
assert.strictEqual(payRun.total, 28500);

const tb2 = erp.getTrialBalance();
assert.strictEqual(tb2.isBalanced, true);
assert.strictEqual(tb2.totalDebit, tb2.totalCredit);

// 7. 2026-2027 ZATCA/ETA TLV QR + Executive Cashflow Forecast + FactoryOS Manufacturing ERP
const tlv = erp.generateZatcaTlv(inv);
assert.ok(tlv && tlv.length > 20);
const fc = erp.getExecutiveForecast();
assert.strictEqual(typeof fc.projected30d, 'number');
assert.ok(Array.isArray(fc.alerts) && fc.alerts.length >= 1);

const mfg = new NuvraERPEngine('factory-os', null);
assert.strictEqual(mfg.getTrialBalance().isBalanced, true);

console.log('✅ All 7 Nuvra ISO-9001 / ISO-27001 / IFRS + HR Payroll + ZATCA QR + FactoryOS ERP tests PASSED! (Balanced DR=CR=' + tb2.totalDebit + ')');

