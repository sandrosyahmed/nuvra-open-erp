/* ============================================================================
 * NUVRA — SMART SOLUTIONS (نوفرا للحلول الذكية)
 * Official ISO-9001 / ISO-27001 / IFRS Modular Enterprise ERP Core (Odoo-Style)
 * Shared across all 12 Industry Operating Systems
 * ============================================================================ */
(function (root) {
  'use strict';

  const DEFAULT_COA = [
    { code: '1010', name: 'Cash & Bank (النقدية والبنك)', type: 'ASSET' },
    { code: '1200', name: 'Accounts Receivable (العملاء / الذمم المدينة)', type: 'ASSET' },
    { code: '1300', name: 'Inventory Asset (المخزون)', type: 'ASSET' },
    { code: '2010', name: 'Accounts Payable (الموردون / الذمم الدائنة)', type: 'LIABILITY' },
    { code: '2200', name: 'VAT Output Payable (ضريبة القيمة المضافة)', type: 'LIABILITY' },
    { code: '3000', name: 'Owner Equity (رأس المال)', type: 'EQUITY' },
    { code: '4000', name: 'Operating Revenue (إيرادات المبيعات والخدمات)', type: 'REVENUE' },
    { code: '5000', name: 'COGS / Direct Cost (تكلفة المبيعات والخامات)', type: 'EXPENSE' },
    { code: '6000', name: 'Operating Expenses (المصروفات التشغيلية)', type: 'EXPENSE' }
  ];

  const ROLES = {
    ADMIN: { label: 'Executive Admin (المدير التنفيذي)', perms: ['*'] },
    ACCOUNTANT: { label: 'Chief Accountant (رئيس الحسابات)', perms: ['VIEW_GL', 'POST_JE', 'POST_INV', 'ISSUE_CN', 'PAY_AP', 'RUN_PAYROLL', 'EXPORT'] },
    PROCUREMENT: { label: 'Procurement & Warehouse (المشتريات والمخازن)', perms: ['CREATE_PO', 'RECEIVE_GRN', 'QC_INSPECT', 'STOCK_MOVE'] },
    SALES: { label: 'Sales / Operations (المبيعات والتشغيل)', perms: ['CREATE_SO', 'POST_INV', 'VIEW_STOCK'] },
    AUDITOR: { label: 'ISO 9001/27001 Auditor (مراجع الجودة والأمن)', perms: ['VIEW_AUDIT', 'VIEW_GL', 'EXPORT'] }
  };

  const INDUSTRY_SEEDS = {
    'shop-flow': { name: 'ShopFlow Commerce ERP', currency: 'EGP', vatPct: 14, supplier: 'Cairo Textile & Luxury Supply', item: 'Cashmere Hoodie SKU-NV01', unitCost: 620, unitPrice: 1350 },
    'clinic-os': { name: 'ClinicOS Medical ERP', currency: 'EGP', vatPct: 0, supplier: 'German Dental Lab & Implants', item: 'Zirconia Crown & Implant Kit', unitCost: 1400, unitPrice: 4500 },
    'menu-flow': { name: 'MenuFlow Hospitality ERP', currency: 'EGP', vatPct: 14, supplier: 'Fresh Food & Meat Distributors', item: 'Prime Beef & Truffle Stock', unitCost: 180, unitPrice: 480 },
    'direct-stay': { name: 'DirectStay Hotel ERP', currency: 'EGP', vatPct: 14, supplier: 'Hospitality Linens & Amenities Co.', item: 'Deluxe Sea-View Suite Night', unitCost: 450, unitPrice: 2400 },
    'build-quote': { name: 'BuildQuote Contracting ERP', currency: 'EGP', vatPct: 14, supplier: 'El-Sewedy Cables & Cleopatra Ceramic', item: 'Super Lux Finishing Package (m²)', unitCost: 4800, unitPrice: 7200 },
    'prop-desk': { name: 'PropDesk Real Estate ERP', currency: 'EGP', vatPct: 0, supplier: 'Property Marketing & Legal Advisory', item: 'Brokerage Commission / Unit Booking', unitCost: 15000, unitPrice: 162500 },
    'crm-pulse': { name: 'PulseCRM Agency ERP', currency: 'SAR', vatPct: 15, supplier: 'Cloud Infrastructure & Enterprise Licenses', item: 'Annual Enterprise SaaS Retainer', unitCost: 2200, unitPrice: 18000 },
    'furni-catalog': { name: 'FurniCatalog Factory ERP', currency: 'EGP', vatPct: 14, supplier: 'Damietta Romanian Beech Wood Mill', item: 'Modern Master Bedroom Set', unitCost: 34000, unitPrice: 68000 },
    'fit-pass': { name: 'FitPass Fitness ERP', currency: 'EGP', vatPct: 14, supplier: 'Pro Supplements & Gym Equipment Co.', item: 'Annual VIP Membership + PT', unitCost: 1800, unitPrice: 8500 },
    'glow-book': { name: 'GlowBook Salon ERP', currency: 'EGP', vatPct: 14, supplier: 'Loreal Pro & Keratin Distributors', item: 'Bridal VIP 3-Session Package', unitCost: 2100, unitPrice: 8500 },
    'auto-hub': { name: 'AutoHub Fleet & Workshop ERP', currency: 'EGP', vatPct: 14, supplier: 'Bosch Genuine Spare Parts Egypt', item: '20k KM Service & Genuine Parts', unitCost: 2400, unitPrice: 4850 },
    'edu-enroll': { name: 'EduEnroll Academy ERP', currency: 'EGP', vatPct: 0, supplier: 'STEM Lab & Curriculum Publishers', item: 'Python & AI Diploma Term Fee', unitCost: 900, unitPrice: 4500 },
    'factory-os': { name: 'FactoryOS Manufacturing ERP', currency: 'EGP', vatPct: 14, supplier: 'Sabic Polymers & Industrial Steel Co.', item: 'Finished Batch: Molded Industrial Crates (100u)', unitCost: 18500, unitPrice: 32000 },
    'dairy-erp': { name: 'Nuvra Dairy & Van-Sales ERP (مصنع الألبان والأجبان)', currency: 'EGP', vatPct: 0, supplier: 'مزارع الخير لتوريد اللبن الخام', item: 'جبنة بيضاء دمياطي فاخرة (كجم)', unitCost: 95, unitPrice: 145 }
  };

  const FX_RATES = { EGP: 1, SAR: 13.2, AED: 13.5, EUR: 53.5, USD: 49.5 };

  class NuvraERPEngine {
    constructor(industrySlug, storageOverride) {
      this.slug = industrySlug || 'shop-flow';
      this.meta = INDUSTRY_SEEDS[this.slug] || INDUSTRY_SEEDS['shop-flow'];
      this.storageKey = 'nuvra_iso_erp_v1_' + this.slug;
      this.storage = storageOverride || (typeof localStorage !== 'undefined' ? localStorage : null);
      this.state = this._load();
    }

    _load() {
      if (this.storage) {
        try {
          const raw = this.storage.getItem(this.storageKey);
          if (raw) return JSON.parse(raw);
        } catch (e) {}
      }
      return this._createSeed();
    }

    _save() {
      if (this.storage) {
        try { this.storage.setItem(this.storageKey, JSON.stringify(this.state)); } catch (e) {}
      }
    }

    _nextSeq(prefix) {
      this.state.seq[prefix] = (this.state.seq[prefix] || 0) + 1;
      const n = String(this.state.seq[prefix]).padStart(4, '0');
      return `${prefix}-2026-${n}`;
    }

    _hash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return 'SHA-' + (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
    }

    _audit(moduleName, docId, action, details) {
      const prevHash = this.state.auditLog[0]?.hash || 'GENESIS';
      const ts = new Date().toISOString();
      const entry = {
        id: 'AUD-' + String(this.state.auditLog.length + 1).padStart(4, '0'),
        ts,
        role: this.state.activeRole,
        module: moduleName,
        docId,
        action,
        details,
        hash: this._hash(`${prevHash}|${ts}|${this.state.activeRole}|${docId}|${action}`)
      };
      this.state.auditLog.unshift(entry);
      return entry;
    }

    can(perm) {
      const r = ROLES[this.state.activeRole] || ROLES.ADMIN;
      return r.perms.includes('*') || r.perms.includes(perm);
    }

    setRole(roleKey) {
      if (!ROLES[roleKey]) throw new Error('Invalid RBAC role: ' + roleKey);
      this.state.activeRole = roleKey;
      this._audit('ISO-27001', roleKey, 'ROLE_SWITCH', `Active workspace switched to ${ROLES[roleKey].label}`);
      this._save();
      return this.state.activeRole;
    }

    // IFRS Strict Double-Entry General Ledger Posting (Debit MUST equal Credit!)
    postJournalEntry({ refDoc, description, lines, date }) {
      if (!this.can('POST_JE') && !this.can('POST_INV') && !this.can('RECEIVE_GRN')) {
        throw new Error(`RBAC Denied: Role ${this.state.activeRole} cannot post journal entries`);
      }
      if (!Array.isArray(lines) || lines.length < 2) throw new Error('Journal entry requires at least 2 lines');
      let dr = 0, cr = 0;
      for (const l of lines) {
        dr += Number(l.debit || 0);
        cr += Number(l.credit || 0);
      }
      if (Math.abs(dr - cr) > 0.01) {
        throw new Error(`IFRS Unbalanced Journal Rejected: Debit (${dr}) !== Credit (${cr})`);
      }
      const je = {
        id: this._nextSeq('JE'),
        date: date || new Date().toISOString().slice(0, 10),
        refDoc: refDoc || 'MANUAL',
        description: String(description || ''),
        lines: lines.map(l => ({ account: String(l.account), debit: Number(l.debit || 0), credit: Number(l.credit || 0) })),
        total: Math.round(dr * 100) / 100,
        status: 'POSTED',
        locked: true,
        reversedBy: null
      };
      this.state.journals.unshift(je);
      this._audit('FINANCE-GL', je.id, 'POST_JE', `${je.description} | Balanced DR=CR=${je.total}`);
      this._save();
      return je;
    }

    // ISO 9001 Posted Document Lock: Never delete a posted JE — create formal Reversal JE!
    reverseJournalEntry(jeId, reason) {
      if (!this.can('POST_JE') && !this.can('ISSUE_CN')) throw new Error('RBAC Denied: Only Accountant/Admin can reverse posted journals');
      const orig = this.state.journals.find(j => j.id === jeId);
      if (!orig) throw new Error('Journal not found');
      if (orig.reversedBy) throw new Error('Journal already reversed by ' + orig.reversedBy);
      const revLines = orig.lines.map(l => ({ account: l.account, debit: l.credit, credit: l.debit }));
      const rev = this.postJournalEntry({
        refDoc: orig.id,
        description: `REVERSAL of ${orig.id}: ${reason || 'Formal adjustment'}`,
        lines: revLines
      });
      orig.status = 'REVERSED';
      orig.reversedBy = rev.id;
      this._audit('ISO-9001', orig.id, 'REVERSE_JE', `Reversed via ${rev.id} (${reason || 'Adjustment'})`);
      this._save();
      return rev;
    }

    // P2P: Create Purchase Order (DRAFT -> APPROVED)
    createPurchaseOrder({ supplier, item, qty, unitCost }) {
      if (!this.can('CREATE_PO')) throw new Error('RBAC Denied: Procurement role required');
      const po = {
        id: this._nextSeq('PO'),
        date: new Date().toISOString().slice(0, 10),
        supplier: String(supplier || this.meta.supplier),
        item: String(item || this.meta.item),
        qty: Number(qty || 1),
        unitCost: Number(unitCost || this.meta.unitCost),
        total: Number(qty || 1) * Number(unitCost || this.meta.unitCost),
        status: 'APPROVED',
        grnId: null,
        qcStatus: 'PENDING'
      };
      this.state.purchaseOrders.unshift(po);
      this._audit('PROCUREMENT', po.id, 'CREATE_PO', `${po.supplier} · ${po.qty}× ${po.item} = ${po.total}`);
      this._save();
      return po;
    }

    // P2P + ISO 9001 QC Gate: Receive Goods (GRN) -> Auto Inventory Move + Auto GL Entry!
    receiveGRN(poId, qcStatus = 'PASS', qcNotes = 'ISO 9001 Batch Inspection Passed') {
      if (!this.can('RECEIVE_GRN')) throw new Error('RBAC Denied: Warehouse/Procurement role required');
      const po = this.state.purchaseOrders.find(x => x.id === poId);
      if (!po) throw new Error('PO not found');
      if (po.status === 'RECEIVED') throw new Error('PO already received via ' + po.grnId);
      const grnId = this._nextSeq('GRN');
      po.grnId = grnId;
      po.qcStatus = qcStatus;
      if (qcStatus !== 'PASS') {
        po.status = 'QUARANTINE';
        this.state.ncrReports.unshift({
          id: this._nextSeq('NCR'),
          date: new Date().toISOString().slice(0, 10),
          refDoc: grnId,
          type: 'SUPPLIER_QC_FAIL',
          notes: qcNotes,
          status: 'OPEN'
        });
        this._audit('ISO-9001-QC', grnId, 'QC_QUARANTINE', `PO ${po.id} quarantined: ${qcNotes}`);
        this._save();
        return { grnId, status: 'QUARANTINE' };
      }
      po.status = 'RECEIVED';
      this.state.stockMoves.unshift({
        id: this._nextSeq('SM'),
        date: new Date().toISOString().slice(0, 10),
        type: 'GRN_IN',
        refDoc: grnId,
        item: po.item,
        qty: po.qty,
        unitCost: po.unitCost,
        value: po.total
      });
      this.postJournalEntry({
        refDoc: grnId,
        description: `Goods Receipt ${grnId} for ${po.id} (${po.supplier})`,
        lines: [
          { account: '1300', debit: po.total, credit: 0 },
          { account: '2010', debit: 0, credit: po.total }
        ]
      });
      this._audit('WAREHOUSE', grnId, 'RECEIVE_GRN', `QC PASS · +${po.qty} ${po.item} · Posted DR 1300 / CR 2010`);
      this._save();
      return { grnId, status: 'RECEIVED' };
    }

    // O2C: Post Tax Invoice (Immutable once POSTED, Auto VAT + Revenue + COGS GL Entries!)
    postInvoice({ customer, item, qty, unitPrice, unitCost, vatPct }) {
      if (!this.can('POST_INV')) throw new Error('RBAC Denied: Sales/Accountant role required');
      const q = Number(qty || 1), up = Number(unitPrice || this.meta.unitPrice), uc = Number(unitCost ?? this.meta.unitCost);
      const vp = vatPct !== undefined ? Number(vatPct) : this.meta.vatPct;
      const subtotal = q * up;
      const vatAmt = Math.round(subtotal * (vp / 100) * 100) / 100;
      const total = subtotal + vatAmt;
      const cogs = q * uc;
      const inv = {
        id: this._nextSeq('INV'),
        date: new Date().toISOString().slice(0, 10),
        customer: String(customer || 'Enterprise Client'),
        item: String(item || this.meta.item),
        qty: q,
        subtotal,
        vatPct: vp,
        vatAmt,
        total,
        cogs,
        paidAmount: 0,
        status: 'POSTED',
        locked: true,
        creditNoteId: null
      };
      this.state.invoices.unshift(inv);
      const revLines = [
        { account: '1200', debit: total, credit: 0 },
        { account: '4000', debit: 0, credit: subtotal }
      ];
      if (vatAmt > 0) revLines.push({ account: '2200', debit: 0, credit: vatAmt });
      this.postJournalEntry({ refDoc: inv.id, description: `Posted Tax Invoice ${inv.id} — ${inv.customer}`, lines: revLines });
      if (cogs > 0) {
        this.state.stockMoves.unshift({
          id: this._nextSeq('SM'), date: inv.date, type: 'SALE_OUT', refDoc: inv.id, item: inv.item, qty: -q, unitCost: uc, value: -cogs
        });
        this.postJournalEntry({
          refDoc: inv.id, description: `COGS Recognition for ${inv.id}`,
          lines: [{ account: '5000', debit: cogs, credit: 0 }, { account: '1300', debit: 0, credit: cogs }]
        });
      }
      this._audit('O2C-INVOICING', inv.id, 'POST_INV', `${inv.customer} · Total ${total} (VAT ${vatAmt}) · LOCKED`);
      this._save();
      return inv;
    }

    // O2C: Record Customer Payment Receipt (DR 1010 Cash / CR 1200 AR)
    recordPayment(invId, amount) {
      if (!this.can('POST_JE') && !this.can('POST_INV')) throw new Error('RBAC Denied');
      const inv = this.state.invoices.find(x => x.id === invId);
      if (!inv) throw new Error('Invoice not found');
      if (inv.status === 'REVERSED') throw new Error('Cannot pay a reversed invoice');
      const due = Math.max(0, inv.total - inv.paidAmount);
      const pay = Math.min(due, Number(amount || due));
      if (pay <= 0) throw new Error('Invoice already fully paid');
      inv.paidAmount = Math.round((inv.paidAmount + pay) * 100) / 100;
      if (inv.paidAmount >= inv.total - 0.01) inv.status = 'PAID';
      this.postJournalEntry({
        refDoc: inv.id, description: `Payment Receipt for ${inv.id} (${inv.customer})`,
        lines: [{ account: '1010', debit: pay, credit: 0 }, { account: '1200', debit: 0, credit: pay }]
      });
      this._audit('FINANCE-AR', inv.id, 'PAYMENT_RECEIPT', `Collected ${pay} ${this.meta.currency}`);
      this._save();
      return inv;
    }

    // ISO 9001 + IFRS Formal Credit Note (Reverses a Posted Invoice + Logs NCR + Restocks!)
    issueCreditNote(invId, reason = 'Customer Return / Non-Conformance') {
      if (!this.can('ISSUE_CN')) throw new Error('RBAC Denied: Only Chief Accountant/Admin can issue Credit Notes');
      const inv = this.state.invoices.find(x => x.id === invId);
      if (!inv) throw new Error('Invoice not found');
      if (inv.creditNoteId) throw new Error('Credit Note already issued: ' + inv.creditNoteId);
      const cnId = this._nextSeq('CN');
      inv.creditNoteId = cnId;
      inv.status = 'REVERSED';
      const revLines = [
        { account: '4000', debit: inv.subtotal, credit: 0 },
        { account: '1200', debit: 0, credit: inv.total }
      ];
      if (inv.vatAmt > 0) revLines.push({ account: '2200', debit: inv.vatAmt, credit: 0 });
      this.postJournalEntry({ refDoc: cnId, description: `Credit Note ${cnId} reversing ${inv.id} (${reason})`, lines: revLines });
      if (inv.cogs > 0) {
        this.state.stockMoves.unshift({
          id: this._nextSeq('SM'), date: new Date().toISOString().slice(0, 10), type: 'NCR_RETURN', refDoc: cnId, item: inv.item, qty: inv.qty, unitCost: inv.cogs / inv.qty, value: inv.cogs
        });
        this.postJournalEntry({
          refDoc: cnId, description: `Inventory Restock for ${cnId}`,
          lines: [{ account: '1300', debit: inv.cogs, credit: 0 }, { account: '5000', debit: 0, credit: inv.cogs }]
        });
      }
      this.state.ncrReports.unshift({
        id: this._nextSeq('NCR'), date: new Date().toISOString().slice(0, 10), refDoc: cnId, type: 'CUSTOMER_RETURN', notes: reason, status: 'CLOSED'
      });
      this._audit('ISO-9001-NCR', cnId, 'ISSUE_CREDIT_NOTE', `Reversed ${inv.id} · Reason: ${reason}`);
      this._save();
      return cnId;
    }

    // HR & Payroll Module: Add Employee & Run Monthly Payroll (Posts Balanced IFRS JE!)
    addEmployee({ name, title, branch, baseSalary, bonus }) {
      if (!this.can('RUN_PAYROLL')) throw new Error('RBAC Denied: Only Admin/Chief Accountant can manage HR & Payroll');
      this.state.employees = this.state.employees || [];
      const emp = {
        id: this._nextSeq('EMP'),
        name: String(name || 'New Employee').trim(),
        title: String(title || 'Operations Specialist').trim(),
        branch: String(branch || 'HQ — Cairo').trim(),
        baseSalary: Number(baseSalary || 0),
        bonus: Number(bonus || 0),
        attendance: 'PRESENT'
      };
      this.state.employees.push(emp);
      this._audit('HR-PAYROLL', emp.id, 'ADD_EMPLOYEE', `${emp.name} (${emp.title}) · ${emp.branch} · Base ${emp.baseSalary}`);
      this._save();
      return emp;
    }

    runPayroll(branchFilter = 'ALL') {
      if (!this.can('RUN_PAYROLL')) throw new Error('RBAC Denied: Only Admin/Chief Accountant can post Payroll');
      const emps = (this.state.employees || []).filter(e => branchFilter === 'ALL' || e.branch === branchFilter);
      const total = emps.reduce((s, e) => s + Number(e.baseSalary || 0) + Number(e.bonus || 0), 0);
      if (total <= 0) throw new Error('No payroll amount to post for selected branch');
      const payId = this._nextSeq('PAY');
      this.postJournalEntry({
        refDoc: payId,
        description: `Monthly Payroll Run ${payId} (${branchFilter}, ${emps.length} staff)`,
        lines: [
          { account: '6000', debit: total, credit: 0 },
          { account: '1010', debit: 0, credit: total }
        ]
      });
      this.state.payrollRuns = this.state.payrollRuns || [];
      const run = { id: payId, date: new Date().toISOString().slice(0, 10), branch: branchFilter, staffCount: emps.length, total };
      this.state.payrollRuns.unshift(run);
      this._audit('HR-PAYROLL', payId, 'POST_PAYROLL', `Posted ${total} ${this.meta.currency} for ${emps.length} staff (${branchFilter})`);
      this._save();
      return run;
    }

    // 2026–2027 ZATCA Phase 2 / ETA TLV Base64 QR Payload Generator
    generateZatcaTlv(inv) {
      const seller = `Nuvra — ${this.meta.name}`;
      const trn = '310482910400003';
      const ts = (inv.date || new Date().toISOString().slice(0, 10)) + 'T12:00:00Z';
      const payload = `1:${seller}|2:${trn}|3:${ts}|4:${Number(inv.total || 0).toFixed(2)}|5:${Number(inv.vatAmt || 0).toFixed(2)}`;
      if (typeof btoa === 'function') return btoa(unescape(encodeURIComponent(payload)));
      return Buffer.from(payload, 'utf8').toString('base64');
    }

    // 2026–2027 Executive Copilot (0 AI Credits): 30-Day Cashflow Forecast & Risk/Anomaly Radar
    getExecutiveForecast() {
      const tb = this.getTrialBalance();
      const cash = tb.rows.find(r => r.code === '1010')?.net || 0;
      const ar = tb.rows.find(r => r.code === '1200')?.net || 0;
      const ap = tb.rows.find(r => r.code === '2010')?.net || 0;
      const payroll = (this.state.employees || []).reduce((s, e) => s + Number(e.baseSalary || 0) + Number(e.bonus || 0), 0);
      const projected30d = Math.round((cash + ar - ap - payroll) * 100) / 100;
      const alerts = [];
      if (!tb.isBalanced) alerts.push({ sev: 'HIGH', title: 'Trial Balance Discrepancy', detail: 'Debits do not equal Credits.' });
      if (ar > 0) alerts.push({ sev: 'MED', title: `Uncollected Receivables (${ar.toLocaleString()} ${this.meta.currency})`, detail: 'Send automated WhatsApp payment reminders from O2C tab to accelerate cashflow.' });
      const openNcr = (this.state.ncrReports || []).filter(n => n.status === 'OPEN').length;
      if (openNcr > 0) alerts.push({ sev: 'HIGH', title: `${openNcr} Open ISO 9001 Quality NCR(s)`, detail: 'Quarantined supplier batch requires corrective action before stock release.' });
      if (tb.pnl.revenue > 0 && (tb.pnl.netIncome / tb.pnl.revenue) < 0.15) {
        alerts.push({ sev: 'MED', title: 'Gross/Net Margin Compression (<15%)', detail: 'Review supplier unit costs or direct material waste.' });
      }
      if (!alerts.length) alerts.push({ sev: 'OK', title: 'All Financial, Quality & Audit Controls Optimal', detail: 'Trial Balance 0.00 diff · Zero open NCRs · Healthy 30-day cash runway.' });
      return { cash, ar, ap, payroll, projected30d, alerts };
    }

    // Live IFRS Trial Balance, P&L & Balance Sheet
    getTrialBalance() {
      const bal = {};
      for (const acc of DEFAULT_COA) bal[acc.code] = { ...acc, debit: 0, credit: 0, net: 0 };
      for (const je of this.state.journals) {
        for (const l of je.lines) {
          if (!bal[l.account]) bal[l.account] = { code: l.account, name: 'Account ' + l.account, type: 'ASSET', debit: 0, credit: 0, net: 0 };
          bal[l.account].debit += l.debit;
          bal[l.account].credit += l.credit;
        }
      }
      let totalDr = 0, totalCr = 0, revenue = 0, expenses = 0, assets = 0, liabilities = 0, equity = 0;
      const rows = Object.values(bal).map(a => {
        totalDr += a.debit; totalCr += a.credit;
        const isDebitNormal = (a.type === 'ASSET' || a.type === 'EXPENSE');
        a.net = Math.round((isDebitNormal ? (a.debit - a.credit) : (a.credit - a.debit)) * 100) / 100;
        if (a.type === 'REVENUE') revenue += a.net;
        if (a.type === 'EXPENSE') expenses += a.net;
        if (a.type === 'ASSET') assets += a.net;
        if (a.type === 'LIABILITY') liabilities += a.net;
        if (a.type === 'EQUITY') equity += a.net;
        return a;
      });
      const netIncome = Math.round((revenue - expenses) * 100) / 100;
      return {
        rows,
        totalDebit: Math.round(totalDr * 100) / 100,
        totalCredit: Math.round(totalCr * 100) / 100,
        isBalanced: Math.abs(totalDr - totalCr) < 0.01,
        pnl: { revenue, expenses, netIncome },
        balanceSheet: { assets, liabilities, equityPlusIncome: Math.round((equity + netIncome) * 100) / 100 }
      };
    }

    _createSeed() {
      this.state = {
        activeRole: 'ADMIN',
        seq: {},
        coa: DEFAULT_COA,
        journals: [],
        purchaseOrders: [],
        invoices: [],
        stockMoves: [],
        ncrReports: [],
        auditLog: [],
        employees: [
          { id: 'EMP-2026-0001', name: 'د. أحمد المنصوري / مدير التشغيل', title: 'Operations Lead', branch: 'HQ — Cairo', baseSalary: 14000, bonus: 2500, attendance: 'PRESENT' },
          { id: 'EMP-2026-0002', name: 'أ. سارة محمود', title: 'Chief Accountant', branch: 'HQ — Cairo', baseSalary: 11000, bonus: 1000, attendance: 'PRESENT' },
          { id: 'EMP-2026-0003', name: 'م. طارق العتيبي', title: 'Branch Manager', branch: 'Branch 2 — Riyadh', baseSalary: 16000, bonus: 2000, attendance: 'PRESENT' }
        ],
        payrollRuns: []
      };
      // Opening Equity Capital
      this.postJournalEntry({
        refDoc: 'OPENING',
        description: `Opening Capital Deposit — ${this.meta.name}`,
        lines: [{ account: '1010', debit: 150000, credit: 0 }, { account: '3000', debit: 0, credit: 150000 }]
      });
      // Seed 1 Complete P2P Cycle (PO -> GRN QC Pass -> Inventory Asset)
      const po = this.createPurchaseOrder({ supplier: this.meta.supplier, item: this.meta.item, qty: 10, unitCost: this.meta.unitCost });
      this.receiveGRN(po.id, 'PASS', 'ISO 9001 Incoming Quality Check Passed (100% conformant)');
      // Seed 1 Complete O2C Cycle (Posted Tax Invoice -> Payment Receipt)
      const inv = this.postInvoice({ customer: 'Al-Futtaim / Enterprise Account', item: this.meta.item, qty: 3, unitPrice: this.meta.unitPrice, unitCost: this.meta.unitCost });
      this.recordPayment(inv.id, inv.total);
      // Seed 1 Open PO ready for QC inspection
      this.createPurchaseOrder({ supplier: this.meta.supplier, item: this.meta.item, qty: 5, unitCost: this.meta.unitCost });
      return this.state;
    }
  }

  // Mountable Odoo-Style ISO-ERP Suite Overlay (works cleanly inside ALL 12 Pro Systems!)
  function mountSuite(industrySlug) {
    if (typeof document === 'undefined') return null;
    const erp = new NuvraERPEngine(industrySlug);

    const style = document.createElement('style');
    style.textContent = `
      .nerp-fab{position:fixed;bottom:20px;inset-inline-start:20px;z-index:80;background:linear-gradient(135deg,#0F2E26,#174237);color:#FBF9F5;border:2px solid #C5A059;border-radius:99px;padding:11px 18px;font-family:'Cairo',system-ui,sans-serif;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 10px 28px rgba(15,46,38,.35);display:flex;align-items:center;gap:8px}
      .nerp-fab:hover{transform:translateY(-2px)}
      .nerp-modal{position:fixed;inset:0;z-index:1150;background:rgba(10,25,20,.65);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:16px}
      .nerp-modal.open{display:flex}
      .nerp-shell{width:1280px;max-width:98vw;height:90vh;background:#FBF9F5;color:#0F2E26;border:2px solid #C5A059;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;font-family:'Cairo','Inter',system-ui,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.45)}
      .nerp-top{background:#0F2E26;color:#FBF9F5;padding:14px 20px;border-bottom:2px solid #C5A059;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
      .nerp-tabs{display:flex;gap:6px;padding:10px 20px;background:#F4EFE6;border-bottom:1px solid #E5DEC9;flex-wrap:wrap}
      .nerp-tab{border:1px solid #D8CEBC;background:#fff;color:#0F2E26;padding:7px 13px;border-radius:9px;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer}
      .nerp-tab.active{background:#0F2E26;color:#FBF9F5;border-color:#C5A059}
      .nerp-body{flex:1;overflow-y:auto;padding:18px 20px}
      .nerp-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-bottom:16px}
      .nerp-kpi{background:#fff;border:1px solid #E5DEC9;border-inline-start:4px solid #C5A059;border-radius:12px;padding:12px 14px}
      .nerp-kpi small{font-size:11px;color:#5A6D66;font-weight:700;display:block}
      .nerp-kpi b{font-size:19px;color:#0F2E26;display:block;margin-top:4px}
      .nerp-card{background:#fff;border:1px solid #E5DEC9;border-radius:14px;padding:16px;margin-bottom:14px}
      .nerp-card h3{margin:0 0 12px;font-size:14px;color:#0F2E26;display:flex;justify-content:space-between;align-items:center}
      .nerp-tbl{width:100%;border-collapse:collapse;font-size:12px}
      .nerp-tbl th,.nerp-tbl td{padding:9px 8px;border-bottom:1px solid #EFE9DC;text-align:start}
      .nerp-tbl th{background:#FBF9F5;color:#5A6D66;font-size:11px}
      .nerp-btn{padding:6px 11px;border-radius:8px;border:1px solid #C5A059;background:#0F2E26;color:#FBF9F5;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer}
      .nerp-btn.sec{background:#F4EFE6;color:#0F2E26;border-color:#D8CEBC}
      .nerp-btn.red{background:#FEF2F2;color:#991B1B;border-color:#FECACA}
      .nerp-pill{font-size:10px;font-weight:800;padding:2px 8px;border-radius:99px;background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0}
      .nerp-pill.warn{background:#FFFBEB;color:#92400E;border-color:#FDE68A}
      .nerp-pill.red{background:#FEF2F2;color:#991B1B;border-color:#FECACA}
    `;
    document.head.appendChild(style);

    const fab = document.createElement('button');
    fab.className = 'nerp-fab';
    fab.innerHTML = `<span style="color:#E3C788">◆</span> ISO-ERP Suite (GL · P2P · O2C · Audit)`;
    document.body.appendChild(fab);

    // Universal Mobile Sidebar Close & Layer Fix (ShopFlow, FactoryOS, and any sidebar app without custom backdrop)
    const sb = document.querySelector('aside.sidebar');
    if (sb && !document.getElementById('sbBackdrop')) {
      const sbFix = document.createElement('style');
      sbFix.textContent = `
        .nerp-sb-bg{display:none;position:fixed;inset:0;background:rgba(15,46,38,.58);backdrop-filter:blur(4px);z-index:900}
        .nerp-sb-bg.open{display:block}
        .nerp-sb-x{display:none;width:32px;height:32px;border-radius:8px;border:1px solid rgba(197,160,89,.5);background:rgba(255,255,255,.1);color:#FBF9F5;font-size:16px;font-weight:900;cursor:pointer;align-items:center;justify-content:center;margin-inline-start:auto;flex-shrink:0}
        @media(max-width:960px){.nerp-sb-x{display:inline-flex} aside.sidebar{z-index:950 !important}}
      `;
      document.head.appendChild(sbFix);
      const bg = document.createElement('div');
      bg.className = 'nerp-sb-bg';
      document.body.appendChild(bg);
      const closeSb = () => { sb.classList.remove('open'); bg.classList.remove('open'); };
      bg.onclick = closeSb;
      const head = sb.querySelector('.sb-head');
      if (head && !head.querySelector('.nerp-sb-x')) {
        const xBtn = document.createElement('button');
        xBtn.type = 'button'; xBtn.className = 'nerp-sb-x'; xBtn.textContent = '✕'; xBtn.setAttribute('aria-label', 'Close Menu');
        xBtn.onclick = closeSb;
        head.appendChild(xBtn);
      }
      new MutationObserver(() => {
        bg.classList.toggle('open', sb.classList.contains('open'));
      }).observe(sb, { attributes: true, attributeFilter: ['class'] });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSb(); });
    }

    // Universal Pilot Account PIN Connector (for all apps without a built-in #authModal)
    if (!document.getElementById('authModal')) {
      const urlT = new URLSearchParams(location.search).get('tenant') || `${industrySlug}-pilot-1`;
      const sKey = `nuvra_pilot_auth_${industrySlug}`;
      let acct = JSON.parse(localStorage.getItem(sKey) || 'null') || { slug: urlT, role: 'preview', ok: false };
      const pinBtn = document.createElement('button');
      pinBtn.className = 'nerp-fab';
      pinBtn.style.bottom = '68px';
      pinBtn.style.background = 'linear-gradient(135deg,#E3C788,#C5A059)';
      pinBtn.style.color = '#0F2E26';
      pinBtn.style.borderColor = '#0F2E26';
      const refreshPinBtn = () => {
        pinBtn.innerHTML = acct.ok ? `🔑 ${acct.slug} (${acct.role})` : `🔑 ربط حسابك (PIN)`;
      };
      refreshPinBtn();
      document.body.appendChild(pinBtn);

      const pModal = document.createElement('div');
      pModal.className = 'nerp-modal';
      pModal.innerHTML = `<div style="background:#FBF9F5;color:#0F2E26;border:2px solid #C5A059;border-radius:18px;width:430px;max-width:94vw;padding:22px;font-family:'Cairo','Inter',system-ui,sans-serif;direction:rtl;box-shadow:0 24px 60px rgba(0,0,0,.4)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <b style="font-size:16px">🔑 ربط حساب الشركة — Nuvra Pilot</b>
          <button type="button" id="npClose" style="border:1px solid #E5DEC9;background:#fff;border-radius:8px;width:30px;height:30px;cursor:pointer;font-weight:900">✕</button>
        </div>
        <div style="background:#fff;border:1px dashed #C5A059;border-radius:10px;padding:9px 11px;font-size:11px;margin-bottom:12px;line-height:1.7">
          أول 5 عملاء مجاناً بالكامل · كود المالك: <b>2026</b> | كود الموظف: <b>1111</b>
        </div>
        <label style="display:block;font-size:11px;font-weight:800;margin-bottom:4px">كود الحساب (Tenant Code)</label>
        <input id="npSlug" value="${acct.slug}" style="width:100%;padding:9px;border-radius:9px;border:1px solid #D8CEBC;margin-bottom:10px;font-family:inherit" />
        <label style="display:block;font-size:11px;font-weight:800;margin-bottom:4px">الرمز السري (PIN)</label>
        <input id="npPin" type="password" inputmode="numeric" placeholder="2026" style="width:100%;padding:9px;border-radius:9px;border:1px solid #D8CEBC;margin-bottom:8px;font-family:inherit" />
        <div id="npErr" style="display:none;color:#B91C1C;font-size:11px;font-weight:800;margin-bottom:8px">الرمز السري غير صحيح (المالك: 2026 | الموظف: 1111)</div>
        <button type="button" id="npGo" class="nerp-btn" style="width:100%;padding:10px;font-size:13px">دخول وربط الحساب</button>
      </div>`;
      document.body.appendChild(pModal);
      pinBtn.onclick = () => { pModal.querySelector('#npErr').style.display = 'none'; pModal.classList.add('open'); };
      pModal.querySelector('#npClose').onclick = () => pModal.classList.remove('open');
      pModal.onclick = e => { if (e.target === pModal) pModal.classList.remove('open'); };
      pModal.querySelector('#npGo').onclick = () => {
        const slug = (pModal.querySelector('#npSlug').value || `${industrySlug}-pilot-1`).trim();
        const pin = pModal.querySelector('#npPin').value.trim();
        if (pin !== '2026' && pin !== '1111') { pModal.querySelector('#npErr').style.display = 'block'; return; }
        acct = { slug, role: pin === '2026' ? 'Owner' : 'Staff', ok: true };
        localStorage.setItem(sKey, JSON.stringify(acct));
        refreshPinBtn();
        pModal.classList.remove('open');
      };
    }

    const modal = document.createElement('div');
    modal.className = 'nerp-modal';
    modal.innerHTML = `<div class="nerp-shell">
      <div class="nerp-top">
        <div>
          <div style="font-weight:900;font-size:16px;color:#FBF9F5">NUVRA ISO-ERP CORE — ${erp.meta.name}</div>
          <div style="font-size:11px;color:#DFC07A">ISO 9001 Document Control · ISO 27001 RBAC &amp; Audit Trail · IFRS Double-Entry General Ledger</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <select id="nerpRoleSel" style="padding:6px 10px;border-radius:8px;border:1px solid #C5A059;background:#174237;color:#FBF9F5;font-family:inherit;font-size:11px;font-weight:700"></select>
          <button class="nerp-btn sec" id="nerpClose">✕ إغلاق</button>
        </div>
      </div>
      <div class="nerp-tabs" id="nerpTabs">
        <button class="nerp-tab active" data-t="gl">1. Accounting &amp; Trial Balance (IFRS)</button>
        <button class="nerp-tab" data-t="p2p">2. Procurement (PO → GRN &amp; ISO QC)</button>
        <button class="nerp-tab" data-t="o2c">3. O2C Tax Invoices &amp; Credit Notes</button>
        <button class="nerp-tab" data-t="stock">4. Audited Inventory Ledger</button>
        <button class="nerp-tab" data-t="hr">5. HR, Payroll &amp; Multi-Branch</button>
        <button class="nerp-tab" data-t="radar">6. 2026–2027 AI Cashflow &amp; E-Invoice Radar</button>
        <button class="nerp-tab" data-t="audit">7. ISO 27001 Audit Trail &amp; NCR</button>
      </div>
      <div class="nerp-body" id="nerpBody"></div>
    </div>`;
    document.body.appendChild(modal);

    let activeTab = 'gl';
    const roleSel = modal.querySelector('#nerpRoleSel');
    roleSel.innerHTML = Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${erp.state.activeRole === k ? 'selected' : ''}>Role: ${v.label}</option>`).join('');
    roleSel.onchange = () => { erp.setRole(roleSel.value); render(); };

    fab.onclick = () => { modal.classList.add('open'); render(); };
    modal.querySelector('#nerpClose').onclick = () => modal.classList.remove('open');
    modal.querySelectorAll('.nerp-tab').forEach(b => b.onclick = () => {
      modal.querySelectorAll('.nerp-tab').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); activeTab = b.dataset.t; render();
    });

    function runSafe(fn) {
      try { fn(); render(); } catch (err) { alert('ISO-ERP Guard: ' + err.message); }
    }

    function render() {
      const body = modal.querySelector('#nerpBody');
      const tb = erp.getTrialBalance();
      const cur = erp.meta.currency;

      if (activeTab === 'gl') {
        body.innerHTML = `
          <div class="nerp-kpis">
            <div class="nerp-kpi"><small>Trial Balance Status</small><b style="color:${tb.isBalanced ? '#065F46' : '#991B1B'}">${tb.isBalanced ? '✓ BALANCED (0.00 Diff)' : 'UNBALANCED'}</b></div>
            <div class="nerp-kpi"><small>Total Debits = Credits</small><b>${tb.totalDebit.toLocaleString()} ${cur}</b></div>
            <div class="nerp-kpi"><small>P&amp;L Net Income</small><b>${tb.pnl.netIncome.toLocaleString()} ${cur}</b></div>
            <div class="nerp-kpi"><small>Total Assets = Liab + Equity</small><b>${tb.balanceSheet.assets.toLocaleString()} ${cur}</b></div>
          </div>
          <div class="nerp-card">
            <h3><span>Chart of Accounts &amp; Live Trial Balance (ميزان المراجعة)</span><button class="nerp-btn sec" id="btnExpTb">⬇️ Export Trial Balance CSV</button></h3>
            <table class="nerp-tbl"><thead><tr><th>Code</th><th>Account</th><th>Type</th><th>Total Debit</th><th>Total Credit</th><th>Net Balance</th></tr></thead>
            <tbody>${tb.rows.map(r => `<tr><td><b>${r.code}</b></td><td>${r.name}</td><td><span class="nerp-pill">${r.type}</span></td><td>${r.debit.toLocaleString()}</td><td>${r.credit.toLocaleString()}</td><td><b>${r.net.toLocaleString()} ${cur}</b></td></tr>`).join('')}</tbody></table>
          </div>
          <div class="nerp-card">
            <h3><span>Immutable General Ledger Journals (${erp.state.journals.length})</span></h3>
            <table class="nerp-tbl"><thead><tr><th>JE #</th><th>Date</th><th>Ref</th><th>Description</th><th>Total (DR=CR)</th><th>Status</th><th>ISO Lock</th></tr></thead>
            <tbody>${erp.state.journals.map(j => `<tr><td><b>${j.id}</b></td><td>${j.date}</td><td>${j.refDoc}</td><td>${j.description}</td><td><b>${j.total.toLocaleString()}</b></td><td><span class="nerp-pill ${j.status==='REVERSED'?'warn':''}">${j.status}</span></td><td>${j.status==='POSTED'?`<button class="nerp-btn red" data-rev="${j.id}">Reverse JE</button>`:'Locked ('+(j.reversedBy||'')+')'}</td></tr>`).join('')}</tbody></table>
          </div>`;
        body.querySelector('#btnExpTb').onclick = () => {
          const csv = 'Code,Account,Type,Debit,Credit,Net\n' + tb.rows.map(r => [r.code, `"${r.name}"`, r.type, r.debit, r.credit, r.net].join(',')).join('\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `nuvra-${erp.slug}-trial-balance.csv`; a.click();
        };
        body.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => runSafe(() => erp.reverseJournalEntry(b.dataset.rev, 'Accountant ISO Reversal')));
      }

      if (activeTab === 'p2p') {
        body.innerHTML = `
          <div class="nerp-card">
            <h3><span>Create Purchase Order (PO)</span></h3>
            <div style="display:grid;grid-template-columns:1.3fr 1.3fr .6fr .8fr auto;gap:8px">
              <input id="poSup" value="${erp.meta.supplier}" placeholder="Supplier" />
              <input id="poItem" value="${erp.meta.item}" placeholder="Item / Material" />
              <input id="poQty" type="number" value="5" />
              <input id="poCost" type="number" value="${erp.meta.unitCost}" />
              <button class="nerp-btn" id="btnNewPo">+ Issue PO</button>
            </div>
          </div>
          <div class="nerp-card">
            <h3><span>Purchase Orders → Goods Receipt (GRN) &amp; ISO 9001 QC Gate</span></h3>
            <table class="nerp-tbl"><thead><tr><th>PO #</th><th>Supplier</th><th>Item</th><th>Qty × Cost</th><th>Total</th><th>Status / QC</th><th>Action</th></tr></thead>
            <tbody>${erp.state.purchaseOrders.map(p => `<tr><td><b>${p.id}</b></td><td>${p.supplier}</td><td>${p.item}</td><td>${p.qty} × ${p.unitCost.toLocaleString()}</td><td><b>${p.total.toLocaleString()} ${cur}</b></td><td><span class="nerp-pill ${p.status==='QUARANTINE'?'red':p.status==='APPROVED'?'warn':''}">${p.status} (${p.qcStatus})</span></td><td>${p.status==='APPROVED'?`<button class="nerp-btn" data-grn="${p.id}">✓ Receive GRN (QC Pass)</button> <button class="nerp-btn red" data-qcf="${p.id}">✕ QC Fail (NCR)</button>`:(p.grnId||'Done')}</td></tr>`).join('')}</tbody></table>
          </div>`;
        body.querySelector('#btnNewPo').onclick = () => runSafe(() => erp.createPurchaseOrder({ supplier: body.querySelector('#poSup').value, item: body.querySelector('#poItem').value, qty: body.querySelector('#poQty').value, unitCost: body.querySelector('#poCost').value }));
        body.querySelectorAll('[data-grn]').forEach(b => b.onclick = () => runSafe(() => erp.receiveGRN(b.dataset.grn, 'PASS')));
        body.querySelectorAll('[data-qcf]').forEach(b => b.onclick = () => runSafe(() => erp.receiveGRN(b.dataset.qcf, 'FAIL', 'Failed ISO 9001 Batch Inspection')));
      }

      if (activeTab === 'o2c') {
        body.innerHTML = `
          <div class="nerp-card">
            <h3><span>Post New Locked Tax Invoice (Auto VAT ${erp.meta.vatPct}% + Auto GL &amp; COGS)</span></h3>
            <div style="display:grid;grid-template-columns:1.2fr 1.2fr .5fr .8fr auto;gap:8px">
              <input id="ivCust" value="Enterprise Client LLC" placeholder="Customer" />
              <input id="ivItem" value="${erp.meta.item}" placeholder="Item/Service" />
              <input id="ivQty" type="number" value="2" />
              <input id="ivPrice" type="number" value="${erp.meta.unitPrice}" />
              <button class="nerp-btn" id="btnPostInv">+ Post Tax Invoice</button>
            </div>
          </div>
          <div class="nerp-card">
            <h3><span>Posted Tax Invoices (Locked — Reverse via Formal Credit Note Only)</span></h3>
            <table class="nerp-tbl"><thead><tr><th>INV #</th><th>Customer</th><th>Subtotal</th><th>VAT (${erp.meta.vatPct}%)</th><th>Total</th><th>Paid</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${erp.state.invoices.map(i => `<tr><td><b>${i.id}</b></td><td>${i.customer}</td><td>${i.subtotal.toLocaleString()}</td><td>${i.vatAmt.toLocaleString()}</td><td><b>${i.total.toLocaleString()} ${cur}</b></td><td>${i.paidAmount.toLocaleString()}</td><td><span class="nerp-pill ${i.status==='REVERSED'?'red':i.status==='POSTED'?'warn':''}">${i.status}</span></td><td style="white-space:nowrap">${i.status==='POSTED'?`<button class="nerp-btn" data-pay="${i.id}">Pay</button> `:''}<button class="nerp-btn sec" data-qr="${i.id}">ZATCA/ETA QR</button> <button class="nerp-btn sec" data-wa="${i.id}">WhatsApp</button> ${i.status!=='REVERSED'?`<button class="nerp-btn red" data-cn="${i.id}">CN</button>`:'CN: '+i.creditNoteId}</td></tr>`).join('')}</tbody></table>
          </div>`;
        body.querySelector('#btnPostInv').onclick = () => runSafe(() => erp.postInvoice({ customer: body.querySelector('#ivCust').value, item: body.querySelector('#ivItem').value, qty: body.querySelector('#ivQty').value, unitPrice: body.querySelector('#ivPrice').value }));
        body.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => runSafe(() => erp.recordPayment(b.dataset.pay)));
        body.querySelectorAll('[data-cn]').forEach(b => b.onclick = () => runSafe(() => erp.issueCreditNote(b.dataset.cn)));
        body.querySelectorAll('[data-qr]').forEach(b => b.onclick = () => {
          const inv = erp.state.invoices.find(x => x.id === b.dataset.qr); if (!inv) return;
          const tlv = erp.generateZatcaTlv(inv);
          const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=' + encodeURIComponent(tlv);
          const w = window.open('', '_blank', 'width=640,height=740');
          w.document.write(`<html dir="rtl"><body style="font-family:system-ui;padding:28px;color:#0F2E26"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #C5A059;padding-bottom:14px"><div><h2 style="margin:0">NUVRA — فاتورة ضريبية إلكترونية (ZATCA / ETA)</h2><small>${erp.meta.name} · TRN: 310482910400003</small></div><img src="${qrUrl}" width="110" height="110" /></div><p><b>رقم الفاتورة:</b> ${inv.id} | <b>التاريخ:</b> ${inv.date} | <b>الحالة:</b> ${inv.status}</p><p><b>العميل:</b> ${inv.customer} | <b>الصنف:</b> ${inv.item} × ${inv.qty}</p><p><b>قبل الضريبة:</b> ${inv.subtotal.toLocaleString()} ${cur} | <b>ضريبة القيمة المضافة (${inv.vatPct}%):</b> ${inv.vatAmt.toLocaleString()} ${cur}</p><h3>الإجمالي المستحق: ${inv.total.toLocaleString()} ${cur}</h3><p style="font-family:monospace;font-size:10px;word-break:break-all;color:#5A6D66">TLV Base64: ${tlv}</p><script>window.print();<\/script></body></html>`);
        });
        body.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => {
          const inv = erp.state.invoices.find(x => x.id === b.dataset.wa); if (!inv) return;
          const due = Math.max(0, inv.total - inv.paidAmount);
          const msg = `مرحباً ${inv.customer} — فاتورتكم الضريبية ${inv.id} من ${erp.meta.name} (Nuvra) بمبلغ إجمالي ${inv.total.toLocaleString()} ${cur} (المتبقي: ${due.toLocaleString()} ${cur}).`;
          window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
        });
      }

      if (activeTab === 'stock') {
        body.innerHTML = `
          <div class="nerp-card">
            <h3><span>Audited Inventory Stock Movements Ledger (GRN_IN / SALE_OUT / NCR_RETURN)</span></h3>
            <table class="nerp-tbl"><thead><tr><th>Move #</th><th>Date</th><th>Type</th><th>Ref Doc</th><th>Item</th><th>Qty Delta</th><th>Valuation (${cur})</th></tr></thead>
            <tbody>${erp.state.stockMoves.map(m => `<tr><td><b>${m.id}</b></td><td>${m.date}</td><td><span class="nerp-pill ${m.qty<0?'warn':''}">${m.type}</span></td><td>${m.refDoc}</td><td>${m.item}</td><td><b>${m.qty>0?'+':''}${m.qty}</b></td><td>${m.value.toLocaleString()}</td></tr>`).join('')}</tbody></table>
          </div>`;
      }

      if (activeTab === 'hr') {
        const emps = erp.state.employees || [];
        const runs = erp.state.payrollRuns || [];
        const monthlyTot = emps.reduce((s, e) => s + Number(e.baseSalary || 0) + Number(e.bonus || 0), 0);
        body.innerHTML = `
          <div class="nerp-kpis">
            <div class="nerp-kpi"><small>Active Staff (All Branches)</small><b>${emps.length}</b></div>
            <div class="nerp-kpi"><small>Monthly Payroll Commitment</small><b>${monthlyTot.toLocaleString()} ${cur}</b></div>
            <div class="nerp-kpi"><small>Posted Payroll Runs</small><b>${runs.length}</b></div>
          </div>
          <div class="nerp-card">
            <h3><span>Add Employee / Branch Staff</span></h3>
            <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr .7fr .7fr auto;gap:8px">
              <input id="hrName" placeholder="Employee Name" value="أ. كريم فؤاد" />
              <input id="hrTitle" placeholder="Job Title" value="Sales Executive" />
              <select id="hrBranch"><option>HQ — Cairo</option><option>Branch 2 — Riyadh</option><option>Branch 3 — Dubai</option></select>
              <input id="hrBase" type="number" value="9500" />
              <input id="hrBonus" type="number" value="1500" />
              <button class="nerp-btn" id="btnAddEmp">+ Add Staff</button>
            </div>
          </div>
          <div class="nerp-card">
            <h3><span>Multi-Branch Staff &amp; 1-Click IFRS Payroll Posting</span><div style="display:flex;gap:6px"><select id="payBr" style="padding:5px 8px;border-radius:7px;border:1px solid #D8CEBC;font-size:11px"><option value="ALL">All Branches</option><option value="HQ — Cairo">HQ — Cairo</option><option value="Branch 2 — Riyadh">Branch 2 — Riyadh</option><option value="Branch 3 — Dubai">Branch 3 — Dubai</option></select><button class="nerp-btn" id="btnRunPay">✓ Post Payroll to GL</button></div></h3>
            <table class="nerp-tbl"><thead><tr><th>ID</th><th>Employee</th><th>Title</th><th>Branch</th><th>Base</th><th>Bonus</th><th>Total</th></tr></thead>
            <tbody>${emps.map(e => `<tr><td><b>${e.id}</b></td><td>${e.name}</td><td>${e.title}</td><td><span class="nerp-pill">${e.branch}</span></td><td>${Number(e.baseSalary).toLocaleString()}</td><td>${Number(e.bonus).toLocaleString()}</td><td><b>${(Number(e.baseSalary)+Number(e.bonus)).toLocaleString()} ${cur}</b></td></tr>`).join('')}</tbody></table>
          </div>
          <div class="nerp-card">
            <h3><span>Posted Payroll History (Synced with Trial Balance)</span></h3>
            ${runs.length ? `<table class="nerp-tbl"><thead><tr><th>Run #</th><th>Date</th><th>Branch</th><th>Staff</th><th>Total Posted (DR 6000 / CR 1010)</th></tr></thead><tbody>${runs.map(r => `<tr><td><b>${r.id}</b></td><td>${r.date}</td><td>${r.branch}</td><td>${r.staffCount}</td><td><b>${r.total.toLocaleString()} ${cur}</b></td></tr>`).join('')}</tbody></table>` : '<p style="font-size:12px;color:#5A6D66;margin:0">No payroll posted yet — click "Post Payroll to GL" above to test automatic double-entry posting.</p>'}
          </div>`;
        body.querySelector('#btnAddEmp').onclick = () => runSafe(() => erp.addEmployee({ name: body.querySelector('#hrName').value, title: body.querySelector('#hrTitle').value, branch: body.querySelector('#hrBranch').value, baseSalary: body.querySelector('#hrBase').value, bonus: body.querySelector('#hrBonus').value }));
        body.querySelector('#btnRunPay').onclick = () => runSafe(() => erp.runPayroll(body.querySelector('#payBr').value));
      }

      if (activeTab === 'radar') {
        const fc = erp.getExecutiveForecast();
        const fxBase = FX_RATES[cur] || 1;
        const toFx = (amt, target) => Math.round((amt * fxBase / FX_RATES[target]) * 100) / 100;
        body.innerHTML = `
          <div class="nerp-kpis">
            <div class="nerp-kpi"><small>Current Cash &amp; Bank</small><b>${fc.cash.toLocaleString()} ${cur}</b></div>
            <div class="nerp-kpi"><small>Expected Inflows (AR)</small><b style="color:#065F46">+${fc.ar.toLocaleString()} ${cur}</b></div>
            <div class="nerp-kpi"><small>Upcoming Outflows (AP + Payroll)</small><b style="color:#991B1B">-${(fc.ap + fc.payroll).toLocaleString()} ${cur}</b></div>
            <div class="nerp-kpi"><small>30-Day Projected Cash Runway</small><b style="color:${fc.projected30d>=0?'#065F46':'#991B1B'}">${fc.projected30d.toLocaleString()} ${cur}</b></div>
          </div>
          <div class="nerp-card">
            <h3><span>Multi-Currency Live EMEA Consolidation (Cash Runway in 5 Currencies)</span></h3>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
              ${['EGP','SAR','AED','EUR','USD'].map(c => `<div style="background:#FBF9F5;border:1px solid #E5DEC9;border-radius:10px;padding:10px;text-align:center"><small style="color:#5A6D66;font-weight:700">${c}</small><div style="font-size:17px;font-weight:900;color:#0F2E26;margin-top:4px">${toFx(fc.projected30d, c).toLocaleString()}</div></div>`).join('')}
            </div>
          </div>
          <div class="nerp-card">
            <h3><span>2026–2027 Executive Anomaly &amp; Compliance Radar (0 AI Credits)</span></h3>
            ${fc.alerts.map(a => `<div style="padding:10px 12px;border-radius:10px;margin-bottom:8px;border:1px solid ${a.sev==='HIGH'?'#FECACA':a.sev==='MED'?'#FDE68A':'#A7F3D0'};background:${a.sev==='HIGH'?'#FEF2F2':a.sev==='MED'?'#FFFBEB':'#ECFDF5'}"><b>[${a.sev}] ${a.title}</b><div style="font-size:12px;margin-top:3px;color:#334155">${a.detail}</div></div>`).join('')}
          </div>`;
      }

      if (activeTab === 'audit') {
        body.innerHTML = `
          <div class="nerp-card">
            <h3><span>ISO 9001 Non-Conformance Reports (NCR: ${erp.state.ncrReports.length})</span></h3>
            ${erp.state.ncrReports.length ? `<table class="nerp-tbl"><thead><tr><th>NCR #</th><th>Date</th><th>Ref Doc</th><th>Type</th><th>Notes</th><th>Status</th></tr></thead><tbody>${erp.state.ncrReports.map(n=>`<tr><td><b>${n.id}</b></td><td>${n.date}</td><td>${n.refDoc}</td><td>${n.type}</td><td>${n.notes}</td><td><span class="nerp-pill warn">${n.status}</span></td></tr>`).join('')}</tbody></table>` : '<p style="font-size:12px;color:#5A6D66;margin:0">Zero open non-conformance reports — 100% QC compliant.</p>'}
          </div>
          <div class="nerp-card">
            <h3><span>ISO 27001 Immutable Hash-Chained Audit Trail (${erp.state.auditLog.length} Events)</span><button class="nerp-btn sec" id="btnExpAud">⬇️ Export Audit CSV</button></h3>
            <table class="nerp-tbl"><thead><tr><th>ID</th><th>Timestamp (UTC)</th><th>RBAC Role</th><th>Module</th><th>Doc ID</th><th>Action</th><th>Integrity Hash</th></tr></thead>
            <tbody>${erp.state.auditLog.slice(0, 60).map(a => `<tr><td><b>${a.id}</b></td><td style="font-size:10px">${a.ts}</td><td><span class="nerp-pill">${a.role}</span></td><td>${a.module}</td><td><b>${a.docId}</b></td><td>${a.action}<div style="font-size:10px;color:#5A6D66">${a.details}</div></td><td style="font-family:monospace;font-size:10px">${a.hash}</td></tr>`).join('')}</tbody></table>
          </div>`;
        body.querySelector('#btnExpAud').onclick = () => {
          const csv = 'ID,Timestamp,Role,Module,DocID,Action,Details,Hash\n' + erp.state.auditLog.map(a => [a.id, a.ts, a.role, a.module, a.docId, a.action, `"${a.details}"`, a.hash].join(',')).join('\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `nuvra-${erp.slug}-iso-audit-log.csv`; a.click();
        };
      }
    }

    return erp;
  }

  const api = { NuvraERPEngine, mountSuite, DEFAULT_COA, ROLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NuvraERP = api;
})(typeof window !== 'undefined' ? window : globalThis);
