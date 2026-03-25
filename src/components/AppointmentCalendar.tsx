import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Appointment, Patient } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  User, 
  Phone,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { format, addDays, startOfToday, isSameDay, parseISO } from 'date-fns';
import { cn } from '../lib/utils';

export default function AppointmentCalendar() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [isAdding, setIsAdding] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [newAppointment, setNewAppointment] = useState<Partial<Appointment>>({
    patientId: '',
    patientName: '',
    date: new Date().toISOString(),
    treatmentType: 'Checkup',
    status: 'Scheduled',
    reminderSent: false
  });

  useEffect(() => {
    const unsubscribeApts = onSnapshot(query(collection(db, 'appointments'), orderBy('date', 'asc')), (snapshot) => {
      setAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment)));
    });
    const unsubscribePatients = onSnapshot(collection(db, 'patients'), (snapshot) => {
      setPatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Patient)));
    });
    return () => {
      unsubscribeApts();
      unsubscribePatients();
    };
  }, []);

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const patient = patients.find(p => p.id === newAppointment.patientId);
      await addDoc(collection(db, 'appointments'), {
        ...newAppointment,
        patientName: patient?.name || 'Unknown',
        date: new Date(selectedDate).toISOString() // Simplified for demo
      });
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding appointment:", error);
    }
  };

  const dayAppointments = appointments.filter(apt => isSameDay(parseISO(apt.date), selectedDate));

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Appointment Schedule</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
        >
          <Plus className="w-5 h-5" />
          Book Slot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-gray-900">{format(selectedDate, 'MMMM yyyy')}</h3>
              <div className="flex gap-1">
                <button onClick={() => setSelectedDate(addDays(selectedDate, -1))} className="p-2 hover:bg-gray-50 rounded-lg"><ChevronLeft className="w-5 h-5" /></button>
                <button onClick={() => setSelectedDate(addDays(selectedDate, 1))} className="p-2 hover:bg-gray-50 rounded-lg"><ChevronRight className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                <span key={d} className="text-[10px] font-bold text-gray-400 uppercase">{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {/* Simplified calendar view for demo */}
              {Array.from({ length: 14 }).map((_, i) => {
                const date = addDays(startOfToday(), i - 3);
                const isSelected = isSameDay(date, selectedDate);
                const hasApts = appointments.some(apt => isSameDay(parseISO(apt.date), date));
                return (
                  <button 
                    key={i}
                    onClick={() => setSelectedDate(date)}
                    className={cn(
                      "aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all",
                      isSelected ? "bg-blue-600 text-white shadow-lg shadow-blue-100" : "hover:bg-blue-50 text-gray-700",
                      isSameDay(date, startOfToday()) && !isSelected && "border border-blue-200"
                    )}
                  >
                    <span className="text-sm font-bold">{format(date, 'd')}</span>
                    {hasApts && !isSelected && <span className="absolute bottom-1.5 w-1 h-1 bg-blue-400 rounded-full"></span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
            <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Smart Recall
            </h4>
            <p className="text-xs text-blue-700 mb-4">3 patients are due for their 6-month cleaning follow-up.</p>
            <button className="w-full bg-white text-blue-600 py-2 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors">
              Send WhatsApp Reminders
            </button>
          </div>
        </div>

        {/* Timeline View */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 min-h-[500px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                {format(selectedDate, 'EEEE, MMM dd')}
              </h3>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{dayAppointments.length} Appointments</span>
            </div>

            <div className="space-y-6 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
              {dayAppointments.length > 0 ? dayAppointments.map((apt) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={apt.id} 
                  className="flex gap-6 relative"
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10",
                    apt.status === 'Completed' ? 'bg-green-500 text-white' : 
                    apt.status === 'Cancelled' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
                  )}>
                    {apt.status === 'Completed' ? <CheckCircle2 className="w-5 h-5" /> : 
                     apt.status === 'Cancelled' ? <XCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 bg-gray-50 p-4 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-gray-900">{apt.patientName}</h4>
                        <p className="text-xs text-blue-600 font-semibold">{apt.treatmentType}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-900">{format(parseISO(apt.date), 'hh:mm a')}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-4">
                      <button className="text-xs flex items-center gap-1 text-gray-500 hover:text-blue-600">
                        <MessageSquare className="w-3 h-3" /> WhatsApp
                      </button>
                      <button className="text-xs flex items-center gap-1 text-gray-500 hover:text-blue-600">
                        <User className="w-3 h-3" /> Profile
                      </button>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                  <CalendarIcon className="w-12 h-12 mb-4 opacity-20" />
                  <p>No appointments for this day.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Appointment Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-blue-600 text-white">
                <h3 className="text-xl font-bold">Book Appointment</h3>
                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAddAppointment} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Select Patient</label>
                  <select 
                    required
                    value={newAppointment.patientId}
                    onChange={(e) => setNewAppointment({...newAppointment, patientId: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                  >
                    <option value="">Choose a patient...</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.mobile})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Treatment Type</label>
                  <select 
                    value={newAppointment.treatmentType}
                    onChange={(e) => setNewAppointment({...newAppointment, treatmentType: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                  >
                    <option>Checkup</option>
                    <option>RCT</option>
                    <option>Extraction</option>
                    <option>Filling</option>
                    <option>Crown</option>
                    <option>Braces</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Time Slot</label>
                  <input 
                    type="time" 
                    className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                  >
                    Confirm Booking
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
