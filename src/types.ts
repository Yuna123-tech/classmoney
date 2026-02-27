export interface Student {
  id: number;
  student_number: number;
  name: string;
  nickname: string | null;
  avatar_url: string | null;
  pin: string;
  balance: number;
  attendance_streak: number;
  last_checkin: string | null;
  job_id: number | null;
}

export interface Job {
  id: number;
  title: string;
  salary: number;
  description: string;
}

export interface ClassGoal {
  id: number;
  title: string;
  target_amount: number;
  current_amount: number;
  is_completed: boolean;
}

export interface Transaction {
  id: number;
  student_id: number;
  amount: number;
  type: 'reward' | 'spend' | 'transfer_in' | 'transfer_out';
  description: string;
  timestamp: string;
}

export interface ShopItem {
  id: number;
  name: string;
  price: number;
  description: string;
  stock: number;
}

export interface StampData {
  id: number;
  count: number;
  target_count: number;
}

export interface VotingOption {
  id: number;
  session_id: number;
  text: string;
  votes: number;
}

export interface VotingSession {
  id: number;
  title: string;
  is_active: boolean;
  created_at: string;
  options: VotingOption[];
}

export interface Certification {
  id: number;
  name: string;
  reward_amount: number;
  description: string;
}

export interface StudentCertification extends Certification {
  awarded_at: string;
}

export interface Pet {
  id: number;
  student_id: number;
  type: 'slime' | 'robot' | 'seed' | 'warrior';
  name: string;
  level: number;
  xp: number;
}
