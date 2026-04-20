// routes/admin.js
const express = require('express');
const router = express.Router();
const {
  getAdminDashboard, approveDoctorStatus, getAllDoctors, getAllPatients,
  toggleUserStatus, getSpecializations, createSpecialization, updateSpecialization, deleteSpecialization
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/doctors', getAllDoctors);
router.put('/doctors/:id/approve', approveDoctorStatus);
router.get('/patients', getAllPatients);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/specializations', getSpecializations);
router.post('/specializations', createSpecialization);
router.put('/specializations/:id', updateSpecialization);
router.delete('/specializations/:id', deleteSpecialization);

module.exports = router;
