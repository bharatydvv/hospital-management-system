const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Specialization = require('../models/Specialization');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');

const connectDB = require('../config/db');

const specializations = [
  { name: 'Cardiology', description: 'Heart and cardiovascular system specialists', icon: '❤️' },
  { name: 'Neurology', description: 'Brain and nervous system specialists', icon: '🧠' },
  { name: 'Orthopedics', description: 'Bone and joint specialists', icon: '🦴' },
  { name: 'Pediatrics', description: 'Child healthcare specialists', icon: '👶' },
  { name: 'Dermatology', description: 'Skin, hair and nail specialists', icon: '🩺' },
  { name: 'Ophthalmology', description: 'Eye care specialists', icon: '👁️' },
  { name: 'ENT', description: 'Ear, Nose and Throat specialists', icon: '👂' },
  { name: 'Gynecology', description: 'Women health specialists', icon: '💊' },
  { name: 'General Medicine', description: 'General practice and internal medicine', icon: '🏥' },
  { name: 'Psychiatry', description: 'Mental health specialists', icon: '🧘' }
];

const seedDB = async () => {
  await connectDB();
  
  console.log('🗑️  Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Doctor.deleteMany({}),
    Patient.deleteMany({}),
    Specialization.deleteMany({}),
    Appointment.deleteMany({}),
    Review.deleteMany({})
  ]);

  console.log('🌱 Seeding specializations...');
  const specs = await Specialization.insertMany(specializations);

  console.log('👤 Creating users...');
  
  // Admin
  const adminUser = await User.create({
    name: 'Admin MediBook', email: 'admin@medibook.com', password: 'Admin@123',
    role: 'admin', phone: '9999999999', isActive: true, isVerified: true
  });

  // Receptionist
  const receptionistUser = await User.create({
    name: 'Sarah Reception', email: 'receptionist@medibook.com', password: 'Recept@123',
    role: 'receptionist', phone: '9888888888', isActive: true, isVerified: true
  });

  // Doctors
  const doctorData = [
    { name: 'Dr. Rajesh Kumar', email: 'dr.rajesh@medibook.com', specialization: specs[0]._id, experience: 15, fee: 800, city: 'Mumbai', about: 'Senior cardiologist with 15+ years experience in interventional cardiology.', rating: 4.8 },
    { name: 'Dr. Priya Sharma', email: 'dr.priya@medibook.com', specialization: specs[1]._id, experience: 12, fee: 1000, city: 'Delhi', about: 'Neurologist specializing in epilepsy and movement disorders.', rating: 4.7 },
    { name: 'Dr. Amit Patel', email: 'dr.amit@medibook.com', specialization: specs[2]._id, experience: 10, fee: 700, city: 'Ahmedabad', about: 'Orthopedic surgeon specializing in joint replacement.', rating: 4.6 },
    { name: 'Dr. Sunita Rao', email: 'dr.sunita@medibook.com', specialization: specs[3]._id, experience: 8, fee: 600, city: 'Bangalore', about: 'Pediatrician dedicated to child healthcare and development.', rating: 4.9 },
    { name: 'Dr. Vikram Singh', email: 'dr.vikram@medibook.com', specialization: specs[4]._id, experience: 7, fee: 500, city: 'Chennai', about: 'Dermatologist specializing in cosmetic and clinical dermatology.', rating: 4.5 },
    { name: 'Dr. Meena Nair', email: 'dr.meena@medibook.com', specialization: specs[8]._id, experience: 20, fee: 400, city: 'Pune', about: 'Experienced general physician with holistic approach to medicine.', rating: 4.4 }
  ];

  const defaultTimeSlots = [
    { day: 'Monday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
    { day: 'Tuesday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
    { day: 'Wednesday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
    { day: 'Thursday', startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
    { day: 'Friday', startTime: '09:00', endTime: '15:00', slotDuration: 30, isAvailable: true },
    { day: 'Saturday', startTime: '10:00', endTime: '13:00', slotDuration: 30, isAvailable: true },
  ];

  const createdDoctors = [];
  for (const d of doctorData) {
    const user = await User.create({
      name: d.name, email: d.email, password: 'Doctor@123',
      role: 'doctor', phone: `98${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
      isActive: true, isVerified: true
    });
    const doctor = await Doctor.create({
      user: user._id, specialization: d.specialization, experience: d.experience,
      consultationFee: d.fee, about: d.about, rating: d.rating, totalReviews: Math.floor(Math.random() * 50) + 10,
      location: { clinic: `${d.name}'s Clinic`, city: d.city, address: `123 Medical Street, ${d.city}` },
      timeSlots: defaultTimeSlots, status: 'approved', isApproved: true, approvedAt: new Date(),
      qualifications: [{ degree: 'MBBS', institution: 'AIIMS', year: 2005 }, { degree: 'MD', institution: 'AIIMS', year: 2008 }],
      totalEarnings: Math.floor(Math.random() * 500000) + 100000
    });
    createdDoctors.push({ user, doctor });
  }

  // Patient
  const patientUser = await User.create({
    name: 'John Patient', email: 'patient@medibook.com', password: 'Patient@123',
    role: 'patient', phone: '9777777777', isActive: true, isVerified: true
  });
  await Patient.create({
    user: patientUser._id, gender: 'male', bloodGroup: 'O+',
    dateOfBirth: new Date('1990-05-15'),
    address: { street: '45 Park Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    totalAppointments: 5
  });

  // Create sample appointments
  const today = new Date();
  for (let i = 0; i < 3; i++) {
    const apptDate = new Date(today);
    apptDate.setDate(today.getDate() + i + 1);
    await Appointment.create({
      patient: patientUser._id, doctor: createdDoctors[i].doctor._id,
      appointmentDate: apptDate, timeSlot: { startTime: '10:00', endTime: '10:30' },
      type: 'in-person', status: i === 0 ? 'confirmed' : 'pending',
      consultationFee: createdDoctors[i].doctor.consultationFee, symptoms: 'General checkup',
      paymentStatus: 'pending', bookedBy: 'patient'
    });
  }

  // Past completed appointment for review
  const pastDate = new Date(today);
  pastDate.setDate(today.getDate() - 7);
  const pastAppt = await Appointment.create({
    patient: patientUser._id, doctor: createdDoctors[0].doctor._id,
    appointmentDate: pastDate, timeSlot: { startTime: '11:00', endTime: '11:30' },
    type: 'in-person', status: 'completed', consultationFee: createdDoctors[0].doctor.consultationFee,
    paymentStatus: 'paid', bookedBy: 'patient', symptoms: 'Chest pain'
  });

  await Review.create({
    patient: patientUser._id, doctor: createdDoctors[0].doctor._id,
    appointment: pastAppt._id, rating: 5, review: 'Excellent doctor! Very thorough and professional.',
    tags: ['Professional', 'Knowledgeable', 'Caring']
  });

  console.log('\n✅ Database seeded successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔐 Demo Login Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👑 Admin:        admin@medibook.com       / Admin@123');
  console.log('🩺 Doctor:       dr.rajesh@medibook.com  / Doctor@123');
  console.log('👤 Patient:      patient@medibook.com     / Patient@123');
  console.log('📋 Receptionist: receptionist@medibook.com / Recept@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  process.exit(0);
};

seedDB().catch(err => { console.error(err); process.exit(1); });
