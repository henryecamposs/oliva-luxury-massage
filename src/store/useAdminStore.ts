// Fecha y hora: 2026-12-19 15:50:00-04:00
import { create } from 'zustand';
import { getLocalTodayISO } from '@/lib/utils';
import { appointmentsService } from '@/services/appointments.service';
import { subscribersService } from '@/services/subscribers.service';
import type { Appointment, AppointmentStatus, PaymentMethod, Subscriber } from '@/types/domain';

interface AdminState {
  appointments: Appointment[];
  subscribers: Subscriber[];
  subscriberCount: number;
  statusFilter: AppointmentStatus | 'all';
  loading: boolean;
  error: string | null;
  fetchDashboard: () => Promise<void>;
  updateAppointmentStatus: (
    id: string,
    status: AppointmentStatus,
    paymentMethod?: PaymentMethod
  ) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  setStatusFilter: (filter: AppointmentStatus | 'all') => void;
  getTodayStats: () => { todayCount: number; todayRevenue: number; pendingCount: number };
}

export const useAdminStore = create<AdminState>((set, get) => ({
  appointments: [],
  subscribers: [],
  subscriberCount: 0,
  statusFilter: 'all',
  loading: false,
  error: null,
  fetchDashboard: async () => {
    set({ loading: true, error: null });
    try {
      const [appointments, subResult] = await Promise.all([
        appointmentsService.listAll(),
        subscribersService.listAll(),
      ]);
      set({
        appointments,
        subscribers: subResult.items,
        subscriberCount: subResult.totalCount,
        loading: false,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'No se pudo cargar el panel.',
      });
    }
  },
  updateAppointmentStatus: async (id, status, paymentMethod) => {
    const updated = await appointmentsService.updateStatus(id, status, paymentMethod);
    set((state) => ({
      appointments: state.appointments.map((a) => (a.id === id ? updated : a)),
    }));
  },
  deleteAppointment: async (id) => {
    await appointmentsService.remove(id);
    set((state) => ({
      appointments: state.appointments.filter((a) => a.id !== id),
    }));
  },
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  getTodayStats: () => {
    const today = getLocalTodayISO();
    const todays = get().appointments.filter(
      (a) => a.appointment_date === today && a.status !== 'cancelled'
    );
    return {
      todayCount: todays.length,
      todayRevenue: todays.reduce((acc, a) => acc + Number(a.price || 0), 0),
      pendingCount: get().appointments.filter((a) => a.status === 'pending').length,
    };
  },
}));
