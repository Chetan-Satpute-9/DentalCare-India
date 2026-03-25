export type PatientStatus = 'Urgent' | 'Ongoing' | 'Completed';
export type AppointmentStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'No-Show';
export type TreatmentStatus = 'Planned' | 'In-Progress' | 'Completed';
export type BillingStatus = 'Paid' | 'Partial' | 'Pending';
export type PaymentMethod = 'Cash' | 'UPI' | 'Card';

export interface Patient {
  id?: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  address?: string;
  occupation?: string;
  chiefComplaint?: string;
  medicalHistory: string[];
  dentalHistory?: string;
  tags: string[];
  status: PatientStatus;
  createdAt: string;
}

export interface Appointment {
  id?: string;
  patientId: string;
  patientName: string;
  date: string;
  treatmentType: string;
  status: AppointmentStatus;
  reminderSent: boolean;
  notes?: string;
}

export interface TreatmentPlan {
  id?: string;
  patientId: string;
  toothNumber: number;
  treatment: 'RCT' | 'Extraction' | 'Filling' | 'Crown' | 'Braces' | 'Cleaning';
  status: TreatmentStatus;
  cost: number;
  notes?: string;
}

export interface Billing {
  id?: string;
  patientId: string;
  patientName: string;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  status: BillingStatus;
  date: string;
}
