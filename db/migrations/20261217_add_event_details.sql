BEGIN;
ALTER TABLE "event_prices" ALTER COLUMN "amount" SET DATA TYPE numeric(12, 2);--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "city" text DEFAULT 'prague' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "summary" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "participation_info" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "source_url" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "source_checked_at" timestamp;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "venue_name" text;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "latitude" numeric(9, 6);--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "longitude" numeric(9, 6);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "events_city_date_idx" ON "events" USING btree ("city","date");
COMMIT;
