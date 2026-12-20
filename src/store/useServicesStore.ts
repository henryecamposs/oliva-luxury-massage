// Fecha y hora: 2026-12-19 15:50:00-04:00
import { create } from 'zustand';
import { servicesService, type UpsertServiceInput } from '@/services/services.service';
import type { Service } from '@/types/domain';

interface ServicesState {
  services: Service[];
  allServices: Service[];
  selectedCategory: string;
  loading: boolean;
  error: string | null;
  fetchPublic: () => Promise<void>;
  fetchAll: () => Promise<void>;
  saveService: (input: UpsertServiceInput) => Promise<Service>;
  deleteService: (id: string) => Promise<void>;
  setCategory: (category: string) => void;
}

export const useServicesStore = create<ServicesState>((set, get) => ({
  services: [],
  allServices: [],
  selectedCategory: 'Todos',
  loading: false,
  error: null,
  fetchPublic: async () => {
    set({ loading: true, error: null });
    try {
      const data = await servicesService.listPublic();
      set({ services: data, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'No se pudieron cargar los servicios.',
      });
    }
  },
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const data = await servicesService.listAll();
      set({ allServices: data, services: data.filter((s) => s.is_active), loading: false });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'No se pudo cargar el catálogo.',
      });
    }
  },
  saveService: async (input) => {
    const saved = await servicesService.upsert(input);
    await get().fetchAll();
    return saved;
  },
  deleteService: async (id) => {
    await servicesService.remove(id);
    await get().fetchAll();
  },
  setCategory: (selectedCategory) => set({ selectedCategory }),
}));
