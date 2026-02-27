import { useState, useEffect } from 'react';
import { doctorAPI, appointmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Loader2,
  Users,
  CalendarDays,
  Stethoscope,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments');
  const [cancelling, setCancelling] = useState(null);
  const [deletingSlot, setDeletingSlot] = useState(null);

  // New slot form
  const [newSlotDate, setNewSlotDate] = useState('');
  const [newSlotStartTime, setNewSlotStartTime] = useState('');
  const [newSlotEndTime, setNewSlotEndTime] = useState('');
  const [addingSlot, setAddingSlot] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [apptRes, slotsRes] = await Promise.all([
        appointmentAPI.getMy(),
        doctorAPI.getMySlots(),
      ]);
      setAppointments(apptRes.data);
      setSlots(slotsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlotDate || !newSlotStartTime || !newSlotEndTime) {
      toast.error('Please fill in all fields');
      return;
    }
    setAddingSlot(true);
    try {
      await doctorAPI.createSlot({
        startTime: `${newSlotDate}T${newSlotStartTime}:00`,
        endTime: `${newSlotDate}T${newSlotEndTime}:00`,
      });
      toast.success('Slot added successfully');
      setNewSlotDate('');
      setNewSlotStartTime('');
      setNewSlotEndTime('');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add slot');
    } finally {
      setAddingSlot(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    setDeletingSlot(slotId);
    try {
      await doctorAPI.deleteSlot(slotId);
      toast.success('Slot removed');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete slot');
    } finally {
      setDeletingSlot(null);
    }
  };

  const handleCancelAppointment = async (id) => {
    setCancelling(id);
    try {
      await appointmentAPI.cancel(id);
      toast.success('Appointment cancelled');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(null);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'SCHEDULED':
        return { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: Calendar };
      case 'CONFIRMED':
        return { color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: CheckCircle };
      case 'CANCELLED':
        return { color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: XCircle };
      case 'COMPLETED':
        return { color: 'text-slate-400 bg-slate-500/10 border-slate-500/20', icon: CheckCircle };
      default:
        return { color: 'text-slate-400 bg-slate-500/10 border-slate-500/20', icon: AlertCircle };
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  const activeAppointments = appointments.filter((a) => a.status !== 'CANCELLED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Doctor Dashboard 🩺
        </h1>
        <p className="text-slate-400">Welcome, Dr. {user?.firstName} {user?.lastName}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-2xl font-bold text-white">{activeAppointments.length}</span>
          </div>
          <span className="text-sm text-slate-400">Active Appointments</span>
        </div>
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-2xl font-bold text-white">
              {slots.filter((s) => !s.booked).length}
            </span>
          </div>
          <span className="text-sm text-slate-400">Available Slots</span>
        </div>
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-2xl font-bold text-white">
              {new Set(appointments.map((a) => a.patientId)).size}
            </span>
          </div>
          <span className="text-sm text-slate-400">Total Patients</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-slate-800/30 rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab('appointments')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'appointments' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
          }`}
        >
          Appointments
        </button>
        <button
          onClick={() => setActiveTab('slots')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'slots' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
          }`}
        >
          Manage Slots
        </button>
      </div>

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="text-center py-16 bg-slate-800/20 rounded-2xl border border-slate-700/30">
              <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">No appointments yet</p>
            </div>
          ) : (
            appointments.map((appointment) => {
              const statusConfig = getStatusConfig(appointment.status);
              const StatusIcon = statusConfig.icon;
              return (
                <div
                  key={appointment.id}
                  className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5 hover:border-slate-600/50 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                        <Users className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{appointment.patientName}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-slate-400">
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
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${statusConfig.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {appointment.status}
                      </span>
                      {(appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED') && (
                        <button
                          onClick={() => handleCancelAppointment(appointment.id)}
                          disabled={cancelling === appointment.id}
                          className="p-2 rounded-lg border border-slate-600 text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-all disabled:opacity-50"
                          title="Cancel Appointment"
                        >
                          {cancelling === appointment.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Slots Tab */}
      {activeTab === 'slots' && (
        <div>
          {/* Add Slot Form */}
          <form onSubmit={handleAddSlot} className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-xl p-5 mb-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              Add New Availability Slot
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Date</label>
                <input
                  type="date"
                  value={newSlotDate}
                  onChange={(e) => setNewSlotDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900/50 border border-slate-700/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all text-sm"
                  id="slot-date"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Start Time</label>
                <input
                  type="time"
                  value={newSlotStartTime}
                  onChange={(e) => setNewSlotStartTime(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900/50 border border-slate-700/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all text-sm"
                  id="slot-start-time"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">End Time</label>
                <input
                  type="time"
                  value={newSlotEndTime}
                  onChange={(e) => setNewSlotEndTime(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900/50 border border-slate-700/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all text-sm"
                  id="slot-end-time"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={addingSlot}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium rounded-xl shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                >
                  {addingSlot ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Add Slot
                </button>
              </div>
            </div>
          </form>

          {/* Existing Slots */}
          <div className="space-y-3">
            {slots.length === 0 ? (
              <div className="text-center py-12 bg-slate-800/20 rounded-2xl border border-slate-700/30">
                <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">No slots created yet</p>
              </div>
            ) : (
              slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                    slot.booked
                      ? 'bg-red-500/5 border-red-500/20'
                      : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Clock className={`w-5 h-5 ${slot.booked ? 'text-red-400' : 'text-green-400'}`} />
                    <div>
                      <span className="text-white font-medium text-sm">
                        {format(parseISO(slot.startTime), 'MMM d, yyyy')}
                      </span>
                      <span className="text-slate-400 text-sm ml-3">
                        {format(parseISO(slot.startTime), 'HH:mm')} - {format(parseISO(slot.endTime), 'HH:mm')}
                      </span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      slot.booked ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'
                    }`}>
                      {slot.booked ? 'Booked' : 'Available'}
                    </span>
                  </div>
                  {!slot.booked && (
                    <button
                      onClick={() => handleDeleteSlot(slot.id)}
                      disabled={deletingSlot === slot.id}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                    >
                      {deletingSlot === slot.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
