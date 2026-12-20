// Fecha y hora: 2026-12-19 15:50:00-04:00
import { useCallback, useEffect, useState } from 'react';
import { billingService, type CreateBillingDocInput } from '@/services/billing.service';
import type { DocumentStatus, QuoteInvoice } from '@/types/domain';

export function useBilling() {
  const [docs, setDocs] = useState<QuoteInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await billingService.listAll();
      setDocs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los documentos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createDoc = async (input: CreateBillingDocInput) => {
    const saved = await billingService.create(input);
    setDocs((prev) => [saved, ...prev]);
    return saved;
  };

  const updateStatus = async (id: string, status: DocumentStatus) => {
    const updated = await billingService.updateStatus(id, status);
    setDocs((prev) => prev.map((d) => (d.id === id ? updated : d)));
    return updated;
  };

  const removeDoc = async (id: string) => {
    await billingService.remove(id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
  };

  return { docs, loading, error, refresh, createDoc, updateStatus, removeDoc };
}
