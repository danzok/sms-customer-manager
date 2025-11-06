# SMS Customer Manager Frontend Guidelines

This document outlines the frontend setup, design principles, and technologies powering the SMS Customer Manager. It’s written in everyday language so anyone—even without a technical background—can understand how the frontend is organized and why it works the way it does.

## 1. Frontend Architecture

### Overview
- **Framework:** Next.js (App Router) gives us a file-based routing system and server-rendered pages.
- **Language:** TypeScript adds type safety, helping catch errors early.
- **UI Library:** shadcn/ui—an accessible set of React components styled with Tailwind CSS.
- **Styling:** Tailwind CSS for utility-first, responsive styling out of the box.

### How It Supports Scalability, Maintainability, and Performance
- **Scalable Structure:** Pages and API routes live in the `app/` folder. Components live in `components/`. Utilities go in `lib/`, and database schemas in `db/`. This clear separation keeps growing code organized.
- **Type Safety:** Using TypeScript across schema, API handlers, and React components helps prevent mismatches and runtime errors.
- **Server Actions & Server Components:** Allows some logic (like data fetching) to run on the server, reducing bundle size on the client and improving initial load times.
- **Component Reuse:** A library of small, focused components means we never rewrite the same UI twice. Maintenance and updates happen in one place.

## 2. Design Principles

1. **Usability:** Simple, intuitive forms and tables guide users through uploading and browsing customer data.
2. **Accessibility:** All UI elements (buttons, inputs, tables) meet WCAG standards. Keyboard navigation and screen-reader labels are baked in by shadcn/ui.
3. **Responsiveness:** Layouts adapt to mobile, tablet, and desktop. Tailwind’s responsive utilities (`sm:`, `md:`, `lg:`) make this straightforward.
4. **Consistency:** A shared color palette, typography, and spacing create a unified look.

### How These Principles Are Applied
- **Form Labels & Hints:** Every input has a clear label and optional help text.
- **Keyboard Focus:** Buttons and links show a visible outline when focused.
- **ARIA Attributes:** Important for screen-reader users (e.g., `aria-expanded` on collapsibles).
- **Mobile-Friendly Layout:** The dashboard stacking order shifts from columns on desktop to rows on mobile.

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS:** Utility-first classes applied directly in JSX for rapid styling.
- **No external CSS files:** All styles defined via Tailwind or via shadcn/ui component props.

### Theming
- **Light & Dark Mode:** Users can toggle themes. A React Context stores the preference and persists it in `localStorage`. Tailwind’s `dark:` variant switches colors.

### Visual Style
- **Overall Style:** Modern flat design with crisp edges and subtle shadows for depth. Focus is on clarity and ease of scanning data.

### Color Palette (Tailwind / Hex)
- Primary: indigo-500 (#6366F1)  
- Secondary: emerald-500 (#10B981)  
- Accent: pink-500 (#EC4899)  
- Background Light: gray-50 (#F9FAFB)  
- Background Dark: gray-900 (#111827)  
- Text Dark: gray-800 (#1F2937)  
- Text Light: gray-100 (#F3F4F6)

### Typography
- **Font Family:** Inter, a clean, easy-to-read sans-serif.
- **Font Weights:** Regular (400) for body text, Medium (500) for labels, Bold (700) for headings.

## 4. Component Structure

### Organization
- `components/`: Reusable pieces like `CustomerUploadForm`, `CustomerList`, `StateGroup`, `DataTable`, etc.
- `app/`: Page and layout components live alongside routing files.

### Reuse & Maintenance
- **Single Responsibility:** Each component does one job (e.g., upload form, list display).
- **Props-Driven:** Components accept data and callback props, making them flexible.
- **Folder Structure Example:**
  /components
    ├── CustomerUploadForm.tsx
    ├── CustomerList.tsx
    ├── StateGroup.tsx
    └── DataTable.tsx

### Benefits of Component-Based Architecture
- Updates happen in one place, reducing bugs.
- Easier testing of small pieces.
- Components can be shared across pages and even future projects.

## 5. State Management

### Local vs Shared State
- **Local State:** React’s `useState` for form inputs, toggles, and simple UI flags.
- **Shared State:**
  • _Customer Data:_ Managed by a data-fetching library (see next section) or React Context if needed.
  • _Theme Preference:_ React Context + `useContext`.

### Data Fetching & Caching
- **Recommended Library:** TanStack Query (React Query) or SWR.
  • Automatically caches and refetches customer lists.
  • Simplifies loading and error states.
  • Keeps UI in sync after uploads or deletions.

## 6. Routing and Navigation

### Routing
- **File-Based Routing:** Next.js App Router uses the `app/` folder. For example:
  • `app/dashboard/layout.tsx` wraps all dashboard pages.
  • `app/dashboard/customers/page.tsx` is the customer upload/list view.
  • `app/api/*` defines backend endpoints.

### Navigation
- **Dashboard Sidebar:** A persistent left nav with links: Upload Customers, View Reports, Settings.
- **Breadcrumbs & Tabs:** Optional controls at the top of pages to help users know where they are.

## 7. Performance Optimization

### Key Strategies
1. **Code Splitting:** Next.js auto-chunks pages. We can also use `dynamic()` to lazily load heavy components (e.g., a large table).
2. **Lazy Loading:** Images and optional feature modules load only when needed.
3. **Asset Optimization:** Next.js Image component compresses images. Tailwind purges unused CSS in production.
4. **Server Components:** Fetch data on the server side to reduce client bundle size.
5. **CDN Delivery:** Static assets (JS/CSS) served via CDN for faster global access.

### Impact on User Experience
- Faster initial loads.
- Smooth interactions without jank.
- Lower data usage for mobile users.

## 8. Testing and Quality Assurance

### Testing Strategies
- **Unit Tests:** Jest + React Testing Library for components and utilities (e.g., phone-validator logic).
- **Integration Tests:** Test interactions between form, upload API, and database mock using Jest.
- **End-to-End (E2E):** Cypress to simulate user flows: login, CSV upload, list view, export CSV.

### Tools & Frameworks
- **Jest:** Fast unit testing.
- **React Testing Library:** Encourages testing from user perspective.
- **Cypress:** Full-browser testing for critical workflows.
- **Linting & Formatting:** ESLint with TypeScript plugin and Prettier to enforce code style and catch issues early.

## 9. Conclusion and Overall Frontend Summary

This frontend setup combines the best of modern web development:
- A solid **Next.js** foundation for routing and performance.
- **TypeScript** everywhere, ensuring type safety.
- **shadcn/ui** + **Tailwind CSS** for accessible, flexible styling.
- A clear **component structure** that promotes reuse and easy maintenance.
- **Server Actions** and data-fetching best practices for a snappy user experience.
- **Thorough testing** strategies to keep your code reliable.

Together, these guidelines ensure that as you build out the SMS marketing features—customer uploads, Twilio integration, state-grouped lists—you’ll have a consistent, maintainable, and high-performing frontend that aligns with your project goals and delivers a smooth experience for your users.
