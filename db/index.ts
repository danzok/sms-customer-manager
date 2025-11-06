import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as customersSchema from './schema/customers';

export const db = drizzle(process.env.DATABASE_URL!, {
    schema: { ...authSchema, ...customersSchema },
});

// Export individual schemas for convenience
export { user, session, account, verification } from './schema/auth';
export { customers } from './schema/customers';

// Export types
export type User = typeof authSchema.user.$inferSelect;
export type Customer = typeof customersSchema.customers.$inferSelect;