/**
 * Servicio de Habilidades
 * CRUD completo para la tabla `habilidades` en Supabase.
 */

import { supabase } from '../lib/supabase';

// ─── Tipos ──────────────────────────────────────────────────────────────────

export type CategoriaHabilidad = 'lenguaje' | 'framework' | 'herramienta' | 'diseno' | 'ia';

export interface Habilidad {
  id: string;
  nombre: string;
  categoria: CategoriaHabilidad;
  porcentaje: number;
  icono: string | null;
  orden: number;
  created_at: string;
}

export type HabilidadInput = Omit<Habilidad, 'id' | 'created_at'>;

// ─── Funciones CRUD ──────────────────────────────────────────────────────────

/** Obtiene todas las habilidades ordenadas */
export async function getHabilidades(): Promise<Habilidad[]> {
  const { data, error } = await supabase
    .from('habilidades')
    .select('*')
    .order('orden', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Obtiene habilidades agrupadas por categoría */
export async function getHabilidadesPorCategoria(): Promise<Record<CategoriaHabilidad, Habilidad[]>> {
  const habilidades = await getHabilidades();

  return habilidades.reduce((acc, h) => {
    if (!acc[h.categoria]) acc[h.categoria] = [];
    acc[h.categoria].push(h);
    return acc;
  }, {} as Record<CategoriaHabilidad, Habilidad[]>);
}

/** Crea una nueva habilidad */
export async function crearHabilidad(habilidad: HabilidadInput): Promise<Habilidad> {
  const { data, error } = await supabase
    .from('habilidades')
    .insert(habilidad)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Actualiza una habilidad existente */
export async function actualizarHabilidad(id: string, cambios: Partial<HabilidadInput>): Promise<Habilidad> {
  const { data, error } = await supabase
    .from('habilidades')
    .update(cambios)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Elimina una habilidad por ID */
export async function eliminarHabilidad(id: string): Promise<void> {
  const { error } = await supabase
    .from('habilidades')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
