# SMS Customer Manager App Flow Document

## Onboarding and Sign-In/Sign-Up

A new user arrives at the SMS Customer Manager landing page by typing the app URL or following a shared link. The landing page prominently offers an option to create a new account or sign in if the user already has credentials. To sign up, the user clicks the sign-up button, fills in an email address and a password, and submits the form. The application sends a confirmation email and asks the user to verify their address. Once verified, the user can return to the sign-in page, enter their email and password, and click the sign-in button. From the dashboard, the user can sign out by clicking the profile icon in the header and choosing the sign-out option. If the user forgets their password, they click the “Forgot Password” link, enter their email address, and receive a password reset email with a secure link. Clicking that link opens a password reset page where the user enters a new password and confirms it, then returns to the sign-in page to log in with the updated credentials.

## Main Dashboard or Home Page

After a successful login, the user lands on the main dashboard page, which is the central hub for all application features. At the top of the page, a header displays the application name on the left and the user’s profile avatar on the right. Below the header, a horizontal navigation bar or sidebar shows links to the core sections: Dashboard Overview, Customers, Settings, and Sign Out. The Dashboard Overview provides quick summary cards for recent uploads or key statistics once that feature is live. The sidebar remains visible as the user clicks through different sections, ensuring easy navigation across the app.

## Detailed Feature Flows and Page Transitions

### Customer Upload Flow

When the user clicks on the Customers link in the sidebar, the application transitions to the customer management page. This page is divided into two main areas. The top area shows the Customer Upload form. The user can choose to upload a CSV file by clicking a file input field and selecting a `.csv` file from their computer. Alternatively, a manual entry form is provided below, where the user types a single phone number into an input field and clicks an Add button. When the user submits the CSV upload form, the app sends the file to the backend using a Next.js Server Action. The server processes the file row by row, using Papaparse to parse the CSV, `libphonenumber-js` to determine the U.S. state from each phone number, and the Twilio Lookup API to verify that each number is valid. As the server processes each row, it collects any errors without stopping. Once complete, it stores the valid entries in the PostgreSQL database via Drizzle ORM and returns a JSON response with a count of saved records and any error messages. The frontend then shows a banner with the number of successful saves and lists any rows that failed validation.

### State-Grouped Customer Display

Below the upload form, the page displays the full list of saved customers grouped by state inside collapsible sections. Each state heading uses the Shadcn/UI Collapsible component. When the user clicks on a state name, that section expands to reveal a table of phone numbers and validity flags, rendered with the same UI library’s Table component. If the user uploads new data, the component uses SWR or React Query to refetch the list automatically and update the display without reloading the entire page.

### Exporting Customer Data

On the same Customers page, an Export button appears near the top. When the user clicks this button, the frontend triggers a fetch to an export API route. The server gathers all customer records, organizes them by state, generates a CSV string with proper headers, and returns it with a `Content-Disposition` header set to attachment. The browser then prompts the user to download a file named `customers-by-state.csv`. Once the download starts, the user sees a toast message confirming that the export has begun.

## Settings and Account Management

If the user clicks Settings in the sidebar, the app navigates to the Settings page. Here, the user sees a form prefilled with their profile information such as display name and email address. They can update their name or change their password by entering the current password and a new password twice for confirmation. After editing, the user clicks Save Changes, and the app sends an update request to the server. Once the server confirms the update, the user sees a success message. A tab or link on this page leads to the Billing section if subscription management is enabled in the future. If the user decides to return to the main dashboard, they click the Dashboard link in the sidebar or the application logo in the header, taking them back to the home page.

## Error States and Alternate Paths

If the user uploads a malformed CSV, the backend identifies parsing errors or missing columns and returns specific messages tied to each row. The frontend displays these errors above the upload form, allowing the user to correct the file and try again. During manual entry, if a phone number fails validation or is detected as invalid by Twilio, an inline error message appears next to the input field explaining the issue. If the user loses internet connectivity while performing any action, a full-page banner alerts them to the connection issue and disables form fields until service is restored. If the user attempts to access a protected page without being signed in, they are redirected to the login page with a notice to sign in first. In rare cases of server errors, a fallback error page appears with a message to retry and a link back to the main dashboard.

## Conclusion and Overall App Journey

A user begins by signing up with an email and password, verifies the account, and logs in to arrive at the dashboard. They navigate to the Customer section to upload contact lists via CSV or manual entry. Each phone number is validated for format and state, then stored in the database. The user can view and expand state-based groups of customers, re-upload corrected lists, and export all records to CSV. Profile and account settings are available under Settings, and the user always has the option to sign out. Throughout the experience, the application provides clear feedback on successful operations, validation errors, or connectivity issues, ensuring that users can confidently manage their SMS customer lists from sign-up to daily use.