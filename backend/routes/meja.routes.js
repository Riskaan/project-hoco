import express from "express"
import {
  createReservasi,
  getAllReservasiMeja,
  getReservasiMejaById,
  updateStatusReservasiMeja,
  deleteReservasiMeja,
  getAllReservasiEvent,
  getReservasiEventById,
  updateStatusReservasiEvent,
  deleteReservasiEvent,
} from "../controllers/meja.controllers.js"

const router = express.Router();

// Endpoint utama untuk membuat reservasi (meja atau event)
router.post('/reservasi', createReservasi);

// --- Routes untuk Reservasi Meja ---
router.get('/reservasi-meja', getAllReservasiMeja);
router.get('/reservasi-meja/:id', getReservasiMejaById);
router.patch('/reservasi-meja/:id/status', updateStatusReservasiMeja); // PATCH lebih cocok untuk update sebagian
router.delete('/reservasi-meja/:id', deleteReservasiMeja);

// --- Routes untuk Reservasi Event ---
router.get('/reservasi-event', getAllReservasiEvent);
router.get('/reservasi-event/:id', getReservasiEventById);
router.patch('/reservasi-event/:id/status', updateStatusReservasiEvent);
router.delete('/reservasi-event/:id', deleteReservasiEvent);

export default router