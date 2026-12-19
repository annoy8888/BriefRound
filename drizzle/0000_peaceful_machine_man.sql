CREATE TABLE `feedback` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`submitted` text NOT NULL,
	`item` text NOT NULL,
	`rating` integer NOT NULL,
	`again` text NOT NULL,
	`topic` text NOT NULL,
	`note` text NOT NULL
);
