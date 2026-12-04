CREATE TABLE `evaluation` (
	`voyageid` int NOT NULL,
	`usagerDonneur` varchar(36) NOT NULL,
	`usagerReceveurid` varchar(36) NOT NULL,
	`note` int NOT NULL,
	`dateEvaluation` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT PRIMARY KEY(`voyageid`,`usagerReceveurid`,`usagerDonneur`)
);
--> statement-breakpoint
CREATE TABLE `passager` (
	`voyageid` int NOT NULL,
	`usagerid` varchar(36) NOT NULL,
	`dateReservation` timestamp NOT NULL DEFAULT (now()),
	`placeReservees` int NOT NULL DEFAULT 1,
	CONSTRAINT PRIMARY KEY(`voyageid`,`usagerid`)
);
--> statement-breakpoint
CREATE INDEX `voyages_recherche_idx` ON `voyage` (`depart`,`arrivee`,`date`);--> statement-breakpoint
ALTER TABLE `evaluation` ADD CONSTRAINT `evaluation_voyageid_voyage_id_fkey` FOREIGN KEY (`voyageid`) REFERENCES `voyage`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `evaluation` ADD CONSTRAINT `evaluation_usagerDonneur_user_id_fkey` FOREIGN KEY (`usagerDonneur`) REFERENCES `user`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `evaluation` ADD CONSTRAINT `evaluation_usagerReceveurid_user_id_fkey` FOREIGN KEY (`usagerReceveurid`) REFERENCES `user`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `passager` ADD CONSTRAINT `passager_voyageid_voyage_id_fkey` FOREIGN KEY (`voyageid`) REFERENCES `voyage`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `passager` ADD CONSTRAINT `passager_usagerid_user_id_fkey` FOREIGN KEY (`usagerid`) REFERENCES `user`(`id`) ON DELETE CASCADE;