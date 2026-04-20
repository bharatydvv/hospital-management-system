const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');

// @desc    Get all approved doctors
// @route   GET /api/doctors
exports.getDoctors = async (req, res) => {
  try {
    const { specialization, city, rating, search, page = 1, limit = 12, sortBy = 'rating' } = req.query;
    let query = { status: 'approved', isApproved: true };

    if (specialization) query.specialization = specialization;
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (rating) query.rating = { $gte: parseFloat(rating) };

    let dbQuery = Doctor.find(query)
      .populate('user', 'name email avatar phone')
      .populate('specialization', 'name icon')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    if (sortBy === 'rating') dbQuery = dbQuery.sort({ rating: -1 });
    else if (sortBy === 'experience') dbQuery = dbQuery.sort({ experience: -1 });
    else if (sortBy === 'fee_low') dbQuery = dbQuery.sort({ consultationFee: 1 });
    else if (sortBy === 'fee_high') dbQuery = dbQuery.sort({ consultationFee: -1 });

    let doctors = await dbQuery;

    if (search) {
      const userIds = await User.find({ name: { $regex: search, $options: 'i' } }).select('_id');
      const idList = userIds.map(u => u._id);
      doctors = doctors.filter(d => idList.some(id => id.equals(d.user._id)));
    }

    const total = await Doctor.countDocuments(query);
    res.json({ success: true, count: doctors.length, total, pages: Math.ceil(total / limit), doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email avatar phone')
      .populate('specialization', 'name icon description');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const reviews = await Review.find({ doctor: doctor._id })
      .populate('patient', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ success: true, doctor, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
exports.updateDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('specialization', 'name icon');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    res.json({ success: true, message: 'Profile updated', doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update time slots
// @route   PUT /api/doctors/slots
exports.updateTimeSlots = async (req, res) => {
  try {
    const { timeSlots } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { timeSlots },
      { new: true }
    );
    res.json({ success: true, message: 'Time slots updated', timeSlots: doctor.timeSlots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor dashboard stats
// @route   GET /api/doctors/dashboard
exports.getDoctorDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayAppts, totalAppts, pendingAppts, completedAppts, monthlyStats] = await Promise.all([
      Appointment.find({ doctor: doctor._id, appointmentDate: { $gte: today, $lt: tomorrow }, status: { $ne: 'cancelled' } })
        .populate('patient', 'name avatar email phone')
        .sort({ 'timeSlot.startTime': 1 }),
      Appointment.countDocuments({ doctor: doctor._id }),
      Appointment.countDocuments({ doctor: doctor._id, status: 'pending' }),
      Appointment.countDocuments({ doctor: doctor._id, status: 'completed' }),
      Appointment.aggregate([
        { $match: { doctor: doctor._id, status: 'completed', appointmentDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$appointmentDate' } }, count: { $sum: 1 }, earnings: { $sum: '$consultationFee' } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      success: true,
      stats: {
        todayAppointments: todayAppts.length,
        totalAppointments: totalAppts,
        pendingAppointments: pendingAppts,
        completedAppointments: completedAppts,
        totalEarnings: doctor.totalEarnings,
        rating: doctor.rating,
        totalReviews: doctor.totalReviews
      },
      todayAppts,
      monthlyStats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor appointments
// @route   GET /api/doctors/appointments
exports.getDoctorAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { status, date, page = 1, limit = 20 } = req.query;
    let query = { doctor: doctor._id };
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      const nextDay = new Date(d);
      nextDay.setDate(d.getDate() + 1);
      query.appointmentDate = { $gte: d, $lt: nextDay };
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name avatar email phone')
      .sort({ appointmentDate: -1, 'timeSlot.startTime': 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);
    res.json({ success: true, appointments, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get available slots for a doctor on a date
// @route   GET /api/doctors/:id/slots
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'Date is required' });

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const queryDate = new Date(date);
    const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][queryDate.getDay()];
    const daySlot = doctor.timeSlots.find(s => s.day === dayName && s.isAvailable);

    if (!daySlot) return res.json({ success: true, slots: [], message: 'Doctor not available on this day' });

    // Generate time slots
    const slots = [];
    const [startH, startM] = daySlot.startTime.split(':').map(Number);
    const [endH, endM] = daySlot.endTime.split(':').map(Number);
    let current = startH * 60 + startM;
    const end = endH * 60 + endM;

    while (current + daySlot.slotDuration <= end) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      const nextH = Math.floor((current + daySlot.slotDuration) / 60);
      const nextM = (current + daySlot.slotDuration) % 60;
      slots.push({
        startTime: `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`,
        endTime: `${String(nextH).padStart(2,'0')}:${String(nextM).padStart(2,'0')}`,
      });
      current += daySlot.slotDuration;
    }

    // Get booked slots
    const nextDay = new Date(queryDate);
    nextDay.setDate(queryDate.getDate() + 1);
    const bookedAppts = await Appointment.find({
      doctor: doctor._id,
      appointmentDate: { $gte: queryDate, $lt: nextDay },
      status: { $in: ['pending', 'confirmed'] }
    }).select('timeSlot');

    const bookedTimes = bookedAppts.map(a => a.timeSlot.startTime);
    const availableSlots = slots.map(s => ({ ...s, isBooked: bookedTimes.includes(s.startTime) }));

    res.json({ success: true, slots: availableSlots, daySlot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
