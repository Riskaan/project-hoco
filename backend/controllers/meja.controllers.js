import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Nama cabang yang diizinkan untuk event
const CABANG_EVENT_ALLOWED = ['Hoco Lambhuk', 'Hoco Lamtemen'];

/**
 * =================================================================
 * METHOD GABUNGAN UNTUK MEMBUAT RESERVASI (LOGIKA UTAMA)
 * =================================================================
 */

export const createReservasi = async (req, res) => {
  // Gunakan estimasiTamu jika ada, jika tidak pakai jumlahOrang
  const jumlahTamu = req.body.estimasiTamu || req.body.jumlahOrang;

  // Cek apakah jumlah tamu valid
  if (!jumlahTamu || isNaN(parseInt(jumlahTamu))) {
    return res.status(400).json({
      success: false,
      message: 'Jumlah orang atau estimasi tamu harus diisi dengan angka yang valid.',
    });
  }

  // LOGIKA 1: Jika tamu lebih dari 10, maka buat Reservasi Event
  if (jumlahTamu > 10) {
    const {
      cabangId,
      tanggalAcara,
      estimasiTamu,
      durasiJam,
      namaPIC,
      kontakPIC,
      catatan,
      fasilitas, // Diharapkan berupa array of integers (fasilitasId)
    } = req.body;

    // Validasi input dasar
    if (!cabangId || !tanggalAcara || !estimasiTamu || !durasiJam || !namaPIC || !kontakPIC) {
      return res.status(400).json({
        success: false,
        message: 'Field cabangId, tanggalAcara, estimasiTamu, durasiJam, namaPIC, dan kontakPIC wajib diisi.',
      });
    }

    try {
      // Validasi apakah cabang diizinkan untuk event
      const cabang = await prisma.cabang.findUnique({
        where: { id: parseInt(cabangId) },
      });

      if (!cabang) {
        return res.status(404).json({ success: false, message: 'Cabang tidak ditemukan.' });
      }

      if (!CABANG_EVENT_ALLOWED.includes(cabang.nama)) {
        return res.status(400).json({
          success: false,
          message: `Reservasi event hanya bisa dilakukan di ${CABANG_EVENT_ALLOWED.join(' atau ')}.`,
        });
      }

      // Buat data event baru
      const newEvent = await prisma.reservasiEvent.create({
        data: {
          cabangId: parseInt(cabangId),
          tanggalAcara: new Date(tanggalAcara),
          estimasiTamu: parseInt(estimasiTamu),
          durasiJam: parseInt(durasiJam),
          namaPIC,
          kontakPIC,
          catatan,
          // Jika ada fasilitas, buat relasi many-to-many
          fasilitas: {
            create: fasilitas?.map((fasilitasId) => ({
              fasilitas: {
                connect: {
                  id: parseInt(fasilitasId),
                },
              },
            })) || [],
          },
        },
        include: {
          cabang: true,
          fasilitas: {
            include: {
              fasilitas: true,
            },
          },
        },
      });

      res.status(201).json({ success: true, message: 'Reservasi event berhasil dibuat.', data: newEvent });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
    }
  }
  // LOGIKA 2: Jika tamu 10 atau kurang, buat Reservasi Meja biasa
  else {
    const { cabangId, tanggalReservasi, jumlahOrang, namaCustomer, kontakCustomer, catatan } = req.body;

    // Validasi input dasar
    if (!cabangId || !tanggalReservasi || !jumlahOrang || !namaCustomer || !kontakCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Field cabangId, tanggalReservasi, jumlahOrang, namaCustomer, dan kontakCustomer wajib diisi.',
      });
    }

    try {
      const newReservasiMeja = await prisma.reservasiMeja.create({
        data: {
          cabangId: parseInt(cabangId),
          tanggalReservasi: new Date(tanggalReservasi),
          jumlahOrang: parseInt(jumlahOrang),
          namaCustomer,
          kontakCustomer,
          catatan,
        },
        include: {
          cabang: true,
        },
      });

      res.status(201).json({ success: true, message: 'Reservasi meja berhasil dibuat.', data: newReservasiMeja });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
    }
  }
};

/**
 * =================================================================
 * METHODS KHUSUS UNTUK RESERVASI MEJA (<= 10 ORANG)
 * =================================================================
 */

