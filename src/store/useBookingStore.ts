// Fecha y hora: 2026-12-19 15:50:00-04:00
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getLocalTodayISO } from '@/lib/utils';
import type { Service } from '@/types/domain';

interface BookingState {
  isOpen: boolean;
  service: Service | null;
  selectedDurationIndex: number;
  preferredDate: string;
  preferredTime: string;
  openBooking: (service?: Service | null, durationIndex?: number) => void;
  closeBooking: () => void;
  setDurationIndex: (index: number) => void;
  setSchedule: (date: string, time: string) => void;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      isOpen: false,
      service: null,
      selectedDurationIndex: 0,
      preferredDate: getLocalTodayISO(),
      preferredTime: '11:00',
      openBooking: (service = null, durationIndex = 0) =>
        set({
          isOpen: true,
          service,
          selectedDurationIndex: durationIndex,
          preferredDate: getLocalTodayISO(),
        }),
      closeBooking: () => set({ isOpen: false }),
      setDurationIndex: (selectedDurationIndex) => set({ selectedDurationIndex }),
      setSchedule: (preferredDate, preferredTime) => set({ preferredDate, preferredTime }),
    }),
    {
      name: 'oliva-booking-draft',
      partialize: (state) => ({
        selectedDurationIndex: state.selectedDurationIndex,
        preferredTime: state.preferredTime,
      }),
    }
  )
);
