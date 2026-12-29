// Fecha y hora: 2026-12-29 08:56:07-04:00
import { useEffect, useState } from 'react';
import { Loader2, Mail, MessageCircle, Send, Users } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { SeoHead } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { subscribersService } from '@/services/subscribers.service';
import type { Subscriber } from '@/types/domain';

function formatCaracasDate(iso: string) {
  return new Intl.DateTimeFormat('es-VE', {
    timeZone: 'America/Caracas',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export default function SubscribersAdminPage() {
  const [items, setItems] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('Novedades y Promociones — Oliva Luxury Massage');
  const [message, setMessage] = useState(
    '¡Hola! Te compartimos nuestras promociones y disponibilidad especial de esta semana en Oliva Luxury Massage.'
  );
  const { toast } = useToast();
  const { getGeneralUrl } = useWhatsApp();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await subscribersService.listAll();
        setItems(res.items);
      } catch (err) {
        toast({
          kind: 'error',
          title: 'Error al cargar suscriptores',
          description: err instanceof Error ? err.message : 'Intenta nuevamente.',
        });
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const buildMailto = (emails: string[]) => {
    const bcc = emails.join(',');
    return `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  };

  return (
    <AdminLayout>
      <SeoHead title="Suscriptores | Admin" description="Gestión de suscriptores y envío de información" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-olive-900">Suscriptores</h1>
            <p className="text-sm text-muted-foreground">
              Correos registrados en Novedades y Promociones.
            </p>
          </div>
          <Badge variant="outline" className="gap-1.5 text-xs">
            <Users className="h-3.5 w-3.5" /> Total: {items.length}
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Send className="h-4 w-4 text-gold-600" /> Enviar información a suscriptores
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sub-subject">Asunto del correo</Label>
              <Input
                id="sub-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sub-message">Mensaje</Label>
              <Textarea
                id="sub-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                disabled={items.length === 0}
              >
                <a href={buildMailto(items.map((i) => i.email))}>
                  <Mail className="h-4 w-4 mr-1.5" />
                  Enviar Email a todos ({items.length})
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={getGeneralUrl(message)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 mr-1.5" />
                  Abrir mensaje en WhatsApp
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No hay suscriptores registrados aún.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="p-4">Correo electrónico</th>
                    <th className="p-4">Fecha de suscripción</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((sub) => (
                    <tr key={sub.id} className="border-b border-border/40">
                      <td className="p-4 font-medium text-olive-900">{sub.email}</td>
                      <td className="p-4 text-xs text-muted-foreground">
                        {formatCaracasDate(sub.created_at)}
                      </td>
                      <td className="p-4 text-right">
                        <Button asChild size="sm" variant="outline">
                          <a href={buildMailto([sub.email])}>
                            <Mail className="h-3.5 w-3.5 mr-1" /> Enviar Email
                          </a>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
