CREATE TABLE `requests` (
	`id` text PRIMARY KEY NOT NULL,
	`slot` text,
	`details` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `requests_slot_unique` ON `requests` (`slot`);