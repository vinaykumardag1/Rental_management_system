# Premium PG & Co-Living Management CRM SaaS

RentPGMS is a modern, enterprise-grade multi-tenant PG (Paying Guest) and Co-Living Management CRM. Built with **Next.js (App Router)**, **Material UI (MUI)**, **Prisma**, and **PostgreSQL**, it provides complete operational control for Super Admins, Property Owners, Managers, and Tenants.

---

## 🌟 Key Product Features

### 1. Super Admin Control Suite

* **Tenant & PG Subscriptions**: Create landlord accounts and provision custom plan tiers, enforcing property limits (`maxPGs`) and resident capacities (`maxTenants`).
* **Multi-Location Property Addition**: Add and configure multiple properties under a single landlord portfolio.
* **Platform Analytics**: Monitor platform-wide revenue streams, active subscriptions, customer counts, and database health metrics.
* **Property Directories**: View, edit, suspend, or terminate registered landlord accounts and properties.

### 2. Multi-Property Owner Dashboard

* **Portfolio-Wide Aggregations**: Landlords owning multiple properties can view consolidated KPIs (Total Occupancy, Rent Collection Ratio, Outstanding Rent, Estimated Profits, and Monthly Utility Expenses).
* **Smart Insights Engine**: Rule-based analytics flagging underperforming locations, highest unpaid rent warnings, and occupancy drops.
* **Location-Grouped Property Switcher**: Quick-switch select menu in the sidebar grouping properties by **City / Location** (e.g. Hyderabad, Bangalore, Pune) derived from their addresses, alongside a unified **"All Properties"** view.
* **Comparative Performance Analytics**: Comparative tables and dynamic charts illustrating month-on-month revenue vs expenses for each property.

### 3. Manager & Staff Delegation

* **Granular Role-Based Access (RBAC)**: Enforce strict data boundaries. Managers and staff only see properties they are explicitly assigned to.
* **Manager Reassignment & Logs**: Owners can register managers, assign them to one or more properties, track operational performance, and modify access credentials.

### 4. WhatsApp Cloud API & Automated Invoicing

* **Meta Embedded Signup**: Configure WhatsApp Business accounts directly within the dashboard UI.
* **Automated Payments Integration**: Triggers automated WhatsApp alerts when bills are generated, including payment links.
* **Instant Digital Receipts**: Dispatches rent receipts as custom-generated PDFs directly to tenants' WhatsApp numbers once payments are marked as `PAID`.
* **Template Preview & Audit Logs**: Preview approved templates and track WhatsApp message statuses (Sent, Delivered, Read).

### 5. Inventory & Room Management

* **Multi-Floor Hierarchy**: Structure properties by Floors, Rooms, and Beds.
* **Sharing Profile Configurations**: Setup single, double, triple, or custom sharing options with separate pricing configurations.
* **Bulk Imports**: Upload Rooms, Beds, and Tenants in bulk using simple CSV formats.

### 6. Tenant Onboarding & Ledger

* **Document Verification**: Digital uploads for Aadhaar card, PAN card, Passport, and driving licenses.
* **Police Verification Verification**: Track tenant onboarding, police verification statuses, and emergency contact registries.
* **Automated Rent Generation**: Dynamic generation of monthly invoices, factoring in base rent, electricity unit metrics, and custom utility rates.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: React 19, Next.js (App Router), Material UI (MUI), Framer Motion
* **Backend**: Next.js Server Actions & API Routes, Zod Validation, JWT Authentication
* **Database & ORM**: PostgreSQL, Prisma ORM
* **Queue Processor**: BullMQ + Redis (handles WhatsApp queues and PDF compile pipelines)

---

## ⚙️ Environment Configuration

Create a `.env` file in the root directory:

```env
# Database Connection
DATABASE_URL="postgresql://user:pass@host:5432/neondb?sslmode=require"

# Authentication Token Settings
JWT_SECRET="your-super-secure-jwt-secret-key"
NEXT_PUBLIC_API_URL="/api"

# WhatsApp Cloud API Settings
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_BUSINESS_ACCOUNT_ID=""
WHATSAPP_ACCESS_TOKEN=""

# Upstash Redis Configuration
REDIS_URL="rediss://default:token@host:port"
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Push Database Schema

```bash
npx prisma db push
```

### 3. Seed Mock Database Data

```bash
npx tsx prisma/seed.ts
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access StayHub.
