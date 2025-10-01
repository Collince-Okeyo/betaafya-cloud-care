
export type TokenStatus = 'active' | 'expired' | 'revoked';

export interface Token {
  id: string;
  admin_id?: string;
  hospital_id?: string;
  amount: number;
  valid_from: string;
  valid_to: string;
  status: TokenStatus;
  payment_id?: string;
  created_at: string;
  updated_at: string;
}

export interface TokenCreationParams {
  adminId?: string;
  hospitalId?: string;
  amount: number;
  validDays?: number;
  paymentId?: string;
}
