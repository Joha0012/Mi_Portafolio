/**
 * Servicio de Proyectos
 * CRUD completo para la tabla `proyectos` en Supabase.
 */

import { supabase } from '../lib/supabase';

// ─── Tipos ──────────────────────────────────────────────────────────────────

export interface Proyecto {
  id: string;
  titulo: string;
  descripcion: string;
  imagen_url: string | null;
  enlace_url: string | null;
  repositorio: string | null;
  tecnologias: string[];
  estado: 'publicado' | 'borrador';
  destacado: boolean;
  orden: number;
  created_at: string;
  updated_at: string;
}

export type ProyectoInput = Omit<Proyecto, 'id' | 'created_at' | 'updated_at'>;

// ─── Funciones CRUD ──────────────────────────────────────────────────────────

/** Obtiene todos los proyectos (admin: todos | público: solo publicados) */
export async function getProyectos(soloPublicados = false): Promise<Proyecto[]> {
  let query = supabase
    .from('proyectos')
    .select('*')
    .order('orden', { ascending: true });

  if (soloPublicados) {
    query = query.eq('estado', 'publicado');
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

/** Obtiene un proyecto por ID */
export async function getProyecto(id: string): Promise<Proyecto | null> {
  const { data, error } = await supabase
    .from('proyectos')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/** Crea un nuevo proyecto */
export async function crearProyecto(proyecto: ProyectoInput): Promise<Proyecto> {
  const { data, error } = await supabase
    .from('proyectos')
    .insert(proyecto)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Actualiza un proyecto existente */
export async function actualizarProyecto(id: string, cambios: Partial<ProyectoInput>): Promise<Proyecto> {
  const { data, error } = await supabase
    .from('proyectos')
    .update(cambios)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Elimina un proyecto por ID */
export async function eliminarProyecto(id: string): Promise<void> {
  const { error } = await supabase
    .from('proyectos')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
