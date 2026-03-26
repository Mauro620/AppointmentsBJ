CREATE TABLE IF NOT EXISTS "users" (
	"id" UUID UNIQUE,
	"email" VARCHAR,
	"password_hash" VARCHAR,
	"full_name" VARCHAR,
	"role" VARCHAR,
	"is_active" BOOLEAN DEFAULT true,
	"created_at" TIMESTAMP,
	"updated_at" TIMESTAMP,
	PRIMARY KEY("id")
);




CREATE TABLE IF NOT EXISTS "appointments" (
	"id" UUID UNIQUE,
	"supplier" VARCHAR,
	"product_line" VARCHAR,
	"scheduled_at" TIMESTAMP,
	"delivered_at" TIMESTAMP,
	"status" VARCHAR DEFAULT 'scheduled',
	"observations" TEXT,
	"created_by" UUID,
	"created_at" TIMESTAMP,
	"updated_at" TIMESTAMP,
	PRIMARY KEY("id")
);




CREATE TABLE IF NOT EXISTS "auth_otps" (
	"id" UUID UNIQUE,
	"user_id" UUID,
	"code" VARCHAR(6),
	"expires_at" TIMESTAMP,
	"is_used" BOOLEAN DEFAULT false,
	PRIMARY KEY("id")
);




CREATE TABLE IF NOT EXISTS "password_resets" (
	"id" UUID UNIQUE,
	"user_id" UUID,
	"token" VARCHAR,
	"expires_at" TIMESTAMP,
	PRIMARY KEY("id")
);



ALTER TABLE "appointments"
ADD FOREIGN KEY("created_by") REFERENCES "users"("id")
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE "auth_otps"
ADD FOREIGN KEY("user_id") REFERENCES "users"("id")
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE "password_resets"
ADD FOREIGN KEY("user_id") REFERENCES "users"("id")
ON UPDATE NO ACTION ON DELETE NO ACTION;