import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { TreatmentPlan, Patient, TreatmentStatus } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Stethoscope, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ChevronRight,
  Info,
  Save,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';
import { cn } from '../lib/utils';

const FDI_UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11];
const FDI_UPPER_LEFT = [21, 22, 23, 24, 25, 26, 27, 28];
const FDI_LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41];
const FDI_LOWER_LEFT = [31, 32, 33, 34, 35, 36, 37, 38];

export default function TreatmentPlanning() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([]);
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
  const [isAddingPlan, setIsAddingPlan] = useState(false);
  const [newPlan, setNewPlan] = useState<Partial<TreatmentPlan>>({
    treatment: 'Filling',
    status: 'Planned',
    cost: 0,
    notes: ''
  });

  useEffect(() => {
    const unsubscribePatients = onSnapshot(collection(db, 'patients'), (snapshot) => {
      setPatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Patient)));
    });
    return () => unsubscribePatients();
  }, []);

  useEffect(() => {
    if (!selectedPatientId) {
      setTreatmentPlans([]);
      return;
    }
    const q = query(collection(db, 'treatmentPlans'), where('patientId', '==', selectedPatientId));
    const unsubscribePlans = onSnapshot(q, (snapshot) => {
      setTreatmentPlans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TreatmentPlan)));
    });
    return () => unsubscribePlans();
  }, [selectedPatientId]);

  const handleAddPlan = async () => {
    if (!selectedPatientId || !selectedTooth) return;
    try {
      await addDoc(collection(db, 'treatmentPlans'), {
        ...newPlan,
        patientId: selectedPatientId,
        toothNumber: selectedTooth,
        status: 'Planned'
      });
      setIsAddingPlan(false);
      setSelectedTooth(null);
    } catch (error) {
      console.error("Error adding treatment plan:", error);
    }
  };

  const Tooth = ({ number }: { number: number }) => {
    const plan = treatmentPlans.find(p => p.toothNumber === number);
    const isSelected = selectedTooth === number;
    
    return (
      <button 
        onClick={() => setSelectedTooth(number)}
        className={cn(
          "w-10 h-12 rounded-lg border-2 flex flex-col items-center justify-center transition-all relative",
          isSelected ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200" : "border-gray-200 hover:border-blue-300",
          plan?.status === 'Completed' ? "bg-green-100 border-green-500" : 
          plan?.status === 'In-Progress' ? "bg-yellow-100 border-yellow-500" : 
          plan?.status === 'Planned' ? "bg-blue-100 border-blue-500" : "bg-white"
        )}
      >
        <span className="text-[10px] font-bold text-gray-400">{number}</span>
        {plan && (
          <div className={cn(
            "w-2 h-2 rounded-full mt-1",
            plan.status === 'Completed' ? "bg-green-600" : 
            plan.status === 'In-Progress' ? "bg-yellow-600" : "bg-blue-600"
          )} />
        )}
      </button>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Clinical Treatment Planning</h2>
        <div className="w-full sm:w-64">
          <select 
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-semibold"
          >
            <option value="">Select Patient...</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {!selectedPatientId ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300 flex flex-col items-center justify-center">
          <Stethoscope className="w-16 h-16 text-gray-200 mb-4" />
          <h3 className="text-xl font-bold text-gray-400">Select a patient to view or create treatment plans.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Tooth Chart */}
          <div className="xl:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-500" />
                  Interactive Tooth Chart (FDI System)
                </h3>
                <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider">
                  <div className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full"></span> Planned</div>
                  <div className="flex items-center gap-1"><span className="w-2 h-2 bg-yellow-500 rounded-full"></span> Ongoing</div>
                  <div className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full"></span> Done</div>
                </div>
              </div>

              <div className="space-y-12">
                {/* Upper Jaw */}
                <div className="flex flex-col items-center gap-4">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Upper Jaw (Maxilla)</p>
                  <div className="flex gap-2 flex-wrap justify-center">
                    <div className="flex gap-1">{FDI_UPPER_RIGHT.map(n => <Tooth key={n} number={n} />)}</div>
                    <div className="w-px h-12 bg-gray-100 mx-2 hidden sm:block"></div>
                    <div className="flex gap-1">{FDI_UPPER_LEFT.map(n => <Tooth key={n} number={n} />)}</div>
                  </div>
                </div>

                {/* Lower Jaw */}
                <div className="flex flex-col items-center gap-4">
                  <div className="flex gap-2 flex-wrap justify-center">
                    <div className="flex gap-1">{FDI_LOWER_RIGHT.map(n => <Tooth key={n} number={n} />)}</div>
                    <div className="w-px h-12 bg-gray-100 mx-2 hidden sm:block"></div>
                    <div className="flex gap-1">{FDI_LOWER_LEFT.map(n => <Tooth key={n} number={n} />)}</div>
                  </div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Lower Jaw (Mandible)</p>
                </div>
              </div>
            </div>

            {/* Treatment Timeline */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-6">Active Treatment Timeline</h3>
              <div className="space-y-4">
                {treatmentPlans.length > 0 ? treatmentPlans.map((plan) => (
                  <div key={plan.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-blue-600 border border-blue-100">
                        {plan.toothNumber}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{plan.treatment}</h4>
                        <p className="text-xs text-gray-500">{plan.notes || 'No notes added'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right mr-4">
                        <p className="text-sm font-bold text-gray-900">₹{plan.cost}</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{plan.status}</p>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12 text-gray-400">No treatments planned for this patient.</div>
                )}
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          <div className="xl:col-span-1 space-y-6">
            <AnimatePresence mode="wait">
              {selectedTooth ? (
                <motion.div 
                  key="tooth-details"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Tooth #{selectedTooth}</h3>
                    <button onClick={() => setSelectedTooth(null)} className="text-gray-400 hover:text-gray-600"><Trash2 className="w-5 h-5" /></button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Treatment Type</label>
                      <select 
                        value={newPlan.treatment}
                        onChange={(e) => setNewPlan({...newPlan, treatment: e.target.value as any})}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      >
                        <option>RCT</option>
                        <option>Extraction</option>
                        <option>Filling</option>
                        <option>Crown</option>
                        <option>Braces</option>
                        <option>Cleaning</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Estimated Cost (₹)</label>
                      <input 
                        type="number" 
                        value={newPlan.cost}
                        onChange={(e) => setNewPlan({...newPlan, cost: parseInt(e.target.value)})}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Clinical Notes</label>
                      <textarea 
                        value={newPlan.notes}
                        onChange={(e) => setNewPlan({...newPlan, notes: e.target.value})}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none h-24"
                        placeholder="Symptoms, findings..."
                      />
                    </div>
                    <div className="pt-4 space-y-3">
                      <button 
                        onClick={handleAddPlan}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                      >
                        <Save className="w-5 h-5" />
                        Save Plan
                      </button>
                      <button className="w-full bg-gray-50 text-gray-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors">
                        <ImageIcon className="w-5 h-5" />
                        Add X-Ray / Photo
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty-sidebar"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-blue-50 p-8 rounded-3xl border border-blue-100 text-center flex flex-col items-center justify-center"
                >
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-blue-600 mb-4 shadow-sm">
                    <Stethoscope className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold text-blue-900 mb-2">Select a Tooth</h4>
                  <p className="text-sm text-blue-700">Tap on any tooth in the chart to assign a treatment or view history.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.div>
  );
}
