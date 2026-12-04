CREATE TABLE `analyse_ia` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`fichier_source_id` int NOT NULL,
	`nom_modele` varchar(100),
	`nom_version` varchar(50),
	`debut_analyse` timestamp,
	`fin_analyse` timestamp,
	`status_analyse` varchar(30)
);
--> statement-breakpoint
CREATE TABLE `appareil` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`projet_id` int NOT NULL,
	`station_id` int NOT NULL,
	`liste_appareils_id` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `client` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom` varchar(60) NOT NULL,
	`adresse` varchar(100),
	`email` varchar(50),
	`num_telephone` varchar(15)
);
--> statement-breakpoint
CREATE TABLE `detection` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`analyse_ia_id` int NOT NULL,
	`espece_id` int NOT NULL,
	`debut_seconds` decimal(10,3) NOT NULL,
	`fin_seconds` decimal(10,3) NOT NULL,
	`confiance` decimal(5,4),
	`type_detection_id` int,
	`heure_detection` timestamp DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `espece` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom_commun` varchar(100) NOT NULL,
	`nom_scientifique` varchar(150),
	`code_espece` varchar(10),
	`type_espece_id` int NOT NULL,
	`sous_espece_id` int
);
--> statement-breakpoint
CREATE TABLE `fichier_analyse` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`detection_id` int NOT NULL,
	`chemin_fichier` text NOT NULL,
	`duree_seconds` decimal(10,3),
	`heure_creation` timestamp DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `fichier_source` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom` varchar(255) NOT NULL,
	`chemin` text NOT NULL,
	`type_fichier_id` int,
	`taille` bigint,
	`duree_secondes` decimal(10,3),
	`heure_enregistrement` datetime,
	`heure_televersement` timestamp DEFAULT (now()),
	`appareil_id` int
);
--> statement-breakpoint
CREATE TABLE `liste_appareils` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom` varchar(30),
	`type` varchar(30)
);
--> statement-breakpoint
CREATE TABLE `liste_milieu` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom_milieu` varchar(30)
);
--> statement-breakpoint
CREATE TABLE `meteo` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`station_id` int NOT NULL,
	`date_heure` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`vitesse_vent` decimal(7,3),
	`vitesse_vent_max` decimal(7,3),
	`pulse_count` int,
	`quantite_pluie` decimal(7,3),
	`direction_vent` smallint,
	`voltage_batterie` decimal(6,3),
	`temperature` decimal(5,2),
	`humidite` decimal(5,2),
	`pression_barometrique` decimal(7,2)
);
--> statement-breakpoint
CREATE TABLE `milieu_principal` (
	`station_id` int PRIMARY KEY,
	`milieu_id` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `milieu_secondaire` (
	`station_id` int NOT NULL,
	`milieu_id` int NOT NULL,
	CONSTRAINT PRIMARY KEY(`station_id`,`milieu_id`)
);
--> statement-breakpoint
CREATE TABLE `projet` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom` varchar(60) NOT NULL,
	`client_id` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sous_espece` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`sous_espece` varchar(50)
);
--> statement-breakpoint
CREATE TABLE `station` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`nom_station` varchar(100) NOT NULL,
	`latitude` decimal(9,6),
	`longitude` decimal(9,6)
);
--> statement-breakpoint
CREATE TABLE `type_detection` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`type` varchar(20) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `type_espece` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`type` varchar(30) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `type_fichier` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`type` varchar(10) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `account` (
	`id` varchar(36) PRIMARY KEY,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` timestamp(3),
	`refresh_token_expires_at` timestamp(3),
	`scope` text,
	`password` text,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(36) PRIMARY KEY,
	`expires_at` timestamp(3) NOT NULL,
	`token` varchar(255) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` varchar(36) NOT NULL,
	CONSTRAINT `token_unique` UNIQUE INDEX(`token`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` varchar(36) PRIMARY KEY,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`image` text,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now()),
	`role` text DEFAULT ('usager'),
	`numero_telephone` text,
	CONSTRAINT `email_unique` UNIQUE INDEX(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` varchar(36) PRIMARY KEY,
	`identifier` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);--> statement-breakpoint
ALTER TABLE `analyse_ia` ADD CONSTRAINT `fk_source_analyse` FOREIGN KEY (`fichier_source_id`) REFERENCES `fichier_source`(`id`);--> statement-breakpoint
ALTER TABLE `appareil` ADD CONSTRAINT `fk_appareil_projet` FOREIGN KEY (`projet_id`) REFERENCES `projet`(`id`);--> statement-breakpoint
ALTER TABLE `appareil` ADD CONSTRAINT `fk_appareil_station` FOREIGN KEY (`station_id`) REFERENCES `station`(`id`);--> statement-breakpoint
ALTER TABLE `appareil` ADD CONSTRAINT `fk_appareil_liste` FOREIGN KEY (`liste_appareils_id`) REFERENCES `liste_appareils`(`id`);--> statement-breakpoint
ALTER TABLE `detection` ADD CONSTRAINT `fk_detection_analysis` FOREIGN KEY (`analyse_ia_id`) REFERENCES `analyse_ia`(`id`);--> statement-breakpoint
ALTER TABLE `detection` ADD CONSTRAINT `fk_espece_detectee` FOREIGN KEY (`espece_id`) REFERENCES `espece`(`id`);--> statement-breakpoint
ALTER TABLE `detection` ADD CONSTRAINT `fk_detection_type` FOREIGN KEY (`type_detection_id`) REFERENCES `type_detection`(`id`);--> statement-breakpoint
ALTER TABLE `espece` ADD CONSTRAINT `fk_espece_type` FOREIGN KEY (`type_espece_id`) REFERENCES `type_espece`(`id`);--> statement-breakpoint
ALTER TABLE `espece` ADD CONSTRAINT `fk_espece_sous_espece` FOREIGN KEY (`sous_espece_id`) REFERENCES `sous_espece`(`id`);--> statement-breakpoint
ALTER TABLE `fichier_analyse` ADD CONSTRAINT `fk_clip_detection` FOREIGN KEY (`detection_id`) REFERENCES `detection`(`id`);--> statement-breakpoint
ALTER TABLE `fichier_source` ADD CONSTRAINT `fk_source_appareil` FOREIGN KEY (`appareil_id`) REFERENCES `appareil`(`id`);--> statement-breakpoint
ALTER TABLE `fichier_source` ADD CONSTRAINT `fk_type_source` FOREIGN KEY (`type_fichier_id`) REFERENCES `type_fichier`(`id`);--> statement-breakpoint
ALTER TABLE `meteo` ADD CONSTRAINT `fk_meteo_station` FOREIGN KEY (`station_id`) REFERENCES `station`(`id`);--> statement-breakpoint
ALTER TABLE `milieu_principal` ADD CONSTRAINT `fk_principal_station` FOREIGN KEY (`station_id`) REFERENCES `station`(`id`);--> statement-breakpoint
ALTER TABLE `milieu_principal` ADD CONSTRAINT `fk_principal_milieu` FOREIGN KEY (`milieu_id`) REFERENCES `liste_milieu`(`id`);--> statement-breakpoint
ALTER TABLE `milieu_secondaire` ADD CONSTRAINT `fk_secondaire_station` FOREIGN KEY (`station_id`) REFERENCES `station`(`id`);--> statement-breakpoint
ALTER TABLE `milieu_secondaire` ADD CONSTRAINT `fk_secondaire_milieu` FOREIGN KEY (`milieu_id`) REFERENCES `liste_milieu`(`id`);--> statement-breakpoint
ALTER TABLE `projet` ADD CONSTRAINT `fk_client_projet` FOREIGN KEY (`client_id`) REFERENCES `client`(`id`);--> statement-breakpoint
ALTER TABLE `account` ADD CONSTRAINT `account_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `session` ADD CONSTRAINT `session_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE;