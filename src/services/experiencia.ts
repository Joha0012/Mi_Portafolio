/**
 * Servicio de Experiencia Laboral
 * CRUD completo para la tabla `experiencia` en Supabase.
 */

import { supabase } from '../lib/supabase';

// ─── Tipos ──────────────────────────────────────────────────────────────────

export interface Experiencia {
  id: string;
  puesto: string;
  empresa: string;
  fecha_inicio: string;
  fecha_fin: string;
  descripcion: string;
  tecnologias: string[];
  es_trabajo_actual: boolean;
  orden: number;
  created_at: string;
}

export type ExperienciaInput = Omit<Experiencia, 'id' | 'created_at'>;

// ─── Funciones CRUD ──────────────────────────────────────────────────────────

/** Obtiene toda la experiencia laboral ordenada por fecha */
export async function getExperiencia(): Promise<Experiencia[]> {
  const { data, error } = await supabase
    .from('experiencia')
    .select('*')
    .order('orden', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Crea un nuevo registro de experiencia */
export async function crearExperiencia(exp: ExperienciaInput): Promise<Experiencia> {
  const { data, error } = await supabase
    .from('experiencia')
    .insert(exp)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Actualiza un registro de experiencia */
export async function actualizarExperiencia(id: string, cambios: Partial<ExperienciaInput>): Promise<Experiencia> {
  const { data, error } = await supabase
    .from('experiencia')
    .update(cambios)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Elimina un registro de experiencia */
export async function eliminarExperiencia(id: string): Promise<void> {
  const { error } = await supabase
    .from('experiencia')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
