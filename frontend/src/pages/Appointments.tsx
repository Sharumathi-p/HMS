import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import appointmentService from '../services/appointmentService';
import type { Appointment, AppointmentStatus, CountryCode } from '../types/appointment';
import { format } from 'date-fns';
import { useToast } from '../contexts/ToastContext';

const Appointments: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const pageSize = 20;

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await appointmentService.getAppointments(
        page,
        pageSize,
        search,
        statusFilter || undefined
      );
      setAppointments(response.appointments);
      setTotalPages(response.total_pages);
      setTotal(response.total);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
      showToast('error', 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, showToast]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleStatusChange = async (id: number, newStatus: AppointmentStatus) => {
    try {
      await appointmentService.updateAppointmentStatus(id, newStatus);
      showToast('success', 'Appointment status updated successfully');
      fetchAppointments();
    } catch (err) {
      console.error('Failed to update status:', err);
      showToast('error', 'Failed to update appointment status');
    }
  };

  const handleCancel = async (id: number, refNumber: string) => {
    const reason = window.prompt(`Please provide a reason for cancelling appointment ${refNumber}:`);
    if (!reason) return;
    
    try {
      await appointmentService.cancelAppointment(id, { cancellation_reason: reason });
      showToast('success', 'Appointment cancelled successfully');
      fetchAppointments();
    } catch (err) {
      console.error('Failed to cancel appointment:', err);
      showToast('error', 'Failed to cancel appointment');
    }
  };

  const getStatusColor = (status: AppointmentStatus) => {
    const colors = {
      'Scheduled': 'bg-blue-100 text-blue-700',
      'Confirmed': 'bg-emerald-100 text-emerald-700',
      'In Progress': 'bg-amber-100 text-amber-700',
      'Completed': 'bg-slate-100 text-slate-700',
      'Cancelled': 'bg-red-100 text-red-700',
      'No Show': 'bg-rose-100 text-rose-700'
    };
    return colors[status] || 'bg-slate-100 text-slate-700';
  };

  const getCountryFlag = (country: CountryCode) => {
    const flags: Record<string, string> = {
      'India': '🇮🇳',
      'USA': '🇺🇸',
      'UK': '🇬🇧',
      'Canada': '🇨🇦',
      'Australia': '🇦🇺',
      'UAE': '🇦🇪',
      'Singapore': '🇸🇬',
      'Germany': '🇩🇪',
      'France': '🇫🇷'
    };
    return flags[country] || '🌍';
  };

  const startRecord = (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, total);

  const getPageNumbers = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div>
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointment System</h1>
          <p className="text-slate-500 text-sm">Manage appointments for Indian and international patients.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
        >
          <span className="material-icons text-lg">event_available</span>
          <span>Schedule Appointment</span>
        </button>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Appointments</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{total.toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Current Page</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{appointments.length}</span>
            <span className="text-slate-400 text-xs pb-1">records</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Pages</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{totalPages}</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Active Filter</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{statusFilter || search ? 'Yes' : 'No'}</span>
          </div>
        </div>
      </div>

      {/* Search Toolbar */}
      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-slate-200 mb-6 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 relative">
            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background-light border-none rounded-lg focus:ring-2 focus:ring-primary/40 text-sm"
              placeholder="Search by name, reference, phone, or doctor..."
            />
          </div>
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as AppointmentStatus | ''); setPage(1); }}
              className="w-full px-4 py-2 bg-background-light border-none rounded-lg focus:ring-2 focus:ring-primary/40 text-sm"
            >
              <option value="">All Status</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Confirmed">Confirmed</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No Show">No Show</option>
            </select>
          </div>
          <div className="lg:col-span-2"></div>
          <div className="lg:col-span-2 flex justify-end gap-2">
            <button
              type="submit"
              className="flex-1 lg:flex-none px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors active:scale-95"
            >
              Search
            </button>
            {(search || statusFilter) && (
              <button
                type="button"
                onClick={() => { setSearch(''); setSearchInput(''); setStatusFilter(''); setPage(1); }}
                className="px-3 py-2 bg-slate-100 rounded-lg text-sm text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-4 border-slate-200 border-t-primary rounded-full animate-spin" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <span className="material-icons text-4xl text-slate-300 mb-3">event_busy</span>
            <p className="text-lg font-medium">No appointments found</p>
            <p className="text-sm mt-1">Try adjusting your filters or schedule a new appointment.</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Reference</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider hidden xl:table-cell">Doctor</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold font-mono text-slate-700">{appointment.reference_number}</span>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-xs">{getCountryFlag(appointment.country)}</span>
                        <span className="text-xs text-slate-400">{appointment.country}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{appointment.patient_name}</p>
                        <p className="text-xs text-slate-500">{appointment.patient_phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {format(new Date(appointment.appointment_date), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-xs text-slate-500">
                          {format(new Date(appointment.appointment_date), 'hh:mm a')}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <span className="text-sm text-slate-700">{appointment.appointment_type}</span>
                    </td>
                    <td className="px-6 py-4 hidden xl:table-cell">
                      <span className="text-sm text-slate-700">{appointment.doctor_name || '—'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={appointment.status}
                        onChange={(e) => handleStatusChange(appointment.id, e.target.value as AppointmentStatus)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border-0 cursor-pointer ${getStatusColor(appointment.status)}`}
                        disabled={appointment.status === 'Cancelled' || appointment.status === 'Completed'}
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="No Show">No Show</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => showToast('info', 'View appointment details feature coming soon')}
                          className="p-1.5 hover:bg-primary/10 rounded-lg text-slate-400 hover:text-primary transition-colors"
                          title="View Details"
                        >
                          <span className="material-icons text-lg">visibility</span>
                        </button>
                        {appointment.status !== 'Cancelled' && appointment.status !== 'Completed' && (
                          <button
                            onClick={() => handleCancel(appointment.id, appointment.reference_number)}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                            title="Cancel"
                          >
                            <span className="material-icons text-lg">cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 flex flex-col md:flex-row items-center justify-between border-t border-slate-200 gap-4">
            <p className="text-sm text-slate-500">
              Showing <span className="font-bold text-slate-900">{startRecord}</span> to{' '}
              <span className="font-bold text-slate-900">{endRecord}</span> of{' '}
              <span className="font-bold text-slate-900">{total.toLocaleString()}</span> results
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                <span className="material-icons text-lg">chevron_left</span>
              </button>
              {getPageNumbers().map((pg, i) =>
                pg === '...' ? (
                  <span key={`dots-${i}`} className="px-2 text-slate-400">...</span>
                ) : (
                  <button
                    key={pg}
                    onClick={() => setPage(pg as number)}
                    className={`w-10 h-10 rounded-lg text-sm font-bold transition-colors ${
                      page === pg
                        ? 'bg-primary text-white'
                        : 'border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {pg}
                  </button>
                )
              )}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                <span className="material-icons text-lg">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Appointment Modal Placeholder */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Schedule Appointment</h2>
            <p className="text-slate-600 mb-6">
              Full appointment form coming soon. For now, you can use the API directly or we'll build the form next.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  showToast('info', 'Appointment creation form will be added next');
                }}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
