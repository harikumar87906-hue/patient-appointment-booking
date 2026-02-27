import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI, appointmentAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';
import {
  Calendar,
  Clock,
  Stethoscope,
  ArrowLeft,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    fetchData();
  }, [doctorId]);

  const fetchData = async () => {
    try {
      const [doctorRes, slotsRes] = await Promise.all([
        doctorAPI.getById(doctorId),
        doctorAPI.getAvailableSlots(doctorId),
      ]);
      setDoctor(doctorRes.data);
      setSlots(slotsRes.data);
    } catch (error) {
      toast.error('Failed to load doctor information');
      navigate('/doctors');
    } finally {
      setLoading(false);
    }
  };

  // Group slots by date
  const slotsByDate = slots.reduce((acc, slot) => {
    const date = format(parseISO(slot.startTime), 'yyyy-MM-dd');
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  const handleBook = async () => {
    if (!selectedSlot) return;
    setBooking(true);
    try {
      await appointmentAPI.create({
        doctorId: Number(doctorId),
        slotId: selectedSlot.id,
        reason,
      });
      toast.success('Appointment booked successfully!');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to book appointment';
      toast.error(message);
      // Refresh slots in case the selected one was taken
      fetchData();
      setSelectedSlot(null);
      setShowConfirm(false);
    } finally {
      setBooking(false);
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate('/doctors')}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Doctors
      </button>

      {/* Doctor Info */}
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center">
            <Stethoscope className="w-8 h-8 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Dr. {doctor?.firstName} {doctor?.lastName}
            </h1>
            <p className="text-cyan-400 font-medium">{doctor?.specialization}</p>
            <p className="text-slate-400 text-sm mt-1">{doctor?.bio}</p>
          </div>
        </div>
      </div>

      {/* Reason Input */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Reason for visit (optional)
        </label>
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g., Annual checkup, Follow-up visit..."
          className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
          id="appointment-reason"
        />
      </div>

      {/* Available Slots */}
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-cyan-400" />
        Available Time Slots
      </h2>

      {Object.keys(slotsByDate).length === 0 ? (
        <div className="text-center py-12 bg-slate-800/30 rounded-2xl border border-slate-700/30">
          <AlertCircle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No available slots at the moment</p>
          <p className="text-slate-500 text-sm mt-1">Please check back later</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(slotsByDate).map(([date, dateSlots]) => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                {format(parseISO(date), 'EEEE, MMMM d, yyyy')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {dateSlots.map((slot) => {
                  const isSelected = selectedSlot?.id === slot.id;
                  return (
                    <button
                      key={slot.id}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setShowConfirm(true);
                      }}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all text-sm font-medium ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-lg shadow-cyan-500/10'
                          : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:border-cyan-500/30 hover:text-cyan-300'
                      }`}
                      id={`slot-${slot.id}`}
                    >
                      <Clock className="w-4 h-4" />
                      {format(parseISO(slot.startTime), 'HH:mm')} - {format(parseISO(slot.endTime), 'HH:mm')}
                      {isSelected && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirm && selectedSlot && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">Confirm Appointment</h3>
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between py-2 border-b border-slate-700/30">
                <span className="text-slate-400 text-sm">Doctor</span>
                <span className="text-white font-medium">Dr. {doctor?.firstName} {doctor?.lastName}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-700/30">
                <span className="text-slate-400 text-sm">Date</span>
                <span className="text-white font-medium">
                  {format(parseISO(selectedSlot.startTime), 'MMM d, yyyy')}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-700/30">
                <span className="text-slate-400 text-sm">Time</span>
                <span className="text-white font-medium">
                  {format(parseISO(selectedSlot.startTime), 'HH:mm')} - {format(parseISO(selectedSlot.endTime), 'HH:mm')}
                </span>
              </div>
              {reason && (
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400 text-sm">Reason</span>
                  <span className="text-white font-medium">{reason}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirm(false);
                  setSelectedSlot(null);
                }}
                className="flex-1 py-2.5 px-4 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700/50 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleBook}
                disabled={booking}
                className="flex-1 py-2.5 px-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl hover:from-cyan-400 hover:to-blue-400 shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50 text-sm font-medium flex items-center justify-center gap-2"
                id="confirm-booking"
              >
                {booking ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Confirm Booking
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
