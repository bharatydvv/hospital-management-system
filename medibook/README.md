# 🏥 MediBook – Doctor Appointment Booking Platform

A **production-level, full-stack** Doctor Appointment Booking System built as a college project and startup prototype. Features four complete portals: Patient, Doctor, Admin, and Receptionist.

---

## 📸 Screenshots

| Portal | Features |
|--------|----------|
| 🏠 Landing Page | Hero section, specializations, doctor search, stats |
| 👤 Patient Portal | Dashboard, appointment history, booking, reviews |
| 🩺 Doctor Portal | Dashboard with charts, schedule management, appointment handling |
| 👑 Admin Panel | Full analytics with Chart.js, doctor approvals, management |
| 📋 Receptionist | Walk-in management, arrival tracking, daily schedule |

---

## ✨ Features

### Patient Portal
- ✅ Registration & secure login
- ✅ Search & filter doctors (specialization, city, rating, fee)
- ✅ View doctor profiles (experience, qualifications, reviews)
- ✅ Real-time slot availability
- ✅ Book appointments with time slot selection
- ✅ Email confirmation on booking
- ✅ View & cancel appointments
- ✅ Write doctor reviews & ratings
- ✅ Profile management

### Doctor Portal
- ✅ Doctor registration (multi-step form)
- ✅ Dashboard with Chart.js analytics
- ✅ Manage weekly time slots
- ✅ Accept / reject appointment requests
- ✅ Add consultation notes & prescriptions
- ✅ Mark appointments complete
- ✅ View earnings overview

### Admin Panel
- ✅ Analytics dashboard (Line, Bar, Doughnut, Pie charts)
- ✅ Approve / reject / suspend doctors
- ✅ Manage all patients & appointments
- ✅ Manage specializations
- ✅ Revenue tracking

### Receptionist Panel
- ✅ View today's full schedule
- ✅ Book walk-in appointments
- ✅ Confirm appointments
- ✅ Track patient arrival status (Not Arrived → Arrived → In Consultation → Done)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Bootstrap 5, Chart.js, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Email | Nodemailer (Mailtrap for dev) |
| Styling | Custom CSS + Google Fonts (Nunito + Playfair Display) |

---

## 📁 Project Structure

```
medibook/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── doctorController.js    # Doctor CRUD, slots, dashboard
│   │   ├── appointmentController.js # Booking, status, arrival
│   │   ├── adminController.js     # Admin analytics, approvals
│   │   └── reviewController.js    # Reviews & ratings
│   ├── middleware/
│   │   └── auth.js                # JWT protect, authorize, generateToken
│   ├── models/
│   │   ├── User.js                # Base user schema
│   │   ├── Doctor.js              # Doctor profile + time slots
│   │   ├── Patient.js             # Patient profile
│   │   ├── Appointment.js         # Appointment schema
│   │   ├── Review.js              # Rating & review
│   │   └── Specialization.js      # Medical specializations
│   ├── routes/
│   │   ├── auth.js
│   │   ├── doctors.js
│   │   ├── appointments.js
│   │   ├── admin.js
│   │   └── reviews.js
│   ├── utils/
│   │   ├── email.js               # Nodemailer email templates
│   │   └── seeder.js              # Demo data seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express app entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   └── layout/
        │       ├── Navbar.js
        │       ├── Footer.js
        │       └── Sidebar.js
        ├── context/
        │   └── AuthContext.js     # Global auth state
        ├── pages/
        │   ├── HomePage.js
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DoctorRegisterPage.js
        │   ├── DoctorsListPage.js
        │   ├── DoctorProfilePage.js
        │   ├── BookAppointmentPage.js
        │   ├── patient/
        │   │   ├── PatientDashboard.js
        │   │   ├── PatientAppointments.js
        │   │   └── PatientProfile.js
        │   ├── doctor/
        │   │   ├── DoctorDashboard.js
        │   │   ├── DoctorAppointments.js
        │   │   ├── DoctorSchedule.js
        │   │   └── DoctorProfile.js
        │   ├── admin/
        │   │   ├── AdminDashboard.js
        │   │   ├── AdminDoctors.js
        │   │   ├── AdminPatients.js
        │   │   ├── AdminAppointments.js
        │   │   └── AdminSpecializations.js
        │   └── receptionist/
        │       └── ReceptionistDashboard.js
        ├── utils/
        │   └── api.js             # Axios instance + all API calls
        ├── App.js
        ├── App.css
        └── index.js
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ ([download](https://nodejs.org))
- MongoDB Community Server ([download](https://www.mongodb.com/try/download/community)) OR use MongoDB Atlas (free cloud)
- npm or yarn

---

### Step 1 – Clone & Setup

```bash
# If using git
git clone <your-repo-url>
cd medibook

