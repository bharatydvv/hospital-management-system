const express = require('express');
const router = express.Router();
const { getDoctors, getDoctorById, updateDoctorProfile, updateTimeSlots, getDoctorDashboard, getDoctorAppointments, getAvailableSlots } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getDoctors);
router.get('/dashboard', protect, authorize('doctor'), getDoctorDashboard);
router.get('/appointments', protect, authorize('doctor'), getDoctorAppointments);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);
router.put('/slots', protect, authorize('doctor'), updateTimeSlots);
router.get('/:id', getDoctorById);
router.get('/:id/slots', getAvailableSlots);

module.exports = router;
