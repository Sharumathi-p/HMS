export const AppointmentStatus = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show"
} as const;

export type AppointmentStatus = typeof AppointmentStatus[keyof typeof AppointmentStatus];

export const AppointmentType = {
  GENERAL_CHECKUP: "General Checkup",
  FOLLOW_UP: "Follow-up",
  CONSULTATION: "Consultation",
  EMERGENCY: "Emergency",
  VACCINATION: "Vaccination",
  DIAGNOSTIC: "Diagnostic Test",
  SURGERY: "Surgery",
  THERAPY: "Therapy"
} as const;

export type AppointmentType = typeof AppointmentType[keyof typeof AppointmentType];

export const CountryCode = {
  INDIA: "India",
  USA: "USA",
  UK: "UK",
  CANADA: "Canada",
  AUSTRALIA: "Australia",
  UAE: "UAE",
  SINGAPORE: "Singapore",
  GERMANY: "Germany",
  FRANCE: "France",
  OTHER: "Other"
} as const;

export type CountryCode = typeof CountryCode[keyof typeof CountryCode];

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  patient_phone: string;
  patient_email: string | null;
  
  country: CountryCode;
  city: string | null;
  timezone: string;
  
  appointment_type: AppointmentType;
  department: string | null;
  doctor_name: string | null;
  appointment_date: string;
  appointment_end_time: string | null;
  duration_minutes: number;
  
  status: AppointmentStatus;
  priority: string;
  
  reason: string | null;
  notes: string | null;
  special_requirements: string | null;
  
  reference_number: string;
  is_followup: boolean;
  followup_of_appointment_id: number | null;
  
  created_by_user_id: number | null;
  created_at: string;
  updated_at: string;
  cancelled_at: string | null;
  cancellation_reason: string | null;
}

export interface AppointmentCreateData {
  patient_id: number;
  patient_name: string;
  patient_phone: string;
  patient_email?: string;
  
  country: CountryCode;
  city?: string;
  timezone?: string;
  
  appointment_type: AppointmentType;
  department?: string;
  doctor_name?: string;
  appointment_date: string;
  duration_minutes?: number;
  
  priority?: string;
  reason?: string;
  notes?: string;
  special_requirements?: string;
  
  is_followup?: boolean;
  followup_of_appointment_id?: number;
}

export interface AppointmentUpdateData {
  patient_name?: string;
  patient_phone?: string;
  patient_email?: string;
  
  country?: CountryCode;
  city?: string;
  timezone?: string;
  
  appointment_type?: AppointmentType;
  department?: string;
  doctor_name?: string;
  appointment_date?: string;
  duration_minutes?: number;
  
  status?: AppointmentStatus;
  priority?: string;
  reason?: string;
  notes?: string;
  special_requirements?: string;
}

export interface AppointmentListResponse {
  appointments: Appointment[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AppointmentCancelRequest {
  cancellation_reason: string;
}
