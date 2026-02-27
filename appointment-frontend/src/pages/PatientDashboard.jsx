import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format, parseISO, isAfter } from 'date-fns';
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  CalendarDays,
  Stethoscope,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await appointmentAPI.getMy();
      setAppointments(response.data);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    setCancelling(id);
    try {
      await appointmentAPI.cancel(id);
      toast.success('Appointment cancelled successfully');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    } finally {
      setCancelling(null);
    }
  };

  const today = new Date();
  const upcomingAppointments = appointments.filter(
    (a) => a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && isAfter(parseISO(a.appointmentDate), new Date(today.setHours(0, 0, 0, 0) - 86400000))
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === 'CANCELLED' || a.status === 'COMPLETED' || !isAfter(parseISO(a.appointmentDate), new Date(new Date().setHours(0, 0, 0, 0) - 86400000))
  );

  const displayedAppointments = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  const getStatusConfig = (status) => {
    switch (status) {
      case 'SCHEDULED':
        return { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: Calendar, label: 'Scheduled' };
      case 'CONFIRMED':
        return { color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: CheckCircle, label: 'Confirmed' };
      case 'CANCELLED':
        return { color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: XCircle, label: 'Cancelled' };
      case 'COMPLETED':
        return { color: 'text-slate-400 bg-slate-500/10 border-slate-500/20', icon: CheckCircle, label: 'Completed' };
      default:
        return { color: 'text-slate-400 bg-slate-500/10 border-slate-500/20', icon: AlertCircle, label: status };
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome, {user?.firstName}! 👋
        </h1>
        <p className="text-slate-400">Manage your appointments and health journey</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-2xl font-bold text-white">{upcomingAppointments.length}</span>
          </div>
          <span className="text-sm text-slate-400">Upcoming Appointments</span>
        </div>
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-2xl font-bold text-white">
              {appointments.filter((a) => a.status === 'COMPLETED').length}
            </span>
          </div>
          <span className="text-sm text-slate-400">Completed</span>
        </div>
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-cyan-400" />
            </div>
            <span className="text-2xl font-bold text-white">{appointments.length}</span>
          </div>
          <span className="text-sm text-slate-400">Total Appointments</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/doctors')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all"
        >
          <Stethoscope className="w-4 h-4" />
          Book New Appointment
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6 bg-slate-800/30 rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'upcoming'
              ? 'bg-cyan-500/20 text-cyan-300'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Upcoming ({upcomingAppointments.length})
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'past'
              ? 'bg-cyan-500/20 text-cyan-300'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Past ({pastAppointments.length})
        </button>
      </div>

      {/* Appointments List */}
      {displayedAppointments.length === 0 ? (
        <div className="text-center py-16 bg-slate-800/20 rounded-2xl border border-slate-700/30">
          <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No {activeTab} appointments</p>
          {activeTab === 'upcoming' && (
            <button
              onClick={() => navigate('/doctors')}
              className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm font-medium"
            >
              Browse doctors to book an appointment →
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {displayedAppointments.map((appointment) => {
            const statusConfig = getStatusConfig(appointment.status);
            const StatusIcon = statusConfig.icon;
            const canModify = appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED';

            return (
              <div
                key={appointment.id}
                className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5 hover:border-slate-600/50 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
                      <Stethoscope className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">Dr. {appointment.doctorName}</h3>
                      <p className="text-cyan-400/80 text-sm">{appointment.doctorSpecialization}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(parseISO(appointment.appointmentDate), 'MMM d, yyyy')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {appointment.startTime} - {appointment.endTime}
                        </span>
                      </div>
                      {appointment.reason && (
                        <p className="text-slate-500 text-sm mt-1">Reason: {appointment.reason}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Badge */}
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${statusConfig.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusConfig.label}
                    </span>

                    {/* Actions */}
                    {canModify && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/reschedule/${appointment.id}`)}
                          className="p-2 rounded-lg border border-slate-600 text-slate-400 hover:text-blue-400 hover:border-blue-500/30 transition-all"
                          title="Reschedule"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleCancel(appointment.id)}
                          disabled={cancelling === appointment.id}
                          className="p-2 rounded-lg border border-slate-600 text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-all disabled:opacity-50"
                          title="Cancel"
                        >
                          {cancelling === appointment.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
