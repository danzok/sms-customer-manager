# Backend Structure Document

## 1. Backend Architecture

Our backend is built on the Next.js App Router running on Node.js. It follows a clear separation of concerns:

- **API Route Handlers (Controllers):** Each endpoint lives in the `app/api/` directory as a server-side function. These handlers receive requests, orchestrate business logic, and return responses.
- **Service Layer (Business Logic):** Inside a `lib/` folder, we keep reusable utilities—like phone number validation and Twilio client initialization—separate from route code. This makes testing and maintenance easier.
- **ORM Layer:** We use Drizzle ORM to translate JavaScript/TypeScript calls into safe SQL queries. That keeps our code type-safe and helps us catch mistakes at compile time.

Scalability & Performance

- **Containerization:** The entire app runs in Docker, so we can spin up new instances quickly, whether on a serverless platform or a container cluster.
- **Serverless Friendly:** Since Next.js API routes can run as serverless functions, our backend can auto-scale to handle sudden traffic spikes without manual intervention.
- **Caching & Queues (optional):** We can introduce Redis for caching repeated queries or BullMQ for offloading long-running tasks, ensuring our API stays responsive.

Maintainability

- **TypeScript Everywhere:** Types flow from the database schema (via Drizzle) to our API and UI layers.
- **Modular Folder Structure:** API routes, shared utilities, database code, and frontend pages each have their own clear home.

---

## 2. Database Management

We chose PostgreSQL for its reliability and rich feature set. Drizzle ORM sits on top to provide:

- **Type-Safe Queries:** Every table and column is defined in TypeScript, so you get editor hints and compilation checks.
- **Migrations:** We use Drizzle Kit to generate and run migrations, ensuring every environment (local, staging, production) has the same schema.
- **Connection Pooling:** In production, we set up a connection pool (via the Node.js Postgres driver) to reuse database connections and reduce latency.

Data Handling Practices

- **Row-by-Row Inserts with Error Accumulation:** For CSV uploads, we parse and validate each row independently, log any errors, and continue processing. The final response tells the frontend how many rows succeeded and where errors occurred.
- **Indexes:** We index the `phone` and `state` columns for fast lookups and grouping.
- **Backups & Snapshots:** We schedule regular database backups and keep point-in-time recovery enabled on our managed Postgres service.

---

## 3. Database Schema

**Human-Readable Description:**

- **Table: customers**  
  - **id:** Unique identifier (UUID)  
  - **phone:** Customer phone number as text  
  - **state:** Two-letter U.S. state code (e.g., "CA", "NY")  
  - **valid:** Boolean flag for Twilio validation status  
  - **created_at:** Timestamp when the record was inserted  

**PostgreSQL Schema Definition:**
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE customers (
  id          UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone       TEXT      NOT NULL,
  state       CHAR(2)   NOT NULL,
  valid       BOOLEAN   NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_state ON customers(state);
```  

---

## 4. API Design and Endpoints

We follow a RESTful style using Next.js route handlers under `app/api/customers`. Key endpoints:

- **POST /api/customers/upload**  
  Purpose: Handle CSV file uploads or manual entry.  
  Flow:  
  • Parse the file with `papaparse`  
  • Validate each number (`libphonenumber-js` + Twilio Lookup via our `lib/phone-validator.ts`)  
  • Insert rows into PostgreSQL via Drizzle ORM  
  • Return `{ savedCount, errors: [ { row, message } ] }`

- **GET /api/customers**  
  Purpose: Fetch all saved customers.  
  Query Params: `?groupBy=state` (optional)  
  Response: A list of customers, optionally grouped by state.

- **GET /api/customers/export**  
  Purpose: Generate a CSV download of customers, optionally filtered by state.  
  Response: `text/csv` attachment stream.

- **POST /api/customers/manual**  
  Purpose: Add a single phone number (falls back to upload logic).  
  Payload: `{ phone: string }`  
  Response: `{ id, phone, state, valid }`

Authentication & Authorization

- All endpoints live behind our authentication middleware. In the future, we’ll plug in Better Auth or another JWT solution to protect routes.

---

## 5. Hosting Solutions

We support two main hosting patterns:

1. **Serverless (Vercel / Netlify):**  
   - Pros: Automatic scaling, built-in CDN, zero-config SSL, no server maintenance  
   - Cons: Cold starts on low-traffic functions, limited long-running tasks

2. **Containerized (Docker on AWS ECS / GCP Cloud Run):**  
   - Pros: Full control over environment, easy integration with Redis/queue services, stable warm instances  
   - Cons: Slightly more setup and ongoing infrastructure maintenance

**Database Hosting:**  
- Use a managed PostgreSQL service (AWS RDS, Google Cloud SQL, or Heroku Postgres) for automated backups, high availability, and easy scaling.

---

## 6. Infrastructure Components

- **Load Balancer / API Gateway:** Routes incoming traffic to healthy container instances or serverless function endpoints.
- **CDN:** (Vercel’s built-in or Cloudflare) caches static assets and API responses where appropriate to reduce latency.
- **Caching Layer (Optional):** Redis, to store recent query results or Twilio validation lookups and reduce external API calls.
- **Job Queue (Optional):** BullMQ on top of Redis for offloading large CSV processing or scheduled SMS campaigns.
- **Monitoring & Logging Pipeline:** Centralized logs go to a service like Datadog, Logflare, or AWS CloudWatch. Errors and exceptions can be captured by Sentry.

---

## 7. Security Measures

- **HTTPS Everywhere:** TLS is enforced for all inbound traffic—automatic on Vercel, managed via load balancers on container setups.
- **Environment Variables:** Sensitive credentials (database URL, Twilio SID/token, API keys) are stored in environment variables, never checked into source control.
- **Authentication & Authorization:** Currently planned via Better Auth with JWT/session cookies—protects all `/api` routes.
- **Input Validation & Sanitization:** We validate phone numbers strictly, sanitize CSV input, and rely on Drizzle ORM to guard against SQL injection.
- **Data Encryption at Rest:** Managed by the cloud provider for PostgreSQL. We can optionally enable application-level encryption for extra compliance.
- **Rate Limiting & Throttling:** Future enhancement—protect our Twilio Lookup calls and prevent abuse by limiting request rates per user or IP.

---

## 8. Monitoring and Maintenance

**Monitoring Tools & Practices:**
- **Uptime / Health Checks:** Automated pings to API endpoints, alerting on any downtime.
- **Error Tracking:** Sentry captures exceptions in both serverless functions and container logs.
- **Performance Metrics:** Use Datadog or AWS CloudWatch to track latency, CPU/memory usage, and database performance.

**Maintenance Strategies:**
- **Automated Database Backups:** Daily snapshots and point-in-time recovery.
- **Drizzle Kit Migrations:** Enforced as part of our CI/CD pipeline so schema changes are versioned and applied automatically.
- **Dependency Updates:** Dependabot or a similar tool to keep npm packages up to date, especially for security patches.
- **Regular Load Testing:** To identify performance bottlenecks before traffic spikes.

---

## 9. Conclusion and Overall Backend Summary

This backend structure supports your SMS Marketing Mini-SaaS with a modern Node.js/Next.js stack, a reliable PostgreSQL store via Drizzle ORM, and clear separation between routing, business logic, and data access. By containerizing the app or leveraging serverless deployments, we ensure it can grow with your customer base. Security, monitoring, and automated maintenance practices are built in from day one—so you can focus on building features like CSV uploads, state-grouped displays, and Twilio-powered SMS campaigns rather than worrying about infrastructure.