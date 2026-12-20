// Fecha y hora: 2026-12-19 15:50:00-04:00
import { useEffect } from 'react';
import { useServicesStore } from '@/store/useServicesStore';

export function useServices(options: { includeInactive?: boolean } = {}) {
  const {
    services,
    allServices,
    selectedCategory,
    loading,
    error,
    fetchPublic,
    fetchAll,
    saveService,
    deleteService,
    setCategory,
  } = useServicesStore();

  useEffect(() => {
    if (options.includeInactive) {
      void fetchAll();
    } else if (services.length === 0) {
      void fetchPublic();
    }
  }, [options.includeInactive, fetchAll, fetchPublic, services.length]);

  const list = options.includeInactive ? allServices : services;
  const categories = ['Todos', ...Array.from(new Set(list.map((s) => s.category)))];
  const filtered =
    selectedCategory === 'Todos' ? list : list.filter((s) => s.category === selectedCategory);

  return {
    services: list,
    filtered,
    categories,
    selectedCategory,
    loading,
    error,
    setCategory,
    saveService,
    deleteService,
    refresh: options.includeInactive ? fetchAll : fetchPublic,
  };
}
