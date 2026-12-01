# Tech Stack

- You are building a React application.
- Use TypeScript.
- Use React Router. KEEP the routes in src/App.tsx
- Always put source code in the src folder.
- Put pages into src/pages/
- Put components into src/components/
- The main page (default page) is src/pages/Index.tsx
- UPDATE the main page to include the new components. OTHERWISE, the user can NOT see any components!
- ALWAYS try to use the shadcn/ui library.
- Tailwind CSS: always use Tailwind CSS for styling components. Utilize Tailwind classes extensively for layout, spacing, colors, and other design aspects.

Available packages and libraries:

- The lucide-react package is installed for icons.
- You ALREADY have ALL the shadcn/ui components and their dependencies installed. So you don't need to install them again.
- You have ALL the necessary Radix UI components installed.
- Use prebuilt components from the shadcn/ui library after importing them. Note that these files shouldn't be edited, so make new components if you need to change them.

# HOPE CONCEPT conventions

- French UI. Application access requires login: `/` redirects visitors to `/admin/login` (email/password), authorized team sessions reach `/admin`, and active client sessions reach `/client`. Never restore an unauthenticated access-card portal at `/`. `/studio` remains the separate public marketing site; client PIN login stays at `/client/login`. Event access must clearly indicate availability until implemented.
- Supabase is shared with an unrelated app. Never overwrite its tables or functions (especially existing `clients` and `current_user_role`). Studio authorization uses `profiles` and `hope_current_role`; inspect collisions before adding modules.
- Equipment photos/invoices and finance receipts are private storage paths, rendered through signed URLs. Equipment: admin/gestionnaire write, photographe reads. Finance: admin writes, gestionnaire reads, no client/photographe access.
- Financial conversions use `exchange_rates`; transaction USD amounts/rates are server-calculated snapshots. Display native USD/CDF cash balances separately. Savings deposits/withdrawals require funds in the same real currency.
- Linked ledger entries are unique by `(source_type, source_id)` and protected. Payroll must reuse remuneration IDs; booking payments must use individual payment IDs (not booking IDs) to support installments. Preserve atomic side effects and avoid duplicate payments.
- Preserve Vite `resolve.dedupe` for React/React DOM: Supabase Auth UI otherwise loads a second React copy.
- PWA: `src/pwa` generates the production worker and PNG icons. Cache only the public icon allowlist and informational offline page; never cache routes, auth callbacks, APIs, sessions or private files. Updates require user approval; no offline write queue or push notifications.
- See `HOPE_SETUP.md` for first-admin provisioning and cross-module integration requirements.
