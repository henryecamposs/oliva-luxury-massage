// Fecha y hora: 2026-12-19 16:04:00-04:00
import { useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { siteConfig } from '@/config/site';
import { useBilling } from '@/hooks/useBilling';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { formatCurrency, formatDisplayDate } from '@/lib/utils';
import type { BillingPaymentMethod, DocumentType, InvoiceItem, QuoteInvoice } from '@/types/domain';

export default function BillingPage() {
  const { docs, createDoc, updateStatus, removeDoc } = useBilling();
  const { getBillingUrl } = useWhatsApp();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<QuoteInvoice | null>(null);

  const [docType, setDocType] = useState<DocumentType>('invoice');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<BillingPaymentMethod>('zelle');
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: 'Masaje Oliva Luxury (80 min)', qty: 1, unit_price: 130 },
  ]);

  const subtotal = items.reduce((acc, i) => acc + i.qty * i.unit_price, 0);
  const total = Math.max(0, subtotal - discount);

  const totalPaid = docs
    .filter((d) => d.doc_type === 'invoice' && d.status === 'paid')
    .reduce((acc, d) => acc + d.total, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;
    const saved = await createDoc({
      doc_type: docType,
      client_name: clientName,
      client_phone: clientPhone,
      items: items.filter((i) => i.description.trim() && i.qty > 0),
      discount,
      payment_method: paymentMethod,
      status: docType === 'invoice' ? 'paid' : 'sent',
    });
    toast({ kind: 'success', title: `${saved.doc_number} creado` });
    setCreateOpen(false);
    setClientName('');
    setClientPhone('');
    setDiscount(0);
    setPreviewDoc(saved);
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Cotizaciones y Facturación | Oliva Admin"
        description="Emite cotizaciones, recibos y reportes de Efectivo y Zelle."
        path="/admin/finanzas"
        noindex
      />

      <div className="space-y-5 no-print overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-900">
              Cotizaciones y Facturación
            </h1>
            <p className="text-sm text-olive-600">
              Efectivo / Zelle · Recibos imprimibles y envío directo por WhatsApp.
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Nuevo Documento
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="luxury-card p-4">
            <p className="text-xs font-medium text-olive-600">Facturas Cobradas</p>
            <p className="mt-1 text-2xl font-bold text-olive-900 tabular-nums">
              {formatCurrency(totalPaid)}
            </p>
          </div>
          <div className="luxury-card p-4">
            <p className="text-xs font-medium text-olive-600">Documentos Emitidos</p>
            <p className="mt-1 text-2xl font-bold text-olive-900 tabular-nums">{docs.length}</p>
          </div>
        </div>

        <div className="space-y-3">
          {docs.map((doc) => (
            <article key={doc.id} className="luxury-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-olive-900 tabular-nums">{doc.doc_number}</span>
                    <Badge variant={doc.doc_type === 'invoice' ? 'olive' : 'admin'}>
                      {doc.doc_type === 'invoice' ? 'Factura' : 'Cotización'}
                    </Badge>
                    <Badge variant={doc.status === 'paid' ? 'confirmed' : 'pending'}>
                      {doc.status === 'paid'
                        ? 'Pagada'
                        : doc.status === 'sent'
                        ? 'Enviada'
                        : 'Borrador'}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-olive-900">{doc.client_name}</p>
                  <p className="text-xs text-olive-600 tabular-nums">
                    {formatDisplayDate(doc.created_at.slice(0, 10))} ·{' '}
                    {doc.payment_method === 'zelle' ? 'Zelle' : 'Efectivo'}
                  </p>
                </div>
                <span className="text-lg font-bold text-olive-900 tabular-nums">
                  {formatCurrency(doc.total)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-gold-500/25 pt-3">
                <Button size="sm" variant="outline" onClick={() => setPreviewDoc(doc)}>
                  <Printer className="h-3.5 w-3.5" /> Ver / PDF
                </Button>
                <Button asChild size="sm" variant="gold">
                  <a href={getBillingUrl(doc)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppGlyph className="h-3.5 w-3.5" /> Enviar
                  </a>
                </Button>
                {doc.status !== 'paid' ? (
                  <Button
                    size="sm"
                    variant="olive"
                    onClick={() => void updateStatus(doc.id, 'paid')}
                  >
                    Marcar Pagada
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto text-destructive"
                  onClick={() => void removeDoc(doc.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Modal Nuevo Documento */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg no-print">
          <DialogHeader>
            <DialogTitle>Nueva Cotización o Recibo</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {(['invoice', 'quote'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDocType(t)}
                  className={`h-10 rounded-lg border text-sm font-semibold cursor-pointer ${
                    docType === t
                      ? 'bg-olive-900 border-olive-900 text-ivory'
                      : 'bg-white border-gold-500/45 text-olive-900'
                  }`}
                >
                  {t === 'invoice' ? 'Factura / Recibo' : 'Cotización'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-client">Cliente</Label>
                <Input
                  id="doc-client"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-phone">WhatsApp (con código de país, ej. +1704...)</Label>
                <Input
                  id="doc-phone"
                  placeholder="+17043095428"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Conceptos</Label>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [...prev, { description: '', qty: 1, unit_price: 100 }])
                  }
                  className="text-xs font-semibold text-gold-700 hover:underline cursor-pointer"
                >
                  + Agregar ítem
                </button>
              </div>
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <Input
                    className="col-span-6 h-10"
                    placeholder="Descripción"
                    value={item.description}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                      )
                    }
                  />
                  <Input
                    type="number"
                    min={1}
                    className="col-span-2 h-10"
                    value={item.qty}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, qty: Number(e.target.value) } : it))
                      )
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    className="col-span-3 h-10"
                    value={item.unit_price}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it, i) =>
                          i === idx ? { ...it, unit_price: Number(e.target.value) } : it
                        )
                      )
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="col-span-1 px-0 text-destructive"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Método de pago</Label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as BillingPaymentMethod)}
                  className="flex h-11 w-full rounded-lg border border-gold-500/45 bg-white px-3 text-sm"
                >
                  <option value="zelle">Zelle</option>
                  <option value="cash">Efectivo</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-disc">Descuento (USD)</Label>
                <Input
                  id="doc-disc"
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-gold-500/45 bg-cream p-3.5 text-sm tabular-nums">
              <span>Total a emitir</span>
              <strong className="text-xl text-olive-900">{formatCurrency(total)}</strong>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Emitir Documento</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Vista Imprimible / PDF */}
      <Dialog open={Boolean(previewDoc)} onOpenChange={(o) => (!o ? setPreviewDoc(null) : undefined)}>
        <DialogContent className="max-w-lg print-sheet">
          {previewDoc ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between border-b border-gold-500/45 pb-4">
                <div>
                  <img src="/assets/logo-oliva.webp" alt={siteConfig.name} className="h-12 w-auto" />
                  <p className="mt-1 text-xs text-olive-600">{siteConfig.phones.primary}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                    {previewDoc.doc_type === 'invoice' ? 'Recibo / Factura' : 'Cotización'}
                  </p>
                  <p className="font-bold text-olive-900 tabular-nums">{previewDoc.doc_number}</p>
                  <p className="text-xs text-olive-600">
                    {formatDisplayDate(previewDoc.created_at.slice(0, 10))}
                  </p>
                </div>
              </div>

              <div className="text-sm">
                <p className="text-olive-600 text-xs uppercase font-semibold">Cliente</p>
                <p className="font-semibold text-olive-900">{previewDoc.client_name}</p>
                {previewDoc.client_phone ? (
                  <p className="text-xs text-olive-600">{previewDoc.client_phone}</p>
                ) : null}
              </div>

              <div className="divide-y divide-gold-500/30 border-y border-gold-500/40 text-sm">
                {previewDoc.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2.5">
                    <span>
                      {item.qty}x {item.description}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(item.qty * item.unit_price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-sm tabular-nums text-right">
                <p className="text-olive-600">Subtotal: {formatCurrency(previewDoc.subtotal)}</p>
                {previewDoc.discount > 0 ? (
                  <p className="text-olive-600">Descuento: -{formatCurrency(previewDoc.discount)}</p>
                ) : null}
                <p className="text-lg font-bold text-olive-900">
                  Total: {formatCurrency(previewDoc.total)}
                </p>
                <p className="text-xs text-gold-700 font-semibold">
                  Método de pago: {previewDoc.payment_method === 'zelle' ? 'Zelle' : 'Efectivo'}
                </p>
              </div>

              <div className="flex justify-end gap-2 no-print">
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" /> Imprimir / PDF
                </Button>
                <Button asChild>
                  <a href={getBillingUrl(previewDoc)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppGlyph className="h-4 w-4" /> Enviar por WhatsApp
                  </a>
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
