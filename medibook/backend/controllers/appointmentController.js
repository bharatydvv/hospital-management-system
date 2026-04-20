const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { sendAppointmentConfirmation, sendAppointmentStatusUpdate } = require('../utils/email');

// @desc    Book appointment
// @route   POST /api/appointments
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, timeSlot, symptoms, type, paymentMethod, bookedBy } = req.body;

    const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
    if (!doctor || !doctor.isApproved) {
      return res.status(404).json({ success: false, message: 'Doctor not found or not approved' });
    }

    // Check slot availability
    const dateObj = new Date(appointmentDate);
    const nextDay = new Date(dateObj);
    nextDay.setDate(dateObj.getDate() + 1);

    const existingAppt = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: { $gte: dateObj, $lt: nextDay },
      'timeSlot.startTime': timeSlot.startTime,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingAppt) {
      return res.status(400).json({ success: false, message: 'This time slot is already booked' });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate: dateObj,
      timeSlot,
      symptoms,
      type: type || 'in-person',
      consultationFee: doctor.consultationFee,
      paymentMethod,
      bookedBy: bookedBy || 'patient',
      isWalkIn: bookedBy === 'receptionist'
    });

    await Patient.findOneAndUpdate({ user: req.user._id }, { $inc: { totalAppointments: 1 } });

    // Send confirmation email
    try {
      const patientUser = req.user;
      const apptDate = new Date(appointmentDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      await sendAppointmentConfirmation({
        to: patientUser.email,
        patientName: patientUser.name,
        doctorName: doctor.user.name,
        date: apptDate,
        time: `${timeSlot.startTime} - ${timeSlot.endTime}`,
        appointmentId: appointment._id.toString().slice(-8).toUpperCase()
      });
    } catch (emailErr) {
      console.log('Email error:', emailErr.message);
    }

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'consultationFee')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
      .populate('patient', 'name email avatar');

    res.status(201).json({ success: true, message: 'Appointment booked successfully', appointment: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get patient appointments
// @route   GET /api/appointments/patient
exports.getPatientAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let query = { patient: req.user._id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar email' } })
      .populate({ path: 'doctor', populate: { path: 'specialization', select: 'name icon' } })
      .sort({ appointmentDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);
    res.json({ success: true, appointments, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update appointment status (doctor)
// @route   PUT /api/appointments/:id/status
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status, doctorNotes, prescription, followUpDate } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // Verify authorization
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (doctor && !appointment.doctor._id.equals(doctor._id) && req.user.role !== 'admin' && req.user.role !== 'receptionist') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    appointment.status = status;
    if (doctorNotes) appointment.doctorNotes = doctorNotes;
    if (prescription) appointment.prescription = prescription;
    if (followUpDate) appointment.followUpDate = followUpDate;

    if (status === 'completed') {
      await Doctor.findByIdAndUpdate(appointment.doctor._id, { $inc: { totalEarnings: appointment.consultationFee } });
      appointment.paymentStatus = 'paid';
    }

    await appointment.save();

    // Notify patient
    try {
      const apptDate = new Date(appointment.appointmentDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      await sendAppointmentStatusUpdate({
        to: appointment.patient.email,
        patientName: appointment.patient.name,
        status,
        doctorName: appointment.doctor.user.name,
        date: apptDate,
        time: appointment.timeSlot.startTime
      });
    } catch (e) {}

    res.json({ success: true, message: `Appointment ${status}`, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
exports.cancelAppointment = async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    if (!['pending', 'confirmed'].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: 'Appointment cannot be cancelled' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = reason;
    appointment.cancelledBy = req.user.role;
    await appointment.save();

    res.json({ success: true, message: 'Appointment cancelled', appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update arrival status (receptionist)
// @route   PUT /api/appointments/:id/arrival
exports.updateArrivalStatus = async (req, res) => {
  try {
    const { arrivalStatus } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, { arrivalStatus }, { new: true })
      .populate('patient', 'name avatar phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, message: 'Arrival status updated', appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all appointments (admin/receptionist)
// @route   GET /api/appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const { status, date, doctor, patient, page = 1, limit = 20 } = req.query;
    let query = {};
    if (status) query.status = status;
    if (doctor) query.doctor = doctor;
    if (patient) query.patient = patient;
    if (date) {
      const d = new Date(date);
      const nd = new Date(d); nd.setDate(d.getDate() + 1);
      query.appointmentDate = { $gte: d, $lt: nd };
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name avatar email phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
      .populate({ path: 'doctor', populate: { path: 'specialization', select: 'name' } })
      .sort({ appointmentDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);
    res.json({ success: true, appointments, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get today's appointments for receptionist
// @route   GET /api/appointments/today
exports.getTodayAppointments = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    const appointments = await Appointment.find({
      appointmentDate: { $gte: today, $lt: tomorrow },
      status: { $ne: 'cancelled' }
    })
      .populate('patient', 'name avatar phone email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
      .populate({ path: 'doctor', populate: { path: 'specialization', select: 'name' } })
      .sort({ 'timeSlot.startTime': 1 });

    res.json({ success: true, appointments, count: appointments.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
