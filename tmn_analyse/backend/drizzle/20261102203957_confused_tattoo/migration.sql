CREATE TABLE `voyage` (
	`id` int AUTO_INCREMENT PRIMARY KEY,
	`depart` varchar(255) NOT NULL,
	`arrivee` varchar(255) NOT NULL,
	`date` date NOT NULL,
	`prix` decimal(10,2) NOT NULL,
	`placeTotales` int NOT NULL,
	`placeDisponible` int NOT NULL,
	`conducteurID` varchar(36) NOT NULL,
	CONSTRAINT `voyage_conducteurID_user_id_fkey` FOREIGN KEY (`conducteurID`) REFERENCES `user`(`id`)
);
