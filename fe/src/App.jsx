import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SidebarProvider } from './context/SidebarContext'
import { ConsultationProvider } from './context/ConsultationContext'

// Layouts
import AdminLayout from './layouts/AdminLayout'
import DoctorLayout from './layouts/DoctorLayout'
import ReceptionistLayout from './layouts/ReceptionistLayout'
import CustomerLayout from './layouts/CustomerLayout'
import PharmacistLayout from './layouts/PharmacistLayout'
// Pharmacist Pages
import PharmacistDashboard from './pages/pharmacist/Dashboard'
import PharmacistPrescriptionHistory from './pages/pharmacist/PrescriptionHistory'
import MedicineStock from './pages/pharmacist/MedicineStock'
import ImportMedicine from './pages/pharmacist/ImportMedicine'
import StockTransaction from './pages/pharmacist/StockTransaction'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import AdminPets from './pages/admin/Pets'
import AdminAppointments from './pages/admin/Appointments'
import AdminOwners from './pages/admin/Owners'
import AdminMedicalRecords from './pages/admin/MedicalRecords'
import AdminStaff from './pages/admin/Staff'
import AdminServices from './pages/admin/Services'
import AdminProducts from './pages/admin/Products'

// Doctor Pages
import DoctorAppointments from './pages/doctor/Appointments'
import DoctorPets from './pages/doctor/Pets'
import DoctorMedicalRecords from './pages/doctor/MedicalRecords'
import DoctorWaitingRoom from './pages/doctor/WaitingRoom'
import DoctorConsultation from './pages/doctor/Consultation'

// Receptionist Pages
import ReceptionistReception from './pages/receptionist/Reception'
import ReceptionistPets from './pages/receptionist/Pets'
import ReceptionistAppointments from './pages/receptionist/Appointments'
import ReceptionistOwners from './pages/receptionist/Owners'
import ReceptionistServices from './pages/receptionist/Services'
import ReceptionistPaymentHistory from './pages/receptionist/PaymentHistory'

// Customer Pages
import CustomerPets from './pages/customer/Pets'
import CustomerAppointments from './pages/customer/Appointments'
import CustomerServices from './pages/customer/Services'
import CustomerExaminationHistory from './pages/customer/ExaminationHistory'
import CustomerPaymentHistory from './pages/customer/PaymentHistory'

