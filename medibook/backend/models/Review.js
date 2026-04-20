const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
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
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: [500, 'Review cannot exceed 500 characters']
  },
  tags: [{
    type: String,
    enum: ['Punctual', 'Professional', 'Caring', 'Knowledgeable', 'Good Listener', 'Clear Explanation']
  }],
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Prevent duplicate reviews per appointment
reviewSchema.index({ patient: 1, appointment: 1 }, { unique: true });

// Update doctor rating after review
reviewSchema.post('save', async function() {
  const Doctor = require('./Doctor');
  const stats = await this.constructor.aggregate([
    { $match: { doctor: this.doctor } },
    { $group: { _id: '$doctor', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  if (stats.length > 0) {
    await Doctor.findByIdAndUpdate(this.doctor, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].count
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
