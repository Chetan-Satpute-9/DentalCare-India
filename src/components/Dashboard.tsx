import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Patient, Appointment, Billing } from '../types';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  AlertCircle, 
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Bot
} from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    monthlyRevenue: 0,
    pendingPayments: 0
  });
  const [recentPatients, setRecentPatients] = useState<Patient[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    // Fetch stats and recent data
    const unsubscribePatients = onSnapshot(
      query(collection(db, 'patients'), orderBy('createdAt', 'desc'), limit(5)),
      (snapshot) => {
        setRecentPatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Patient)));
        setStats(prev => ({ ...prev, totalPatients: snapshot.size })); // This is just a rough estimate for demo
      }
    );

    const unsubscribeAppointments = onSnapshot(
      query(collection(db, 'appointments'), orderBy('date', 'asc'), limit(5)),
      (snapshot) => {
        setUpcomingAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment)));
        setStats(prev => ({ ...prev, todayAppointments: snapshot.size }));
      }
    );

    return () => {
      unsubscribePatients();
      unsubscribeAppointments();
    };
  }, []);

  const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center text-xs font-bold ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
            {trend > 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      </div>
    </motion.div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-8"
    >
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Namaste, Dr. Satpute!</h2>
          <p className="text-gray-500">Here's what's happening in your clinic today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/patients" className="bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100">
            <Plus className="w-5 h-5" />
            Add Patient
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Patients" value={stats.totalPatients} icon={Users} trend={12} color="bg-blue-500" />
        <StatCard title="Today's Appointments" value={stats.todayAppointments} icon={Calendar} trend={5} color="bg-purple-500" />
        <StatCard title="Monthly Revenue" value="₹45,200" icon={TrendingUp} trend={8} color="bg-green-500" />
        <StatCard title="Pending Payments" value="₹12,400" icon={AlertCircle} trend={-2} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Appointments */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Upcoming Appointments
            </h3>
            <Link to="/appointments" className="text-sm text-blue-600 font-semibold hover:underline">View All</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {upcomingAppointments.length > 0 ? upcomingAppointments.map((apt) => (
              <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold">
                    {apt.patientName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{apt.patientName}</p>
                    <p className="text-xs text-gray-500">{apt.treatmentType}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{format(new Date(apt.date), 'hh:mm a')}</p>
                  <p className="text-[10px] text-gray-400">{format(new Date(apt.date), 'MMM dd')}</p>
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-gray-400">No appointments scheduled for today.</div>
            )}
          </div>
        </div>

        {/* Recent Patients */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              Recent Patients
            </h3>
            <Link to="/patients" className="text-sm text-blue-600 font-semibold hover:underline">View All</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentPatients.length > 0 ? recentPatients.map((patient) => (
              <div key={patient.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-600 font-bold">
                    {patient.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{patient.name}</p>
                    <p className="text-xs text-gray-500">{patient.mobile}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  patient.status === 'Urgent' ? 'bg-red-100 text-red-600' :
                  patient.status === 'Ongoing' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-green-100 text-green-600'
                }`}>
                  {patient.status}
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-gray-400">No patients added yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* AI Insight Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-200">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
            <Bot className="w-8 h-8" />
          </div>
          <div>
            <h4 className="text-lg font-bold">AI Practice Insight</h4>
            <p className="text-blue-100 text-sm">Your RCT conversion rate is up by 15% this month. Great job!</p>
          </div>
        </div>
        <Link to="/ai" className="bg-white text-blue-600 px-6 py-2 rounded-xl font-bold hover:bg-blue-50 transition-colors whitespace-nowrap">
          Ask Assistant
        </Link>
      </div>
    </motion.div>
  );
}
