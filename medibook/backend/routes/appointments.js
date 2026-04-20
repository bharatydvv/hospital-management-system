const express = require('express');
const router = express.Router();
const {
  bookAppointment, getPatientAppointments, updateAppointmentStatus,
  cancelAppointment, updateArrivalStatus, getAllAppointments, getTodayAppointments
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, bookAppointment);
router.get('/patient', protect, getPatientAppointments);
router.get('/today', protect, authorize('admin', 'receptionist'), getTodayAppointments);
router.get('/', protect, authorize('admin', 'receptionist'), getAllAppointments);
router.put('/:id/status', protect, authorize('doctor', 'admin', 'receptionist'), updateAppointmentStatus);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/arrival', protect, authorize('receptionist', 'admin'), updateArrivalStatus);

module.exports = router;
