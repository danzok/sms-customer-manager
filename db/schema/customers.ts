import { pgTable, text, timestamp, boolean, varchar, index } from "drizzle-orm/pg-core";

/**
 * Customers table for storing phone numbers with validation and state information
 * Used for SMS marketing campaigns and customer management
 */
export const customers = pgTable("customers", {
    id: text("id").primaryKey(),
    phone: varchar("phone", { length: 20 }).notNull().unique(),
    state: varchar("state", { length: 2 }), // US state code (e.g., 'CA', 'NY')
    valid: boolean("valid").notNull().default(false),
    label: text("label"), // Optional customer label/name
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    // Index for efficient querying by phone number
    phoneIdx: index("customers_phone_idx").on(table.phone),
    // Index for efficient querying by state
    stateIdx: index("customers_state_idx").on(table.state),
    // Index for filtering by validation status
    validIdx: index("customers_valid_idx").on(table.valid),
}));

// TypeScript types for the Customer model
export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;