
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';

export interface Payment {
  id: string;
  patient_id: string;
  patient_name?: string; // For hospital-level payments view
  amount: number;
  currency: string;
  description?: string;
  transaction_id?: string;
  payment_method?: string;
  initiated_by: string;
  initiator_name: string;
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
  metadata?: any;
}

export interface PaymentFormValues {
  amount: number;
  currency: string;
  description?: string;
  payment_method: string;
}
