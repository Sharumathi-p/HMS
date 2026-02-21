import api from './api';
import type { 
  Appointment, 
  AppointmentCreateData, 
  AppointmentUpdateData,
  AppointmentListResponse,
  AppointmentCancelRequest,
  AppointmentStatus
} from '../types/appointment';

export const appointmentService = {
  async getAppointments(
    page = 1, 
    page_size = 20, 
    search = '',
    status?: AppointmentStatus,
    patient_id?: number,
    country?: string
  ): Promise<AppointmentListResponse> {
    const params: Record<string, string | number> = { page, page_size };
    if (search) params.search = search;
    if (status) params.status = status;
    if (patient_id) params.patient_id = patient_id;
    if (country) params.country = country;
    const response = await api.get<AppointmentListResponse>('/appointments', { params });
    return response.data;
  },

  async getAppointment(id: number): Promise<Appointment> {
    const response = await api.get<Appointment>(`/appointments/${id}`);
    return response.data;
  },

  async getAppointmentByReference(reference_number: string): Promise<Appointment> {
    const response = await api.get<Appointment>(`/appointments/reference/${reference_number}`);
    return response.data;
  },

  async getUpcomingAppointments(patient_id?: number, days = 7): Promise<Appointment[]> {
    const params: Record<string, string | number> = { days };
    if (patient_id) params.patient_id = patient_id;
    const response = await api.get<Appointment[]>('/appointments/upcoming', { params });
    return response.data;
  },

  async createAppointment(data: AppointmentCreateData): Promise<Appointment> {
    const cleaned: Record<string, unknown> = {};
    Object.entries(data).forEach(([key, value]) => {
      cleaned[key] = value === '' ? undefined : value;
    });
    const response = await api.post<Appointment>('/appointments', cleaned);
    return response.data;
  },

  async updateAppointment(id: number, data: AppointmentUpdateData): Promise<Appointment> {
    const cleaned: Record<string, unknown> = {};
    Object.entries(data).forEach(([key, value]) => {
      cleaned[key] = value === '' ? undefined : value;
    });
    const response = await api.put<Appointment>(`/appointments/${id}`, cleaned);
    return response.data;
  },

  async updateAppointmentStatus(id: number, new_status: AppointmentStatus): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/appointments/${id}/status`, null, {
      params: { new_status }
    });
    return response.data;
  },

  async cancelAppointment(id: number, data: AppointmentCancelRequest): Promise<Appointment> {
    const response = await api.post<Appointment>(`/appointments/${id}/cancel`, data);
    return response.data;
  },

  async deleteAppointment(id: number): Promise<void> {
    await api.delete(`/appointments/${id}`);
  }
};

export default appointmentService;
