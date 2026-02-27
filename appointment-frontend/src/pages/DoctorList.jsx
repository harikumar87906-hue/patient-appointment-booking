import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Stethoscope, Star, DollarSign, ArrowRight, Loader2, Search } from 'lucide-react';

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await doctorAPI.getAll();
      setDoctors(response.data);
    } catch (error) {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(
    (doc) =>
      doc.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSpecializationColor = (spec) => {
    const colors = {
      Cardiology: 'from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30',
      Dermatology: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30',
      Neurology: 'from-purple-500/20 to-violet-500/20 text-purple-300 border-purple-500/30',
      Orthopedics: 'from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/30',
      Pediatrics: 'from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-500/30',
    };
    return colors[spec] || 'from-slate-500/20 to-slate-600/20 text-slate-300 border-slate-500/30';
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
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Find a Doctor</h1>
        <p className="text-slate-400">Browse our medical specialists and book your appointment</p>
      </div>

      {/* Search */}
      <div className="relative mb-8 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name or specialization..."
          className="w-full pl-12 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
          id="doctor-search"
        />
      </div>

      {/* Doctor Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="text-center py-16">
          <Stethoscope className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No doctors found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor.id}
              className="group bg-slate-800/40 backdrop-blur border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/5 transition-all duration-300"
            >
              {/* Doctor Avatar */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
                  <Stethoscope className="w-7 h-7 text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-white truncate">
                    Dr. {doctor.firstName} {doctor.lastName}
                  </h3>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r border ${getSpecializationColor(doctor.specialization)}`}
                  >
                    {doctor.specialization || 'General'}
                  </span>
                </div>
              </div>

              {/* Bio */}
              <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                {doctor.bio || 'Experienced medical professional dedicated to providing quality healthcare.'}
              </p>

              {/* Fee & Rating */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-sm font-semibold">${doctor.consultationFee || '100'}</span>
                  <span className="text-xs text-slate-500">/ visit</span>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-medium">4.8</span>
                </div>
              </div>

              {/* Book Button */}
              <button
                onClick={() => navigate(`/book/${doctor.id}`)}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 hover:from-cyan-500/20 hover:to-blue-500/20 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-300 font-medium rounded-xl transition-all flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-cyan-500/5"
                id={`book-doctor-${doctor.id}`}
              >
                Book Appointment
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorList;
