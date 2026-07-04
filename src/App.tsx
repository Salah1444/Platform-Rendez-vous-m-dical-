
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import Layout from './layouts/Layout';

import LoginPage           from './pages/auth/LoginPage';
import RegisterPage        from './pages/auth/RegisterPage';
import DoctorsPage         from './pages/doctors/DoctorsPage';
import DoctorProfile       from './pages/doctors/DoctorProfile';
import BookingPage         from './pages/booking/BookingPage';
import AppointmentsPage    from './pages/appointments/AppointmentsPage';
import TriagePage          from './pages/triage/TriagePage';
import PatientDashboard    from './pages/dashboard/PatientDashboard';
import PatientProfile      from './pages/patient/Patientprofile ';
import MedicalRecords      from './pages/patient/MedicalRecords';
import DoctorAgenda        from './pages/doctors/Doctoragenda';
import DoctorAvailability  from './pages/doctors/DoctorAvailability';
import DoctorProfileEditor from './pages/doctors/DoctorProfileEditor';
import AdminPanel          from './pages/admin/Adminpanel';
import NotFound            from './pages/NotFound';
import  DoctorDashboard  from './pages/dashboard/DoctorDashboard';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((s) => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

const RoleRoute = ({ children, role }: { children: React.ReactNode; role: string }) => {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const Page = ({ children }: { children: React.ReactNode }) => (
  <Layout>{children}</Layout>
);

export default function App() {
  const { token, fetchMe } = useAuthStore();
  useEffect(() => { if (token) fetchMe(); }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Auth */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Public */}
        <Route path="/doctors"     element={<Page><DoctorsPage /></Page>} />
        <Route path="/doctors/:id" element={<Page><DoctorProfile /></Page>} />

        {/* Protected */}
        <Route path="/book/:doctorId"        element={<PrivateRoute><Page><BookingPage /></Page></PrivateRoute>} />
        <Route path="/appointments"          element={<PrivateRoute><Page><AppointmentsPage /></Page></PrivateRoute>} />
        <Route path="/triage/:appointmentId" element={<PrivateRoute><TriagePage /></PrivateRoute>} />

        {/* Patient */}
        <Route path="/dashboard"       element={<PrivateRoute><RoleRoute role="patient"><Page><PatientDashboard /></Page></RoleRoute></PrivateRoute>} />
        <Route path="/profile"         element={<PrivateRoute><RoleRoute role="patient"><Page><PatientProfile /></Page></RoleRoute></PrivateRoute>} />
        <Route path="/medical-records" element={<PrivateRoute><RoleRoute role="patient"><Page><MedicalRecords /></Page></RoleRoute></PrivateRoute>} />

        {/* Doctor */}
        <Route path="/doctor/dashboard"    element={<PrivateRoute><RoleRoute role="doctor"><Page><DoctorDashboard /></Page></RoleRoute></PrivateRoute>} />
        <Route path="/doctor/agenda"       element={<PrivateRoute><RoleRoute role="doctor"><Page><DoctorAgenda /></Page></RoleRoute></PrivateRoute>} />
        <Route path="/doctor/availability" element={<PrivateRoute><RoleRoute role="doctor"><Page><DoctorAvailability /></Page></RoleRoute></PrivateRoute>} />
        <Route path="/doctor/profile"      element={<PrivateRoute><RoleRoute role="doctor"><Page><DoctorProfileEditor /></Page></RoleRoute></PrivateRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<PrivateRoute><RoleRoute role="admin"><Page><AdminPanel /></Page></RoleRoute></PrivateRoute>} />

        {/* 404 */}
        <Route path="/" element={<Navigate to="/doctors" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}