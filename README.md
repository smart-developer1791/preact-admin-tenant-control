<div align="center">

# ◈ Preact Admin Tenant Control

**A focused tenant operations console for account health, plans, usage limits, feature flags, and auditable admin actions.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![IndexedDB](https://img.shields.io/badge/IndexedDB-Local_First-087f72?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Tenant Directory:** Searches organizations with forgiving matching and filters by plan and lifecycle state.
- **Operational Context:** Surfaces MRR, renewal, member, storage, and API usage beside account health.
- **Limit Management:** Updates seat limits with domain validation before persisted state can change.
- **Feature Controls:** Toggles tenant-scoped feature flags and immediately records the administrative action.
- **Lifecycle Guardrails:** Protects restriction and reactivation behind explicit confirmation UI.
- **Audit History:** Preserves actor, action, target, detail, and timestamp context for every sample mutation.
- **Durable Mock State:** Validates fixtures with Zod and persists changes in IndexedDB with a one-click reset.
- **Replaceable Service Boundary:** Keeps API-shaped tenant operations outside the view components.
- **Responsive Operations UI:** Uses a dense list-to-detail workspace on desktop and a deliberate stacked flow on mobile.

## 🧱 Project Structure

```text
public/
|-- favicon.svg
`-- sample-tenants.json
src/
|-- app.tsx
|-- index.css
|-- main.tsx
|-- components/
|   |-- tenant-list.tsx
|   `-- tenant-panel.tsx
|-- domain/
|   `-- tenants.ts
`-- services/
    `-- mock-tenant-api.ts
```

## 🛠️ Tech Stack

- Preact 10, TypeScript 6, Vite 8, and Tailwind CSS 4
- Zod for fixture and persisted-state validation
- IndexedDB persistence through `idb-keyval`
- Fuse.js for forgiving tenant search
- Preact Signals, Lucide icons, and date-fns

## 📦 Included Demo Data

`public/sample-tenants.json` contains six synthetic organizations across trial, active, restricted, and churn-risk states. The fixture covers varied plans, renewal dates, seat and usage pressure, feature flags, billing context, owners, and audit history so every filter and action is testable immediately.

All organizations, billing details, usage values, and audit entries are synthetic and remain in the browser.

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- Replace functions in `src/services/mock-tenant-api.ts` with authenticated tenant endpoints while preserving the domain contracts consumed by the UI.
- Persisted data is validated before use; incompatible local state falls back to the bundled fixture.
- Revalidate seat limits, plan eligibility, feature access, and lifecycle transitions on the server; browser checks are usability safeguards only.
- Add recent-authentication or approval requirements before production restriction, reactivation, entitlement, or quota changes.
- Write immutable server-side audit records with a trusted actor identity instead of accepting actor details from the client.
- Destructive-looking operations affect synthetic sample data only and can always be restored.
- The tenant list becomes a compact scanning rail on desktop and a safe stacked workflow on mobile.
- Mock calls include deterministic latency so loading, disabled, confirmation, success, and failure states can be connected to a real API without redesigning the workflow.

## 🧪 Build & Checks

```bash
npm run format:check
npm run build
npm run preview
npm audit --omit=dev
```

## 🌐 Vercel Deployment

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).
