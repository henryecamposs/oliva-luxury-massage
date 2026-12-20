// Fecha y hora: 2026-12-19 15:50:00-04:00
import { useEffect } from 'react';
import { useAdminStore } from '@/store/useAdminStore';

export function useAppointments() {
  const {
    appointments,
    subscribers,
    subscriberCount,
    statusFilter,
    loading,
    error,
    fetchDashboard,
    updateAppointmentStatus,
    deleteAppointment,
    setStatusFilter,
    getTodayStats,
  } = useAdminStore();

  useEffect(() => {
    if (appointments.length === 0) {
      void fetchDashboard();
    }
  }, [appointments.length, fetchDashboard]);

  const filtered =
    statusFilter === 'all'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return {
    appointments,
    filtered,
    subscribers,
    subscriberCount,
    statusFilter,
    loading,
    error,
    setStatusFilter,
    refresh: fetchDashboard,
    updateAppointmentStatus,
    deleteAppointment,
    stats: getTodayStats(),
  };
}
