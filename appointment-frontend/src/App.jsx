import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import DoctorList from './pages/DoctorList';
import BookAppointment from './pages/BookAppointment';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RescheduleAppointment from './pages/RescheduleAppointment';

const DashboardRouter = () => {
  const { isPatient, isDoctor, isAdmin } = useAuth();
  if (isAdmin) return <AdminDashboard />;
  if (isDoctor) return <DoctorDashboard />;
  if (isPatient) return <PatientDashboard />;
  return <Navigate to="/login" replace />;
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardRouter />
            </PrivateRoute>
          }
        />
        <Route
          path="/doctors"
          element={
            <PrivateRoute roles={['PATIENT', 'DOCTOR']}>
              <DoctorList />
            </PrivateRoute>
          }
        />
        <Route
          path="/book/:doctorId"
          element={
            <PrivateRoute roles={['PATIENT']}>
              <BookAppointment />
            </PrivateRoute>
          }
        />
        <Route
          path="/reschedule/:appointmentId"
          element={
            <PrivateRoute roles={['PATIENT']}>
              <RescheduleAppointment />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <PrivateRoute roles={['ADMIN']}>
              <AdminDashboard />
            </PrivateRoute>
          }
        />

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </div>
  );
}

export default App;
