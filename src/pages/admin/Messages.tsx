/**
 * Admin Messages - Bandeja de mensajes de contacto
 * Lista los mensajes enviados desde el formulario público.
 * Permite marcarlos como leídos.
 */

import { useState, useEffect } from 'react';
import { Mail, MailOpen, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { MensajeContacto, getMensajes, marcarLeido } from '../../services/mensajes';

export default function AdminMessages() {
  const [mensajes, setMensajes]       = useState<MensajeContacto[]>([]);
  const [cargando, setCargando]       = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [expandido, setExpandido]     = useState<string | null>(null);

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    try {
      setCargando(true);
      setError(null);
      setMensajes(await getMensajes());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cargar mensajes');
    } finally {
      setCargando(false);
    }
  }

  async function handleLeer(id: string) {
    try {
      await marcarLeido(id);
      setMensajes(prev => prev.map(m => m.id === id ? { ...m, leido: true } : m));
    } catch { /* silencioso */ }
  }

  const noLeidos = mensajes.filter(m => !m.leido).length;

  // Formatear fecha legible
  function formatFecha(iso: string) {
    return new Date(iso).toLocaleDateString('es-ES', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  return (
    <div>
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/5 pb-6">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">
            Mensajes de Contacto
            {noLeidos > 0 && (
              <span className="ml-3 bg-primary text-on-primary text-[1.2rem] font-bold px-2.5 py-0.5 rounded-full">
                {noLeidos} nuevo{noLeidos > 1 ? 's' : ''}
              </span>
            )}
          </h2>
          <p className="font-body-md text-[1.6rem] text-on-surface-variant">
            Mensajes recibidos desde el formulario de contacto del portafolio.
          </p>
        </div>
        <button
          onClick={cargar}
          className="flex items-center gap-2 px-5 py-3 bg-surface-container border border-white/10 text-on-surface-variant hover:text-primary hover:border-primary/30 rounded-xl font-label-md text-[1.4rem] transition-colors cursor-pointer"
        >
          <RefreshCw size={18} className={cargando ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4 mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <p className="font-body-md text-[1.4rem]">{error}</p>
        </div>
      )}

      {/* Lista */}
      {cargando ? (
        <div className="flex justify-center py-24"><Loader2 size={36} className="animate-spin text-primary" /></div>
      ) : mensajes.length === 0 ? (
        <div className="text-center py-24 glass-panel rounded-2xl">
          <Mail size={48} className="mx-auto mb-4 text-on-surface-variant/40" />
          <p className="text-on-surface-variant font-body-md text-[1.6rem]">No hay mensajes todavía.</p>
          <p className="text-on-surface-variant/60 text-[1.4rem] mt-2">Los mensajes del formulario de contacto aparecerán aquí.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {mensajes.map(m => (
            <div
              key={m.id}
              className={`glass-panel rounded-xl overflow-hidden transition-all duration-300 cursor-pointer border ${
                m.leido ? 'border-white/5 opacity-70' : 'border-primary/20 hover:border-primary/40'
              }`}
              onClick={() => {
                setExpandido(prev => prev === m.id ? null : m.id);
                if (!m.leido) handleLeer(m.id);
              }}
            >
              {/* Fila resumen */}
              <div className="flex items-center gap-4 p-6">
                <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  m.leido ? 'bg-surface-container text-on-surface-variant' : 'bg-primary/15 text-primary'
                }`}>
                  {m.leido ? <MailOpen size={20} /> : <Mail size={20} />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-headline-md text-[1.7rem] font-semibold text-on-surface truncate">{m.nombre}</span>
                    {!m.leido && (
                      <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    )}
                  </div>
                  <p className="text-on-surface-variant text-[1.3rem] truncate">
                    <span className="text-primary/70">{m.email}</span>
                    {m.asunto && <> · {m.asunto}</>}
                  </p>
                </div>

                <span className="shrink-0 text-on-surface-variant text-[1.2rem] font-code">
                  {formatFecha(m.created_at)}
                </span>
              </div>

              {/* Mensaje expandido */}
              {expandido === m.id && (
                <div className="px-6 pb-6 border-t border-white/5 pt-4">
                  {m.asunto && (
                    <p className="font-label-md text-[1.4rem] text-on-surface-variant mb-3">
                      Asunto: <span className="text-on-surface font-semibold">{m.asunto}</span>
                    </p>
                  )}
                  <p className="font-body-md text-[1.5rem] text-on-surface leading-relaxed whitespace-pre-wrap">
                    {m.mensaje}
                  </p>
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-4">
                    <a
                      href={`mailto:${m.email}?subject=Re: ${m.asunto ?? 'Tu mensaje'}`}
                      onClick={e => e.stopPropagation()}
                      className="btn-primary py-2 px-5 text-[1.3rem] rounded-lg inline-flex items-center gap-2"
                    >
                      <Mail size={16} /> Responder
                    </a>
                    <span className="text-on-surface-variant text-[1.2rem]">{m.email}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
