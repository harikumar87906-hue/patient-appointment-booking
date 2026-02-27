import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentAPI, doctorAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';
import {
  Calendar,
  Clock,
  ArrowLeft,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

const RescheduleAppointment = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => {
    fetchData();
  }, [appointmentId]);

  const fetchData = async () => {
    try {
      const apptRes = await appointmentAPI.getMy();
      const appt = apptRes.data.find((a) => a.id === Number(appointmentId));
      if (!appt) {
        toast.error('Appointment not found');
        navigate('/dashboard');
        return;
      }
      setAppointment(appt);

      const slotsRes = await doctorAPI.getAvailableSlots(appt.doctorId);
      setSlots(slotsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
      navigate('/dashboard');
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

  const handleReschedule = async () => {
    if (!selectedSlot) return;
    setRescheduling(true);
    try {
      await appointmentAPI.reschedule(appointmentId, { newSlotId: selectedSlot.id });
      toast.success('Appointment rescheduled successfully');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reschedule');
      fetchData();
      setSelectedSlot(null);
    } finally {
      setRescheduling(false);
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
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-cyan-400" />
          Reschedule Appointment
        </h1>
        <p className="text-slate-400">
          Current: Dr. {appointment?.doctorName} on{' '}
          {appointment?.appointmentDate && format(parseISO(appointment.appointmentDate), 'MMM d, yyyy')}{' '}
          at {appointment?.startTime}
        </p>
      </div>

      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-cyan-400" />
        Select New Time Slot
      </h2>

      {Object.keys(slotsByDate).length === 0 ? (
        <div className="text-center py-12 bg-slate-800/30 rounded-2xl border border-slate-700/30">
          <AlertCircle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No available slots at the moment</p>
        </div>
      ) : (
        <div className="space-y-6 mb-8">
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
                      onClick={() => setSelectedSlot(slot)}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all text-sm font-medium ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-lg shadow-cyan-500/10'
                          : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:border-cyan-500/30 hover:text-cyan-300'
                      }`}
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

      {selectedSlot && (
        <div className="sticky bottom-4">
          <button
            onClick={handleReschedule}
            disabled={rescheduling}
            className="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {rescheduling ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <RefreshCw className="w-5 h-5" />
                Reschedule to {format(parseISO(selectedSlot.startTime), 'MMM d')} at {format(parseISO(selectedSlot.startTime), 'HH:mm')}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default RescheduleAppointment;
