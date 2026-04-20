const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Specialization = require('../models/Specialization');

// @desc    Admin analytics dashboard
// @route   GET /api/admin/dashboard
exports.getAdminDashboard = async (req, res) => {
  try {
    const [totalDoctors, approvedDoctors, pendingDoctors, totalPatients, totalAppointments,
      completedAppts, pendingAppts, cancelledAppts, totalRevenue] = await Promise.all([
      Doctor.countDocuments(),
      Doctor.countDocuments({ status: 'approved' }),
      Doctor.countDocuments({ status: 'pending' }),
      Patient.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$consultationFee' } } }])
    ]);

    // Monthly appointments for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyData = await Appointment.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 }, revenue: { $sum: '$consultationFee' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Specialization-wise appointments
    const specializationData = await Appointment.aggregate([
      { $lookup: { from: 'doctors', localField: 'doctor', foreignField: '_id', as: 'doctorInfo' } },
      { $unwind: '$doctorInfo' },
      { $lookup: { from: 'specializations', localField: 'doctorInfo.specialization', foreignField: '_id', as: 'spec' } },
      { $unwind: '$spec' },
      { $group: { _id: '$spec.name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]);

    // Recent activities
    const recentAppointments = await Appointment.find()
      .populate('patient', 'name avatar')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 }).limit(10);

    const recentDoctors = await Doctor.find({ status: 'pending' })
      .populate('user', 'name email avatar')
      .populate('specialization', 'name')
      .sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      stats: {
        totalDoctors, approvedDoctors, pendingDoctors, totalPatients,
        totalAppointments, completedAppts, pendingAppts, cancelledAppts,
        totalRevenue: totalRevenue[0]?.total || 0
      },
      monthlyData, specializationData, recentAppointments, recentDoctors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/reject doctor
// @route   PUT /api/admin/doctors/:id/approve
exports.approveDoctorStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, {
      status,
      isApproved: status === 'approved',
      approvedAt: status === 'approved' ? new Date() : undefined,
      rejectionReason
    }, { new: true }).populate('user', 'name email');

    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: `Doctor ${status}`, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all doctors (admin)
// @route   GET /api/admin/doctors
exports.getAllDoctors = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = {};
    if (status) query.status = status;

    const doctors = await Doctor.find(query)
      .populate('user', 'name email phone avatar createdAt')
      .populate('specialization', 'name icon')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Doctor.countDocuments(query);
    res.json({ success: true, doctors, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all patients (admin)
// @route   GET /api/admin/patients
exports.getAllPatients = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    let userQuery = { role: 'patient' };
    if (search) userQuery.name = { $regex: search, $options: 'i' };

    const users = await User.find(userQuery).select('-password').sort({ createdAt: -1 });
    const userIds = users.map(u => u._id);
    const patients = await Patient.find({ user: { $in: userIds } }).populate('user', 'name email phone avatar createdAt isActive');

    res.json({ success: true, patients, total: patients.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle user status
// @route   PUT /api/admin/users/:id/toggle
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Manage specializations
// @route   GET /api/admin/specializations
exports.getSpecializations = async (req, res) => {
  try {
    const specializations = await Specialization.find().sort({ name: 1 });
    res.json({ success: true, specializations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createSpecialization = async (req, res) => {
  try {
    const spec = await Specialization.create(req.body);
    res.status(201).json({ success: true, specialization: spec });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateSpecialization = async (req, res) => {
  try {
    const spec = await Specialization.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, specialization: spec });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteSpecialization = async (req, res) => {
  try {
    await Specialization.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Specialization deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
