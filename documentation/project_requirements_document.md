# Project Requirements Document (PRD)

## 1. Project Overview

SMS Customer Manager & Marketing is a mini-SaaS application that allows users to upload, validate, and organize customer phone numbers by U.S. state, laying the groundwork for future SMS marketing campaigns. It provides a secure dashboard where users can import large customer lists via CSV or add numbers manually, automatically classify each contact by state, and verify phone validity using Twilio’s Lookup API and libphonenumber-js. The result is a clean, segmented customer database ready for targeted messaging.

This foundation is being built to eliminate boilerplate setup and let you focus on core marketing logic. By leveraging Next.js, TypeScript, Drizzle ORM, Tailwind CSS, and containerization, the goal is a production-ready MVP that:  
• Onboards customer data at scale  
• Ensures data integrity through rigorous validation  
• Provides a fast, reactive UI  
• Can be extended later with messaging campaigns, analytics, and more

**Key Objectives / Success Criteria**  
• Stable CSV/manual upload flow with row-by-row error handling  
• Accurate phone validation and state assignment for ≥ 95% of U.S. numbers  
• Dynamic dashboard that refreshes data without full reloads  
• Secure handling of credentials and personal data  
• Dockerized setup for consistent local/dev/prod environments

---

## 2. In-Scope vs. Out-of-Scope

**In-Scope (MVP v1.0)**
- User authentication and protected dashboard (Better Auth)  
- “Customer Upload” page with CSV import and manual number entry  
- Row-by-row phone validation:  
  • State parsing via libphonenumber-js  
  • Validity checks via Twilio Lookup API  
- Persisting `{ phone, state, valid }` to a `customers` table in PostgreSQL (Drizzle ORM)  
- State-grouped, collapsible customer list display on the dashboard  
- Real-time UI updates via Next.js Server Actions or API Routes + SWR/TanStack Query  
- Environment setup and Docker containers for Node.js app and PostgreSQL

**Out-of-Scope (Later Phases)**
- Sending SMS campaigns (Twilio Programmable SMS)  
- Role-based access control (multi-tenant user roles)  
- Detailed analytics and reporting dashboard  
- Background job processing for very large files (e.g., BullMQ)  
- Full GDPR/CCPA compliance tooling (beyond basic data security)  
- Mobile-specific UI/UX adaptations

---

## 3. User Flow

A new visitor lands on the sign-up page, registers with email/password (Better Auth), and is redirected to the protected dashboard. From here, the left sidebar shows navigation links (Home, Customers, Settings). The user clicks “Customers” and sees two main sections: “Upload Customers” and “Customer List.”

On the “Upload Customers” panel, the user chooses a CSV file or enters a single phone number manually. Upon clicking **Upload**, the form triggers a Server Action (or API call). The backend parses the file row-by-row (Papaparse + multer), validates each number (`libphonenumber-js` and Twilio Lookup), and writes results to the database. The server responds with `{ savedCount, errors }`. The UI displays a toast message summarizing success/failures and automatically refreshes the “Customer List.”

Now the user scrolls to the collapsible “Customer List” section, where contacts are grouped by state. Each state heading shows count and can expand to reveal a table of valid and invalid numbers. The user can collapse groups, filter states via a search input, or click a button to export a state’s contacts as CSV (future enhancement).

---

## 4. Core Features

- **Authentication & Dashboard**  
  • Secure sign-up/sign-in (Better Auth)  
  • Protected routes under `/app/dashboard`
- **Customer Upload Interface**  
  • CSV file upload (multer + Papaparse streaming)  
  • Manual single-number entry  
  • Robust error collection per row without aborting full import
- **Phone Validation Utility**  
  • State extraction with `libphonenumber-js`  
  • Real-time validity check via Twilio Lookup API  
  • Categorize each record `{ phone, state, valid }`
