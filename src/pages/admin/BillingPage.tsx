// Fecha y hora: 2026-12-19 23:24:00-04:00
import { useEffect, useState } from 'react';
import { ArrowRightLeft, FileText, Plus, Printer, Receipt, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { WhatsAppGlyph } from '@/components/shared/OliveOrnament';
import { PinConfirmDialog } from '@/components/shared/PinConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { useBilling } from '@/hooks/useBilling';
import { useServices } from '@/hooks/useServices';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import {
  COUNTRY_CODES,
  formatCurrency,
  formatDisplayDate,
  formatPhoneWithCountryCode,
} from '@/lib/utils';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { BillingPaymentMethod, DocumentType, InvoiceItem, QuoteInvoice } from '@/types/domain';

export default function BillingPage() {
  const { docs, createDoc, updateStatus, removeDoc } = useBilling();
  const { services } = useServices();
  const { settings, fetchSettings } = useSettingsStore();
  const { getBillingUrl } = useWhatsApp();
  const { toast } = useToast();

  useEffect(() => {
    void fetchSettings();
  }, [fetchSettings]);

  const [tab, setTab] = useState<'all' | 'invoice' | 'quote'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<QuoteInvoice | null>(null);
  const [pinTarget, setPinTarget] = useState<QuoteInvoice | null>(null);

  const [docType, setDocType] = useState<DocumentType>('invoice');
  const [clientName, setClientName] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [clientPhoneLocal, setClientPhoneLocal] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<BillingPaymentMethod>('zelle');
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([]);

  const subtotal = items.reduce((acc, i) => acc + i.qty * i.unit_price, 0);
  const total = Math.max(0, subtotal - discount);

  const filteredDocs = tab === 'all' ? docs : docs.filter((d) => d.doc_type === tab);
  const totalPaid = docs
    .filter((d) => d.doc_type === 'invoice' && d.status === 'paid')
    .reduce((acc, d) => acc + d.total, 0);
  const openQuotes = docs.filter((d) => d.doc_type === 'quote').length;

  const openNew = (type: DocumentType) => {
    setDocType(type);
    setClientName('');
    setCountryCode('+1');
    setClientPhoneLocal('');
    setDiscount(0);
    setNotes('');
    setValidUntil('');
    setItems([]);
    setCreateOpen(true);
  };

  const addServicePreset = (value: string) => {
    if (!value) return;
    const [srvId, durIdxRaw] = value.split('::');
    const srv = services.find((s) => s.id === srvId);
    const dur = srv?.durations[Number(durIdxRaw)];
    if (!srv || !dur) return;
    setItems((prev) => [
      ...prev,
      {
        description: `${srv.title} (${dur.minutes} min)`,
        qty: 1,
        unit_price: dur.price,
      },
    ]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || items.length === 0) {
      toast({
        kind: 'error',
        title: 'Completa el documento',
        description: 'Ingresa el nombre del cliente y selecciona al menos un servicio.',
      });
      return;
    }
    const fullPhone = clientPhoneLocal.trim()
      ? formatPhoneWithCountryCode(countryCode, clientPhoneLocal)
      : undefined;
    const saved = await createDoc({
      doc_type: docType,
      client_name: clientName,
      client_phone: fullPhone,
      items: items.filter((i) => i.description.trim() && i.qty > 0),
      discount,
      payment_method: paymentMethod,
      status: docType === 'invoice' ? 'paid' : 'sent',
      notes,
      valid_until: docType === 'quote' ? validUntil || null : null,
    });
    toast({ kind: 'success', title: `${saved.doc_number} emitido` });
    setCreateOpen(false);
    setPreviewDoc(saved);
  };

  const handleConvertQuote = async (quote: QuoteInvoice) => {
    const converted = await createDoc({
      doc_type: 'invoice',
      client_name: quote.client_name,
      client_phone: quote.client_phone || undefined,
      items: quote.items,
      discount: quote.discount,
      payment_method: quote.payment_method,
      status: 'paid',
      notes: quote.notes ? `Desde ${quote.doc_number}. ${quote.notes}` : `Generada desde ${quote.doc_number}`,
    });
    toast({
      kind: 'success',
      title: `Factura ${converted.doc_number} creada`,
      description: `Convertida desde la cotización ${quote.doc_number}.`,
    });
    setPreviewDoc(converted);
  };

  return (
    <AdminLayout>
      <SeoHead
        title="Cotizaciones y Facturación | Oliva Admin"
        description="Emite cotizaciones, facturas secuenciales y PDF profesional."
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
              Numeración secuencial (`FAC-0001` / `COT-0001`), PDF formal y WhatsApp amigable.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => openNew('quote')}>
              <FileText className="h-4 w-4" /> Nueva Cotización
            </Button>
            <Button onClick={() => openNew('invoice')}>
              <Plus className="h-4 w-4" /> Nueva Factura
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="luxury-card p-4">
            <p className="text-xs font-medium text-olive-600">Facturas Cobradas</p>
            <p className="mt-1 text-2xl font-bold text-olive-900 tabular-nums">
              {formatCurrency(totalPaid)}
            </p>
          </div>
          <div className="luxury-card p-4">
            <p className="text-xs font-medium text-olive-600">Cotizaciones Activas</p>
            <p className="mt-1 text-2xl font-bold text-olive-900 tabular-nums">{openQuotes}</p>
          </div>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as 'all' | 'invoice' | 'quote')}>
          <TabsList>
            <TabsTrigger value="all">Todas ({docs.length})</TabsTrigger>
            <TabsTrigger value="invoice">Facturas</TabsTrigger>
            <TabsTrigger value="quote">Cotizaciones</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-3">
          {filteredDocs.length === 0 ? (
            <div className="luxury-card p-8 text-center text-sm text-olive-600">
              No hay documentos registrados en esta vista.
            </div>
          ) : (
            filteredDocs.map((doc) => (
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
                      {doc.client_phone ? ` · ${doc.client_phone}` : ''}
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
                  {doc.doc_type === 'quote' ? (
                    <Button size="sm" variant="olive" onClick={() => void handleConvertQuote(doc)}>
                      <ArrowRightLeft className="h-3.5 w-3.5" /> Facturar
                    </Button>
                  ) : null}
                  {doc.doc_type === 'invoice' && doc.status !== 'paid' ? (
                    <Button
                      size="sm"
                      variant="olive"
                      onClick={() => void updateStatus(doc.id, 'paid')}
                    >
                      <Receipt className="h-3.5 w-3.5" /> Marcar Pagada
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-destructive"
                    title="Requiere PIN de seguridad"
                    onClick={() => setPinTarget(doc)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* Modal Crear Factura / Cotización */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg no-print">
          <DialogHeader>
            <DialogTitle>
              {docType === 'invoice' ? 'Emitir Nueva Factura' : 'Crear Nueva Cotización'}
            </DialogTitle>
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

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-client">Nombre completo del cliente</Label>
                <Input
                  id="doc-client"
                  required
                  placeholder="Ej. Sofía Martínez"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-phone">WhatsApp (con código de país)</Label>
                <div className="flex gap-1.5">
                  <select
                    aria-label="Código de país"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="h-11 w-[112px] shrink-0 rounded-lg border border-gold-500/45 bg-white px-2 text-xs font-semibold text-olive-900"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <Input
                    id="doc-phone"
                    placeholder="7043095428"
                    value={clientPhoneLocal}
                    onChange={(e) => setClientPhoneLocal(e.target.value)}
                  />
                </div>
                <p className="text-[11px] text-olive-600">
                  Recomendamos guardar siempre los datos completos del cliente con código de país.
                </p>
              </div>
            </div>

            {/* Selector rápido de servicios del catálogo */}
            <div className="space-y-1.5">
              <Label htmlFor="doc-service-picker">Agregar servicio del catálogo</Label>
              <select
                id="doc-service-picker"
                defaultValue=""
                onChange={(e) => {
                  addServicePreset(e.target.value);
                  e.target.value = '';
                }}
                className="flex h-11 w-full rounded-lg border border-gold-500/60 bg-gold-50 px-3 text-sm font-medium text-olive-900"
              >
                <option value="">+ Selecciona un servicio para agregarlo...</option>
                {services.map((srv) =>
                  srv.durations.map((dur, idx) => (
                    <option key={`${srv.id}-${idx}`} value={`${srv.id}::${idx}`}>
                      {srv.title} — {dur.minutes} min ({formatCurrency(dur.price)})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Conceptos editables</Label>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [...prev, { description: '', qty: 1, unit_price: 0 }])
                  }
                  className="text-xs font-semibold text-gold-700 hover:underline cursor-pointer"
                >
                  + Ítem manual
                </button>
              </div>

              {items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gold-500/45 bg-cream/50 p-3 text-center text-xs text-olive-600">
                  Elige un servicio arriba para añadirlo y luego puedes ajustar descripción, cantidad o precio.
                </p>
              ) : (
                items.map((item, idx) => (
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
                ))
              )}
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

            {docType === 'quote' ? (
              <div className="space-y-1.5">
                <Label htmlFor="doc-valid">Válida hasta (opcional)</Label>
                <Input
                  id="doc-valid"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                />
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="doc-notes">Notas / Observaciones (opcional)</Label>
              <Textarea
                id="doc-notes"
                className="min-h-[64px]"
                placeholder="Ej. Incluye aromaterapia y compresas herbales."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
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

      {/* Vista Previa / Factura PDF Formal */}
      <Dialog open={Boolean(previewDoc)} onOpenChange={(o) => (!o ? setPreviewDoc(null) : undefined)}>
        <DialogContent className="max-w-2xl bg-white print-sheet">
          {previewDoc ? (
            <div className="space-y-6 p-1 sm:p-4 text-olive-900">
              {/* Membrete Formal */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b-2 border-olive-900 pb-5">
                <div className="space-y-1">
                  <img
                    src="/assets/logo-oliva.webp"
                    alt={settings.business_name}
                    className="h-14 w-auto object-contain"
                  />
                  <p className="text-xs font-medium text-olive-600">{settings.tagline}</p>
                  <p className="text-xs text-olive-600">
                    Tel: {settings.phone_primary} / {settings.phone_secondary}
                  </p>
                  <p className="text-xs text-olive-600">{settings.email}</p>
                  {settings.address ? (
                    <p className="text-xs text-olive-600">{settings.address}</p>
                  ) : null}
                </div>
                <div className="sm:text-right space-y-1">
                  <p className="font-serif text-2xl sm:text-3xl font-bold tracking-wide text-olive-900 uppercase">
                    {previewDoc.doc_type === 'invoice' ? 'FACTURA' : 'COTIZACIÓN'}
                  </p>
                  <p className="text-sm font-bold text-gold-700 tabular-nums">
                    N° {previewDoc.doc_number}
                  </p>
                  <p className="text-xs text-olive-600">
                    Fecha: {formatDisplayDate(previewDoc.created_at.slice(0, 10))}
                  </p>
                  {previewDoc.valid_until ? (
                    <p className="text-xs text-olive-600">
                      Válida hasta: {formatDisplayDate(previewDoc.valid_until)}
                    </p>
                  ) : null}
                  <div className="pt-1">
                    <Badge variant={previewDoc.status === 'paid' ? 'confirmed' : 'pending'}>
                      {previewDoc.status === 'paid'
                        ? 'PAGADA'
                        : previewDoc.status === 'sent'
                        ? 'ENVIADA'
                        : 'BORRADOR'}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Bloque Cliente */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-gold-500/40 bg-ivory/60 p-4 text-sm">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-gold-700">
                    {previewDoc.doc_type === 'invoice' ? 'Facturado a' : 'Cotizado para'}
                  </p>
                  <p className="mt-0.5 font-semibold text-olive-900">{previewDoc.client_name}</p>
                  {previewDoc.client_phone ? (
                    <p className="text-xs text-olive-600">WhatsApp: {previewDoc.client_phone}</p>
                  ) : null}
                </div>
                <div className="sm:text-right">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-gold-700">
                    Método de Pago
                  </p>
                  <p className="mt-0.5 font-semibold text-olive-900">
                    {previewDoc.payment_method === 'zelle' ? 'Zelle' : 'Efectivo (Cash)'}
                  </p>
                  <p className="text-xs text-olive-600">{settings.schedule_hours}</p>
                </div>
              </div>

              {/* Tabla Formal de Conceptos */}
              <div className="overflow-hidden rounded-xl border border-olive-900/20">
                <table className="w-full text-left text-sm">
                  <thead className="bg-olive-900 text-ivory text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Descripción del Servicio</th>
                      <th className="px-3 py-2.5 font-semibold text-center w-16">Cant.</th>
                      <th className="px-3 py-2.5 font-semibold text-right w-28">Precio Unit.</th>
                      <th className="px-4 py-2.5 font-semibold text-right w-28">Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-500/25">
                    {previewDoc.items.map((item, idx) => (
                      <tr key={idx} className={idx % 2 === 1 ? 'bg-ivory/40' : 'bg-white'}>
                        <td className="px-4 py-3 font-medium text-olive-900">{item.description}</td>
                        <td className="px-3 py-3 text-center tabular-nums">{item.qty}</td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {formatCurrency(item.unit_price)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">
                          {formatCurrency(item.qty * item.unit_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totales */}
              <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
                <div className="max-w-xs text-xs text-olive-600 space-y-1">
                  {previewDoc.notes ? (
                    <>
                      <p className="font-bold uppercase tracking-wider text-olive-900">Notas</p>
                      <p>{previewDoc.notes}</p>
                    </>
                  ) : (
                    <p>Gracias por confiar en {settings.business_name}. Atención exclusivamente con cita previa.</p>
                  )}
                </div>

                <div className="w-full sm:w-64 space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-olive-600">
                    <span>Subtotal</span>
                    <span>{formatCurrency(previewDoc.subtotal)}</span>
                  </div>
                  {previewDoc.discount > 0 ? (
                    <div className="flex justify-between text-olive-600">
                      <span>Descuento</span>
                      <span>-{formatCurrency(previewDoc.discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between border-t-2 border-olive-900 pt-2 text-lg font-bold text-olive-900">
                    <span>TOTAL USD</span>
                    <span>{formatCurrency(previewDoc.total)}</span>
                  </div>
                </div>
              </div>

              {/* Pie de Factura */}
              <div className="border-t border-gold-500/35 pt-4 text-center text-[11px] text-olive-600">
                {settings.business_name} · {settings.instagram_handle} · TikTok {settings.tiktok_handle}
              </div>

              <div className="flex flex-wrap justify-end gap-2 no-print">
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" /> Imprimir / Guardar PDF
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

      {/* Diálogo PIN 13207 para Eliminar */}
      <PinConfirmDialog
        open={Boolean(pinTarget)}
        onOpenChange={(o) => (!o ? setPinTarget(null) : undefined)}
        expectedPin={settings.delete_pin}
        title={pinTarget ? `Eliminar ${pinTarget.doc_number}` : 'Eliminar documento'}
        description="Esta acción es permanente. Ingresa el PIN de seguridad de 5 dígitos."
        onConfirm={async () => {
          if (!pinTarget) return;
          await removeDoc(pinTarget.id);
          toast({
            kind: 'success',
            title: `${pinTarget.doc_number} eliminado`,
          });
          setPinTarget(null);
        }}
      />
    </AdminLayout>
  );
}
