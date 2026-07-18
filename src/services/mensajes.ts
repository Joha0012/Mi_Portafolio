/**
 * Servicio de Mensajes de Contacto
 * Guarda mensajes del formulario público y permite leerlos desde el admin.
 */

import { supabase } from '../lib/supabase';

// ─── Tipos ──────────────────────────────────────────────────────────────────

export interface MensajeContacto {
  id: string;
  nombre: string;
  email: string;
  asunto: string | null;
  mensaje: string;
  leido: boolean;
  created_at: string;
}

export interface MensajeInput {
  nombre: string;
  email: string;
  asunto?: string;
  mensaje: string;
}

// ─── Funciones ────────────────────────────────────────────────────────────────

/** Envía un mensaje de contacto (acceso anónimo) */
export async function enviarMensaje(datos: MensajeInput): Promise<void> {
  const { error } = await supabase
    .from('mensajes_contacto')
    .insert(datos);

  if (error) throw error;
}

/** Obtiene todos los mensajes (solo admin autenticado) */
export async function getMensajes(): Promise<MensajeContacto[]> {
  const { data, error } = await supabase
    .from('mensajes_contacto')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/** Marca un mensaje como leído */
export async function marcarLeido(id: string): Promise<void> {
  const { error } = await supabase
    .from('mensajes_contacto')
    .update({ leido: true })
    .eq('id', id);

  if (error) throw error;
}