// Login Page
import { useState } from 'react'
const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const result = await login(username, password)
    if (result.success) {
      if (result.role === 'admin') navigate('/admin')
      else if (result.role === 'doctor') navigate('/doctor/appointments')
      else if (result.role === 'receptionist') navigate('/receptionist/reception')
      else if (result.role === 'pharmacist') navigate('/pharmacist')
      else if (result.role === 'customer') navigate('/customer/pets')
    } else {
      setError(result.message || 'Sai tai khoan hoac mat khau!')
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
        <div className="hidden lg:flex flex-col justify-between px-16 py-14 bg-[linear-gradient(140deg,#0f172a,#111827_60%,#0f172a)] text-white">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                <span className="text-2xl">🐾</span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-white/60">VetCare</p>
                <h1 className="text-2xl font-semibold">Phòng khám Thú y</h1>
              </div>
            </div>
            <p className="mt-6 text-white/70 leading-relaxed max-w-md">
              Nền tảng quản lý vận hành phòng khám, tối ưu lịch hẹn, khám bệnh và cấp thuốc.
            </p>
          </div>
          <div className="text-xs text-white/50">Bảo mật nội bộ • phiên bản demo</div>
        </div>

        <div className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Đăng nhập</p>
              <h2 className="text-3xl font-semibold text-slate-900 mt-2">Chào mừng trở lại</h2>
              <p className="text-slate-500 mt-2">Vui lòng đăng nhập để truy cập hệ thống.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm text-slate-600 mb-2">Tên đăng nhập</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  placeholder="Nhập tên đăng nhập"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-2">Mật khẩu</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  placeholder="Nhập mật khẩu"
                />
              </div>
              {error && (
                <div className="bg-rose-50 text-rose-700 px-4 py-3 rounded-xl border border-rose-100 text-sm flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-semibold py-3.5 rounded-xl transition-all shadow-sm"
              >
                Đăng nhập
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-200/70">
              <p className="text-center text-xs font-semibold text-slate-400 mb-4 tracking-wider uppercase">
                Demo tài khoản
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 hover:bg-slate-100 rounded-lg p-2.5 text-center transition-colors border border-slate-100">
                  <p className="font-semibold text-slate-700">Admin</p>
                  <p className="text-slate-500 mt-0.5">admin / 1</p>
                </div>
                <div className="bg-slate-50 hover:bg-slate-100 rounded-lg p-2.5 text-center transition-colors border border-slate-100">
                  <p className="font-semibold text-blue-700">Bác sĩ</p>
                  <p className="text-slate-500 mt-0.5">bs / 1</p>
                </div>
                <div className="bg-slate-50 hover:bg-slate-100 rounded-lg p-2.5 text-center transition-colors border border-slate-100">
                  <p className="font-semibold text-amber-700">Lễ tân</p>
                  <p className="text-slate-500 mt-0.5">letan / 1</p>
                </div>
                <div className="bg-slate-50 hover:bg-slate-100 rounded-lg p-2.5 text-center transition-colors border border-slate-100">
                  <p className="font-semibold text-emerald-700">Dược sĩ</p>
                  <p className="text-slate-500 mt-0.5">duocsi / 1</p>
                </div>
                <div className="bg-slate-50 hover:bg-slate-100 rounded-lg p-2.5 text-center transition-colors border border-slate-100">
                  <p className="font-semibold text-slate-700">Khách hàng</p>
                  <p className="text-slate-500 mt-0.5">kh / 1</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return children
}

const AppRoutes = () => {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Login */}
      <Route path="/login" element={<LoginPage />} />

      {/* Admin Routes */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="" element={<AdminDashboard />} />
        <Route path="pets" element={<AdminPets />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="owners" element={<AdminOwners />} />
        <Route path="medical-records" element={<AdminMedicalRecords />} />
        <Route path="staff" element={<AdminStaff />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="products" element={<AdminProducts />} />
      </Route>

      {/* Doctor Routes */}
      <Route
        path="/doctor/*"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorLayout />
          </ProtectedRoute>
        }
      >
        <Route path="pets" element={<DoctorPets />} />
        <Route path="waiting-room" element={<DoctorWaitingRoom />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="consultation" element={<DoctorConsultation />} />
        <Route path="medical-records" element={<DoctorMedicalRecords />} />
      </Route>

      {/* Receptionist Routes */}
      <Route
        path="/receptionist/*"
        element={
          <ProtectedRoute allowedRoles={['receptionist']}>
            <ReceptionistLayout />
          </ProtectedRoute>
        }
      >
        <Route path="reception" element={<ReceptionistReception />} />
        <Route path="pets" element={<ReceptionistPets />} />
        <Route path="appointments" element={<ReceptionistAppointments />} />
        <Route path="owners" element={<ReceptionistOwners />} />
        <Route path="services" element={<ReceptionistServices />} />
        <Route path="payment-history" element={<ReceptionistPaymentHistory />} />
      </Route>

      {/* Customer Routes */}
      <Route
        path="/customer/*"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="pets" element={<CustomerPets />} />
        <Route path="appointments" element={<CustomerAppointments />} />
        <Route path="services" element={<CustomerServices />} />
        <Route path="examination-history" element={<CustomerExaminationHistory />} />
        <Route path="payment-history" element={<CustomerPaymentHistory />} />
      </Route>

      {/* Pharmacist Routes */}
      <Route
        path="/pharmacist/*"
        element={
          <ProtectedRoute allowedRoles={['pharmacist']}>
            <PharmacistLayout />
          </ProtectedRoute>
        }
      >
        <Route path="" element={<PharmacistDashboard />} />
        <Route path="prescription-history" element={<PharmacistPrescriptionHistory />} />
        <Route path="medicine-stock" element={<MedicineStock />} />
        <Route path="import-medicine" element={<ImportMedicine />} />
        <Route path="stock-transaction" element={<StockTransaction />} />
      </Route>

      {/* Redirect root to login */}
      <Route path="/" element={<Navigate to={user ? `/${user.role}` : '/login'} replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

const App = () => {
  return (
    <AuthProvider>
      <SidebarProvider>
        <ConsultationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ConsultationProvider>
      </SidebarProvider>
    </AuthProvider>
  )
}

export default App