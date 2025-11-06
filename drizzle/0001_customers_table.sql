-- Create customers table for SMS marketing
CREATE TABLE IF NOT EXISTS "customers" (
	"id" text PRIMARY KEY NOT NULL,
	"phone" varchar(20) NOT NULL,
	"state" varchar(2),
	"valid" boolean DEFAULT false NOT NULL,
	"label" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customers_phone_unique" UNIQUE("phone")
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS "customers_phone_idx" ON "customers" ("phone");
CREATE INDEX IF NOT EXISTS "customers_state_idx" ON "customers" ("state");
CREATE INDEX IF NOT EXISTS "customers_valid_idx" ON "customers" ("valid");