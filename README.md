# Nuvra Open ERP — Community Edition (MIT)

**14 Zero-to-End Industry Operating Systems + Shared ISO-9001 / ISO-27001 / IFRS Enterprise ERP Core**
*Built for EMEA & Global SMEs · Arabic (RTL) & English (LTR) · Offline-First · Zero Hosting Cost*

[![Live Showcase](https://img.shields.io/badge/Live%20Demo-nuvra--smart.vercel.app-0F2E26?style=for-the-badge)](https://nuvra-smart.vercel.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-C5A059?style=for-the-badge)](./LICENSE)

---

## Included Industry Operating Systems (14 Live Apps)

| # | System | Industry | Live Preview |
|---|--------|----------|--------------|
| 1 | **Nuvra Dairy & Van ERP** | Cheese/Dairy Factories, Raw Milk Fat% Lab Check, FEFO Cold Storage & Shop-to-Shop Van Sales (Cash & Credit آجل) | [Live Demo](https://nuvra-smart.vercel.app/dairy-erp/) |
| 2 | **FactoryOS Pro** | Manufacturing BOM, MRP, Work Orders, Scrap & OEE | [Live Demo](https://nuvra-smart.vercel.app/factory-os/) |
| 3 | **ShopFlow Pro** | E-Commerce Storefront, Cart, Coupons & WhatsApp Orders | [Live Demo](https://nuvra-smart.vercel.app/shop-flow/) |
| 4 | **ClinicOS Pro** | Dental & Medical Clinics (32-Tooth Odontogram, EHR, Queue, Accounting) | [Live Demo](https://nuvra-smart.vercel.app/clinic-os/) |
| 5 | **DirectStay Pro** | Hotels, Resorts & Chalets (0% Commission Direct Booking, Housekeeping, Night Audit) | [Live Demo](https://nuvra-smart.vercel.app/direct-stay/) |
| 6 | **PropDesk Pro** | Real Estate & Developers (Units, Down-Payment & Installment Calculator) | [Live Demo](https://nuvra-smart.vercel.app/prop-desk/) |
| 7 | **BuildQuote Pro** | Finishing, Interior Design & Contracting (Instant m² BOQ Calculator) | [Live Demo](https://nuvra-smart.vercel.app/build-quote/) |
| 8 | **MenuFlow Pro** | Restaurants & Cafés (QR Menu + 0% Commission WhatsApp Ordering) | [Live Demo](https://nuvra-smart.vercel.app/menu-flow/) |
| 9 | **FurniCatalog Pro** | Furniture Showrooms & Factories (Interactive Catalog & Export Quotes) | [Live Demo](https://nuvra-smart.vercel.app/furni-catalog/) |
| 10 | **PulseCRM Pro** | B2B Sales Pipeline, Deals & VAT Invoices | [Live Demo](https://nuvra-smart.vercel.app/crm-pulse/) |
| 11 | **FitPass Pro** | Gyms & Fitness Academies (Memberships & BMI Calculator) | [Live Demo](https://nuvra-smart.vercel.app/fit-pass/) |
| 12 | **GlowBook Pro** | Beauty Centers & Spas (Service Booking & Bridal Packages) | [Live Demo](https://nuvra-smart.vercel.app/glow-book/) |
| 13 | **AutoHub Pro** | Car Rental & Auto Service Centers | [Live Demo](https://nuvra-smart.vercel.app/auto-hub/) |
| 14 | **EduEnroll Pro** | Nurseries, Academies & Training Centers | [Live Demo](https://nuvra-smart.vercel.app/edu-enroll/) |

---

## Shared ISO-9001 / ISO-27001 / IFRS ERP Core (`apps/nuvra-erp-core.js`)

Every system mounts the shared **7-Module Enterprise ERP Suite**:
1. **IFRS Double-Entry General Ledger** — Strict `Debit === Credit` enforcement, posted-document immutability, formal reversal JEs, live Trial Balance, P&L, Balance Sheet, and CSV export.
2. **Procure-to-Pay (P2P)** — Purchase Orders → Goods Receipt Notes (GRN) + ISO-9001 QC Pass/Fail Quarantine NCR.
3. **Order-to-Cash (O2C)** — Locked Tax Invoices, ZATCA Phase 2 / ETA Scannable TLV QR, 1-click WhatsApp reminders, and Credit Note reversals.
4. **Audited Inventory Ledger** — Real-time stock moves linked to GL COGS.
5. **HR, Payroll & Multi-Branch** — 1-click IFRS Payroll GL posting (`DR 6000 / CR 1010`).
6. **Cashflow Forecast & Multi-Currency FX Radar** — 30-day cashflow projection (`EGP / SAR / AED / EUR / USD`) with zero cloud AI credits.
7. **ISO-27001 RBAC & SHA-Chained Audit Trail** — Role permissions (`Owner`, `Staff`, `Accountant`) and tamper-evident audit logs.

---

## Quick Start (Run Locally in 10 Seconds)

```bash
git clone https://github.com/sandrosyahmed/nuvra-open-erp.git
cd nuvra-open-erp

# Run the ISO-ERP & IFRS unit test suite
npm test

# Launch all 14 live systems locally on http://localhost:3080
npm start
```

Default Demo PINs: **Owner** `2026` · **Staff / Driver** `1111` · **Accountant** `3333`.

---

## Community Edition (Free MIT) vs. Nuvra Pro

| Feature | Open-Source Community (Free) | Nuvra Pro (Custom Brand) |
|---------|------------------------------|--------------------------|
| All 14 Industry Apps + ISO-ERP Core | ✅ Included (MIT) | ✅ Included |
| Offline-First Local Storage & JSON Backup | ✅ Included | ✅ Included |
| **Your Brand Name, Logo, Colors & Custom `.com` Domain** | Self-customized | ✅ Done-for-you in 24–48h |
| **Cloud Multi-Tenant Database & Team Sync** | Self-hosted | ✅ Managed + Role Auth |
| **Dedicated WhatsApp Automation & Support** | Community | ✅ Priority Support |

> **Need Nuvra Pro customized to your brand & domain (0% commission)?**
> Visit **[nuvra-smart.vercel.app](https://nuvra-smart.vercel.app/)** or message us on WhatsApp: **[+20 10 3954 2011](https://wa.me/201039542011)**.