- **Customer List Display**  
  • Collapsible state-grouped view using shadcn/ui Accordion or Collapsible  
  • Table component for listing numbers and validity status  
  • Client-side filtering or search by state name
- **API Routes / Server Actions**  
  • `POST /api/customers/upload`  
  • `GET /api/customers?groupBy=state`  
  • (Future) `GET /api/customers/export?state=XX`
- **Data Persistence**  
  • PostgreSQL `customers` table via Drizzle ORM  
  • Migrations managed by Drizzle Kit
- **Dynamic UI Updates**  
  • Next.js Server Actions or API + SWR/TanStack Query for auto-refresh  
  • Toast/notification system for feedback
- **Deployment & Environment**  
  • Dockerfile and `docker-compose.yml` for app + database  
  • `.env` management for DB URL, Twilio credentials

---

## 5. Tech Stack & Tools

- **Frontend**  
  • Next.js 13+ (App Router, React Server & Client Components)  
  • React + TypeScript  
  • shadcn/ui component library  
  • Tailwind CSS for styling
- **Backend**  
  • Next.js API Routes / Server Actions (Node.js + TypeScript)  
  • Better Auth for authentication flows  
  • multer for file uploads  
  • Papaparse for CSV parsing
- **Phone Validation & Integration**  
  • libphonenumber-js (state & format extraction)  
  • Twilio Node SDK (Lookup API)
- **Database**  
  • PostgreSQL  
  • Drizzle ORM + Drizzle Kit migrations
- **Data Fetching**  
  • SWR or TanStack Query (optional) for client caching and re-fetching
- **Dev & Deployment**  
  • Docker & Docker Compose  
  • VSCode + recommended extensions (ESLint, Prettier, Tailwind CSS IntelliSense)

---

## 6. Non-Functional Requirements

- **Performance**  
  • Server should process a 10k-row CSV within 5 seconds (local environment).  
  • UI re-render of customer list under 200 ms post–upload response.
- **Security**  
  • All routes under `/app/dashboard` require valid JWT/session.  
  • Sanitize CSV inputs; enforce phone number regex patterns.  
  • Store secrets (DB URL, Twilio keys) in environment variables only.
- **Reliability**  
  • Handle partial failures: collect errors per row, do not roll back valid inserts.  
  • Gracefully degrade if Twilio Lookup is unreachable: mark numbers as “unverified.”
- **Usability & Accessibility**  
  • Keyboard-navigable forms and lists.  
  • ARIA labels on collapsible panels.  
  • Dark and light mode support.
- **Maintainability**  
  • Type-safe everywhere: shared `Customer` type across schema, API, UI.  
  • Modular components and utilities for easy extension.

---

## 7. Constraints & Assumptions

**Constraints**  
- Twilio Lookup API rate limits (default 1 request/sec): may require throttling or bulk lookups.  
- Maximum CSV file size capped at 5 MB to prevent memory/timeouts.  
- Deployment environment must support Docker containers.

**Assumptions**  
- Better Auth is configured and available, though user-management UI is minimal.  
- PostgreSQL instance is accessible via a single connection string, and migrations can run on startup or via CI.  
- Users uploading numbers are U.S.-based; international support is out of scope.

---

## 8. Known Issues & Potential Pitfalls

- **Large File Timeouts**: Node’s default request timeout may kill long uploads. Mitigation: set higher timeouts or move to chunked/background jobs later.
- **Twilio Rate Limits**: Bulk lookups may hit throttling. Mitigation: implement a simple queue or introduce delays between API calls.
- **Data Consistency**: Partial failures leave mixed valid/invalid states. Mitigation: always return detailed error object so UI and user know which rows failed.
- **UI Flicker**: Instant re-fetch after upload may cause layout shift. Mitigation: use optimistic UI patterns or skeleton loaders during refetch.
- **Environment Drift**: Differences between local Docker and production may break migrations. Mitigation: keep `docker-compose.yml` and CI config in sync, lock PostgreSQL version.


*End of Document*