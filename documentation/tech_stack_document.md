# Tech Stack Document for SMS Customer Manager & Marketing SaaS Foundation

## Frontend Technologies

Our frontend is built to give users a smooth, responsive experience and make it easy for you to customize and extend the UI without reinventing the wheel.

- **Next.js (App Router)**
  - Provides file-based routing and makes it simple to create new pages (like `/dashboard/customers`) and API endpoints in one framework.
  - Supports Server Components and Server Actions for fast data loading and form handling without full page reloads.
- **TypeScript**
  - Adds static typing to JavaScript so data shapes (e.g., `Customer` with `phone`, `state`, `valid`) stay consistent from the database through the UI.
  - Catches errors at compile time, reducing runtime bugs.
- **shadcn/ui**
  - A library of accessible, customizable React components (inputs, buttons, accordions, tables).
  - Speeds up development by giving you pre-built building blocks for your forms and state-grouped lists.
- **Tailwind CSS**
  - A utility-first CSS framework that lets you style components directly in your markup (e.g., `className="p-4 bg-white dark:bg-gray-800"`).
  - Built-in dark mode support to match user preferences or branding.

These tools work together to help you create polished, responsive pages—like your customer upload form and collapsible state lists—quickly and consistently.

## Backend Technologies

The backend powers authentication, data validation, storage, and communication with external services.

- **Next.js API Routes & Server Actions**
  - Let you implement endpoints (e.g., `POST /api/customers/upload`) and server-side form handlers in the same codebase as your pages.
  - Server Actions streamline form submissions and UI updates without client-side fetch calls or page reloads.
- **Better Auth**
  - Pre-configured authentication system for sign-up/sign-in flows.
  - Ready to secure your dashboard when you decide to enable user accounts and role-based access.
- **Drizzle ORM**
  - A type-safe ORM for defining your `customers` schema and running queries in TypeScript.
  - Integrates with **Drizzle Kit** to manage migrations (`npx drizzle-kit generate:pg`, `npx drizzle-kit push:pg`).
- **PostgreSQL**
  - A reliable, production-grade relational database for persisting customer records with fields for phone number, state, and validity.
- **Multer**
  - Middleware for handling multipart/form-data (file uploads) in your API routes.
- **Papaparse**
  - A fast CSV parser that can stream large files row-by-row, enabling efficient processing and error collection.
- **libphonenumber-js**
  - Library to format and extract geolocation data (US state) from phone numbers.
- **Twilio SDK (Lookup API)**
  - Checks real-time validity of phone numbers, preventing bad data from entering your database.

Together, these components ensure secure user flows, accurate data processing, and a clear path from raw uploads to validated, state-grouped records in your database.

## Infrastructure and Deployment

To keep development and production environments consistent and your deployments reliable, we’ve chosen containerization and simple config strategies.

- **Docker**
  - Containerizes the Node.js app and PostgreSQL database, so everyone on your team runs the same setup locally and in production.
  - Simplifies spinning up the full stack with a single `docker-compose up` command.
- **Environment Variables (`.env` files)**
  - Store secrets like `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and database credentials outside of source code.
  - `.env.example` provides a template for required settings.
- **Version Control (Git/GitHub)**
  - Tracks changes, enables collaboration, and integrates with CI/CD pipelines for automated builds and tests.
- **Drizzle Kit Migrations**
  - Keeps your database schema versioned and consistent across environments.
  - Automates table creation and updates when you adjust your `db/schema` files.

These choices give you reproducible environments, clear credential management, and a foundation for adding continuous integration and deployment workflows.

## Third-Party Integrations

We rely on proven external services to extend functionality without building everything from scratch.

- **Twilio**
  - **Lookup API** for validating phone numbers and retrieving carrier or geographic info.
  - **Programmable SMS** (future feature) to send marketing messages to your validated customer lists.

Integrating Twilio ensures high deliverability and real-time checks, making your SMS marketing tool reliable and scalable.

## Security and Performance Considerations

Security and performance are baked in from development to deployment.

- **Authentication & Authorization**
  - **Better Auth** secures user sign-up/sign-in and protects dashboard routes.
  - Ready for role-based access control as your SaaS grows.
- **Data Protection**
  - Environment variables keep credentials out of code.
  - Server-side validation (with `libphonenumber-js` and Twilio checks) prevents invalid data from being stored.
- **Error Handling**
  - CSV uploads process row-by-row and collect errors without stopping the entire job.
  - API responses include `{ savedCount, errors }` so the frontend can show clear feedback.
- **Performance Optimizations**
  - **Next.js Server Actions** and Server Components reduce client-side JavaScript and avoid full page reloads.
  - **Papaparse** streaming keeps memory usage low with large files.
  - Consider adding a client-side caching library (e.g., SWR or React Query) to simplify data fetching and keep your UI snappy.
  - For very large imports, future background job processing (e.g., BullMQ) can offload heavy work.

## Conclusion and Overall Tech Stack Summary

This stack is designed to accelerate your SMS Marketing Mini-SaaS while maintaining clarity, security, and scalability:

- **Next.js + TypeScript** for end-to-end type safety and seamless full-stack development.
- **shadcn/ui + Tailwind CSS** for fast, consistent, and accessible UI creation.
- **Drizzle ORM + PostgreSQL** for reliable, type-safe data storage and migrations.
- **Twilio + libphonenumber-js + Papaparse** for robust phone validation and CSV processing.
- **Docker + Environment Variables + Version Control** for consistent environments and secure deployments.

Unique aspects of this setup include Next.js Server Actions for instant UI updates, a rich component library with shadcn/ui, and a fully type-safe pipeline from customer CSV to database. You can now focus on SMS campaign logic, analytics, and future SaaS features, confident that your foundation is solid and production-ready.