const User         = require('../models/User');
const Doctor       = require('../models/Doctor');
const Patient      = require('../models/Patient');
const { generateToken } = require('../middleware/auth');
const { sendWelcomeEmail } = require('../utils/email');

// ──────────────────────────────────────────────
// POST /api/auth/register   (patient)
// ──────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({
      name, email: email.toLowerCase(),
      password, role: role || 'patient', phone,
    });

    if (user.role === 'patient') {
      await Patient.create({ user: user._id });
    }

    try { await sendWelcomeEmail({ to: email, name, role: user.role }); } catch (_) {}

    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        role: user.role, phone: user.phone, avatar: user.avatar,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ──────────────────────────────────────────────
// POST /api/auth/register-doctor
// ──────────────────────────────────────────────
exports.registerDoctor = async (req, res) => {
  try {
    const {
      name, email, password, phone,
      specialization, experience, consultationFee,
      about, location, qualifications, registrationNumber,
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({
      name, email: email.toLowerCase(), password, role: 'doctor', phone,
    });

    const doctor = await Doctor.create({
      user: user._id, specialization, experience, consultationFee,
      about, location, qualifications: qualifications || [],
      registrationNumber, status: 'pending',
    });

    try { await sendWelcomeEmail({ to: email, name, role: 'doctor' }); } catch (_) {}

    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      message: 'Doctor registration submitted. Awaiting admin approval.',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      doctor: { id: doctor._id, status: doctor.status },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ──────────────────────────────────────────────
// POST /api/auth/login   ← FIXED
// ──────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Please provide email and password' });

    // Must select +password because it's excluded by default
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    if (!user.isActive)
      return res.status(401).json({ success: false, message: 'Account deactivated. Contact support.' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    // Fetch role-specific profile (only for doctor / patient)
    let profileData = null;
    if (user.role === 'doctor') {
      profileData = await Doctor.findOne({ user: user._id })
        .populate('specialization', 'name icon');
    } else if (user.role === 'patient') {
      profileData = await Patient.findOne({ user: user._id });
    }
    // admin and receptionist have no extra profile document — that's fine

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id:     user._id,
        name:   user.name,
        email:  user.email,
        role:   user.role,
        phone:  user.phone,
        avatar: user.avatar,
      },
      profile: profileData,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ──────────────────────────────────────────────
// GET /api/auth/me
// ──────────────────────────────────────────────
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res.status(404).json({ success: false, message: 'User not found' });

    let profile = null;
    if (user.role === 'doctor') {
      profile = await Doctor.findOne({ user: user._id })
        .populate('specialization', 'name icon');
    } else if (user.role === 'patient') {
      profile = await Patient.findOne({ user: user._id });
    }

    return res.json({ success: true, user, profile });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ──────────────────────────────────────────────
// PUT /api/auth/update-profile
// ──────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    );
    return res.json({ success: true, message: 'Profile updated', user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ──────────────────────────────────────────────
// PUT /api/auth/change-password
// ──────────────────────────────────────────────
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch)
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    user.password = newPassword;
    await user.save();

    return res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
