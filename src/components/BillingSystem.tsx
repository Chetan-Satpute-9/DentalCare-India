import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Billing, Patient } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  Plus, 
  Search, 
  QrCode, 
  IndianRupee, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Download,
  Share2
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export default function BillingSystem() {
  const [bills, setBills] = useState<Billing[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const unsubscribeBills = onSnapshot(query(collection(db, 'billing'), orderBy('date', 'desc')), (snapshot) => {
      setBills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Billing)));
    });
    const unsubscribePatients = onSnapshot(collection(db, 'patients'), (snapshot) => {
      setPatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Patient)));
    });
    return () => {
      unsubscribeBills();
      unsubscribePatients();
    };
  }, []);

  const filteredBills = bills.filter(b => b.patientName.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Billing & Payments</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-green-700 transition-colors shadow-lg shadow-green-100"
        >
          <Plus className="w-5 h-5" />
          Create Invoice
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500 font-medium">Total Collected</p>
          <h3 className="text-2xl font-bold text-green-600 mt-1">₹1,24,500</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500 font-medium">Pending Dues</p>
          <h3 className="text-2xl font-bold text-orange-500 mt-1">₹18,200</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500 font-medium">Today's Revenue</p>
          <h3 className="text-2xl font-bold text-blue-600 mt-1">₹8,400</h3>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="Search invoices by patient name..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Method</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredBills.length > 0 ? filteredBills.map((bill) => (
                <tr key={bill.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">{bill.patientName}</p>
                    <p className="text-[10px] text-gray-400">INV-{bill.id?.slice(0, 6)}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {format(new Date(bill.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">₹{bill.totalAmount}</p>
                    {bill.paidAmount < bill.totalAmount && (
                      <p className="text-[10px] text-orange-500 font-bold">Due: ₹{bill.totalAmount - bill.paidAmount}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      {bill.paymentMethod === 'UPI' ? <QrCode className="w-4 h-4 text-blue-500" /> : 
                       bill.paymentMethod === 'Cash' ? <IndianRupee className="w-4 h-4 text-green-500" /> : 
                       <CreditCard className="w-4 h-4 text-purple-500" />}
                      {bill.paymentMethod}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                      bill.status === 'Paid' ? 'bg-green-100 text-green-600' :
                      bill.status === 'Partial' ? 'bg-orange-100 text-orange-600' :
                      'bg-red-100 text-red-600'
                    )}>
                      {bill.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">No invoices found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* UPI QR Mockup */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center gap-8 shadow-xl shadow-blue-200">
        <div className="bg-white p-4 rounded-2xl shadow-lg">
          <div className="w-32 h-32 bg-gray-100 flex items-center justify-center text-gray-400">
            <QrCode className="w-16 h-16" />
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-2 font-bold">SCAN TO PAY</p>
        </div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="text-2xl font-bold mb-2">Instant UPI Payment</h4>
          <p className="text-blue-100 mb-6">Show this QR to patients for quick payments. Automatically tracks and updates invoice status.</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md text-sm font-bold">GPay</div>
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md text-sm font-bold">PhonePe</div>
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md text-sm font-bold">Paytm</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
