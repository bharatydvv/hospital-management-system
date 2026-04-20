const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  timeSlot: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true }
  },
  type: {
    type: String,
    enum: ['in-person', 'online', 'walk-in'],
    default: 'in-person'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  symptoms: {
    type: String,
    maxlength: [500, 'Symptoms description cannot exceed 500 characters']
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  doctorNotes: String,
  prescription: String,
  consultationFee: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'online', 'insurance']
  },
  cancelledBy: {
    type: String,
    enum: ['patient', 'doctor', 'admin', 'receptionist']
  },
  cancellationReason: String,
  arrivalStatus: {
    type: String,
    enum: ['not-arrived', 'arrived', 'in-consultation', 'done'],
    default: 'not-arrived'
  },
  isWalkIn: {
    type: Boolean,
    default: false
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  followUpDate: Date,
  bookedBy: {
    type: String,
    enum: ['patient', 'receptionist', 'admin'],
    default: 'patient'
  }
}, {
  timestamps: true
});

// Index for efficient queries
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
