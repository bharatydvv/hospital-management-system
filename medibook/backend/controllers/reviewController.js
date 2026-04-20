const Review = require('../models/Review');
const Appointment = require('../models/Appointment');

exports.createReview = async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, review, tags } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment || appointment.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed appointments' });
    }
    if (!appointment.patient.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const existingReview = await Review.findOne({ patient: req.user._id, appointment: appointmentId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Already reviewed this appointment' });
    }

    const newReview = await Review.create({ patient: req.user._id, doctor: doctorId, appointment: appointmentId, rating, review, tags });
    const populated = await Review.findById(newReview._id).populate('patient', 'name avatar');
    res.status(201).json({ success: true, review: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ doctor: req.params.doctorId })
      .populate('patient', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