# Or just navigate to the medibook folder
```

---

### Step 2 – Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/medibook
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=30d

# Mailtrap (free email testing) – sign up at mailtrap.io
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_mailtrap_username
EMAIL_PASS=your_mailtrap_password
EMAIL_FROM=noreply@medibook.com

NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

---

### Step 3 – Seed Demo Data

```bash
# Make sure MongoDB is running, then:
npm run seed
```

This creates demo accounts, doctors, specializations, and sample appointments.

---

### Step 4 – Start Backend

```bash
npm run dev
# Server runs on http://localhost:5000
# Health check: http://localhost:5000/api/health
```

---

### Step 5 – Frontend Setup

Open a new terminal:
```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

---

## 🔐 Demo Login Accounts

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | admin@medibook.com | Admin@123 |
| 🩺 Doctor | dr.rajesh@medibook.com | Doctor@123 |
| 👤 Patient | patient@medibook.com | Patient@123 |
| 📋 Receptionist | receptionist@medibook.com | Recept@123 |

> You can also click the demo account buttons on the Login page to auto-fill credentials.

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Patient registration |
| POST | `/api/auth/register-doctor` | Doctor registration |
| POST | `/api/auth/login` | Login (all roles) |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/update-profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List approved doctors (with filters) |
| GET | `/api/doctors/:id` | Doctor profile + reviews |
| GET | `/api/doctors/:id/slots` | Available slots for a date |
| GET | `/api/doctors/dashboard` | Doctor's own dashboard stats |
| PUT | `/api/doctors/profile` | Update doctor profile |
| PUT | `/api/doctors/slots` | Update time slots |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Book appointment |
| GET | `/api/appointments/patient` | Patient's appointments |
| GET | `/api/appointments/today` | Today's appointments (receptionist) |
| GET | `/api/appointments` | All appointments (admin) |
| PUT | `/api/appointments/:id/status` | Update status (doctor/admin) |
| PUT | `/api/appointments/:id/cancel` | Cancel appointment |
| PUT | `/api/appointments/:id/arrival` | Update arrival status |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Analytics dashboard data |
| GET | `/api/admin/doctors` | All doctors with filters |
| PUT | `/api/admin/doctors/:id/approve` | Approve/reject doctor |
| GET | `/api/admin/patients` | All patients |
| PUT | `/api/admin/users/:id/toggle` | Activate/deactivate user |
| CRUD | `/api/admin/specializations` | Manage specializations |

---

## 🗄️ MongoDB Schemas

- **User** – base account (all roles), bcrypt password hashing
- **Doctor** – profile, specialization ref, time slots, rating, earnings
- **Patient** – medical history, blood group, emergency contact
- **Appointment** – patient + doctor refs, date, time slot, status, arrival
- **Review** – rating, tags, review text; auto-updates doctor rating
- **Specialization** – name, icon, description

---

## 📊 Chart.js Analytics (Admin Dashboard)

- 📈 **Line Chart** – Monthly appointment trends
- 📊 **Bar Chart** – Monthly revenue
- 🍩 **Doughnut Chart** – Appointment status breakdown
- 🥧 **Pie/Doughnut Chart** – Appointments by specialization

Doctor Dashboard:
- 📈 **Line Chart** – Last 14 days appointment activity
- 📊 **Bar Chart** – Daily earnings

---

## 🔮 Future Improvements

- [ ] Video consultation (WebRTC / Jitsi integration)
- [ ] Payment gateway (Razorpay / Stripe)
- [ ] Push notifications (Firebase FCM)
- [ ] Patient medical records & lab reports upload
- [ ] Doctor availability calendar view
- [ ] SMS alerts via Twilio
- [ ] Multi-language support (i18n)
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Mobile app (React Native)
- [ ] AI symptom checker chatbot
- [ ] Insurance verification module

---

## 🛡️ Security Features

- JWT authentication with expiry
- bcrypt password hashing (12 rounds)
- Role-based access control (RBAC)
- Protected API routes via middleware
- Input validation on all endpoints
- CORS configuration

---

## 👨‍💻 Built With

- **React.js** – Frontend UI
- **Bootstrap 5** – Responsive CSS framework
- **Chart.js + react-chartjs-2** – Data visualizations
- **Node.js + Express.js** – REST API backend
- **MongoDB + Mongoose** – Database & ODM
- **JWT + bcryptjs** – Authentication
- **Nodemailer** – Email notifications
- **React Toastify** – Toast notifications
- **React Router v6** – Client-side routing

---

## 📄 License

MIT License – Free to use for educational and commercial purposes.

---

> **MediBook** – Built as a college project demonstrating full-stack web development with React.js, Node.js, MongoDB, and JWT authentication.