// Mendapatkan semua data reservasi meja
export const getAllReservasiMeja = async (req, res) => {
  try {
    const reservasiMeja = await prisma.reservasiMeja.findMany({
      include: {
        cabang: true, // Sertakan data cabang terkait
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json({ success: true, data: reservasiMeja });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Mendapatkan detail satu reservasi meja berdasarkan ID
export const getReservasiMejaById = async (req, res) => {
  const { id } = req.params;
  try {
    const reservasiMeja = await prisma.reservasiMeja.findUnique({
      where: { id: parseInt(id) },
      include: {
        cabang: true,
      },
    });

    if (!reservasiMeja) {
      return res.status(404).json({ success: false, message: 'Reservasi meja tidak ditemukan.' });
    }
    res.status(200).json({ success: true, data: reservasiMeja });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Mengubah status reservasi meja (oleh Admin)
export const updateStatusReservasiMeja = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Status: 'DIKONFIRMASI' atau 'DITOLAK'

  // Validasi status
  if (!['MENUNGGU', 'DIKONFIRMASI', 'DITOLAK'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Nilai status tidak valid.' });
  }

  try {
    const updatedReservasi = await prisma.reservasiMeja.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        cabang: true,
      },
    });
    res.status(200).json({ success: true, message: 'Status reservasi meja berhasil diperbarui.', data: updatedReservasi });
  } catch (error) {
    // Handle jika record tidak ditemukan saat update
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Reservasi meja tidak ditemukan.' });
    }
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Menghapus reservasi meja
export const deleteReservasiMeja = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.reservasiMeja.delete({
      where: { id: parseInt(id) },
    });
    res.status(200).json({ success: true, message: 'Reservasi meja berhasil dihapus.' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Reservasi meja tidak ditemukan.' });
    }
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

/**
 * =================================================================
 * METHODS KHUSUS UNTUK RESERVASI EVENT (> 10 ORANG)
 * =================================================================
 */

// Mendapatkan semua data reservasi event
export const getAllReservasiEvent = async (req, res) => {
  try {
    const reservasiEvent = await prisma.reservasiEvent.findMany({
      include: {
        cabang: true,
        fasilitas: {
          include: {
            fasilitas: true, // Sertakan detail fasilitas
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json({ success: true, data: reservasiEvent });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Mendapatkan detail satu reservasi event berdasarkan ID
export const getReservasiEventById = async (req, res) => {
  const { id } = req.params;
  try {
    const reservasiEvent = await prisma.reservasiEvent.findUnique({
      where: { id: parseInt(id) },
      include: {
        cabang: true,
        fasilitas: {
          include: {
            fasilitas: true,
          },
        },
      },
    });

    if (!reservasiEvent) {
      return res.status(404).json({ success: false, message: 'Reservasi event tidak ditemukan.' });
    }
    res.status(200).json({ success: true, data: reservasiEvent });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Mengubah status reservasi event (oleh Admin)
export const updateStatusReservasiEvent = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Status: 'DIKONFIRMASI' atau 'DITOLAK'

  if (!['MENUNGGU', 'DIKONFIRMASI', 'DITOLAK'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Nilai status tidak valid.' });
  }

  try {
    const updatedEvent = await prisma.reservasiEvent.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        cabang: true,
      },
    });
    res.status(200).json({ success: true, message: 'Status reservasi event berhasil diperbarui.', data: updatedEvent });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Reservasi event tidak ditemukan.' });
    }
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Menghapus reservasi event
export const deleteReservasiEvent = async (req, res) => {
  const { id } = req.params;
  const eventId = parseInt(id);

  try {
    // Gunakan transaksi untuk memastikan kedua operasi (hapus relasi & hapus event) berhasil
    await prisma.$transaction(async (tx) => {
      // 1. Hapus semua relasi di tabel EventFasilitas yang terkait dengan event ini
      await tx.eventFasilitas.deleteMany({
        where: { eventId: eventId },
      });

      // 2. Hapus event itu sendiri
      await tx.reservasiEvent.delete({
        where: { id: eventId },
      });
    });

    res.status(200).json({ success: true, message: 'Reservasi event berhasil dihapus.' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Reservasi event tidak ditemukan.' });
    }
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.', error: error.message });
  }
};

// Export semua method agar bisa digunakan di file routes
// module.exports = {
//   createReservasi,
//   getAllReservasiMeja,
//   getReservasiMejaById,
//   updateStatusReservasiMeja,
//   deleteReservasiMeja,
//   getAllReservasiEvent,
//   getReservasiEventById,
//   updateStatusReservasiEvent,
//   deleteReservasiEvent,
// };