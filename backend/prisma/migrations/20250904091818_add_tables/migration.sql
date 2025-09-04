-- CreateTable
CREATE TABLE `Cabang` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,
    `alamat` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ReservasiMeja` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tanggalReservasi` DATETIME(3) NOT NULL,
    `jumlahOrang` INTEGER NOT NULL,
    `namaCustomer` VARCHAR(191) NOT NULL,
    `kontakCustomer` VARCHAR(191) NOT NULL,
    `catatan` VARCHAR(191) NULL,
    `status` ENUM('MENUNGGU', 'DIKONFIRMASI', 'DITOLAK') NOT NULL DEFAULT 'MENUNGGU',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cabangId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ReservasiEvent` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tanggalAcara` DATETIME(3) NOT NULL,
    `estimasiTamu` INTEGER NOT NULL,
    `durasiJam` INTEGER NOT NULL,
    `namaPIC` VARCHAR(191) NOT NULL,
    `kontakPIC` VARCHAR(191) NOT NULL,
    `catatan` VARCHAR(191) NULL,
    `status` ENUM('MENUNGGU', 'DIKONFIRMASI', 'DITOLAK') NOT NULL DEFAULT 'MENUNGGU',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cabangId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Fasilitas` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EventFasilitas` (
    `eventId` INTEGER NOT NULL,
    `fasilitasId` INTEGER NOT NULL,

    PRIMARY KEY (`eventId`, `fasilitasId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ReservasiMeja` ADD CONSTRAINT `ReservasiMeja_cabangId_fkey` FOREIGN KEY (`cabangId`) REFERENCES `Cabang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ReservasiEvent` ADD CONSTRAINT `ReservasiEvent_cabangId_fkey` FOREIGN KEY (`cabangId`) REFERENCES `Cabang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventFasilitas` ADD CONSTRAINT `EventFasilitas_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `ReservasiEvent`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventFasilitas` ADD CONSTRAINT `EventFasilitas_fasilitasId_fkey` FOREIGN KEY (`fasilitasId`) REFERENCES `Fasilitas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
