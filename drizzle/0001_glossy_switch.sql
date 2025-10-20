CREATE TABLE `transactions` (
	`id` varchar(64) NOT NULL,
	`transactionId` varchar(255),
	`packageId` varchar(64) NOT NULL,
	`packageName` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`customerName` varchar(255) NOT NULL,
	`customerEmail` varchar(320) NOT NULL,
	`customerPhone` varchar(20) NOT NULL,
	`customerDocument` varchar(20) NOT NULL,
	`pixQrCode` text,
	`status` enum('pending','paid','expired','cancelled') NOT NULL DEFAULT 'pending',
	`notificationSent` enum('yes','no') NOT NULL DEFAULT 'no',
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`expiresAt` timestamp,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
