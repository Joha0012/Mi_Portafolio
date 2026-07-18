/**
 * Admin Skills - Gestión de Habilidades
 * CRUD completo conectado a Supabase.
 * Muestra las habilidades agrupadas por categoría con barras de progreso.
 */

import { useState, useEffect, FormEvent } from 'react';
import { PlusCircle, Edit2, Trash2, X, Save, Loader2, AlertCircle } from 'lucide-react';
import {
  Habilidad, HabilidadInput, CategoriaHabilidad,
  getHabilidades, crearHabilidad, actualizarHabilidad, eliminarHabilidad
} from '../../services/habilidades';

// ─── Configuración de categorías ────────────────────────────────────────────

const CATEGORIAS: { value: CategoriaHabilidad; label: string; emoji: string }[] = [
  { value: 'lenguaje',    label: 'Lenguajes',     emoji: '💻' },
  { value: 'framework',  label: 'Frameworks',    emoji: '⚙️' },
  { value: 'herramienta',label: 'Herramientas',  emoji: '🛠️' },
  { value: 'diseno',     label: 'Diseño',        emoji: '🎨' },
  { value: 'ia',         label: 'IA',            emoji: '🤖' },
];

const FORM_VACIO: HabilidadInput = {
  nombre: '', categoria: 'lenguaje', porcentaje: 80, icono: '', orden: 0,
};

export default function AdminSkills() {
  const [lista, setLista]             = useState<Habilidad[]>([]);
  const [cargando, setCargando]       = useState(true);
  const [errorLista, setErrorLista]   = useState<string | null>(null);
  const [categActiva, setCategActiva] = useState<CategoriaHabilidad | 'todas'>('todas');

  // Modal
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando]         = useState<Habilidad | null>(null);
  const [form, setForm]                 = useState<HabilidadInput>(FORM_VACIO);
  const [guardando, setGuardando]       = useState(false);
  const [errorForm, setErrorForm]       = useState<string | null>(null);

  // Eliminación
  const [confirmId, setConfirmId]       = useState<string | null>(null);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    try {
      setCargando(true);
      setLista(await getHabilidades());
    } catch (e: unknown) {
      setErrorLista(e instanceof Error ? e.message : 'Error al cargar');
    } finally {
      setCargando(false);
    }
  }

  // Filtrado por categoría
  const listaFiltrada = categActiva === 'todas'
    ? lista
    : lista.filter(h => h.categoria === categActiva);

  function abrirCrear() {
    setEditando(null);
    setForm(FORM_VACIO);
    setErrorForm(null);
    setModalAbierto(true);
  }

  function abrirEditar(h: Habilidad) {
    setEditando(h);
    setForm({ nombre: h.nombre, categoria: h.categoria, porcentaje: h.porcentaje, icono: h.icono ?? '', orden: h.orden });
    setErrorForm(null);
    setModalAbierto(true);
  }

  async function handleGuardar(e: FormEvent) {
    e.preventDefault();
    setErrorForm(null);
    setGuardando(true);
    const datos = { ...form, icono: form.icono || null };
    try {
      if (editando) {
        const actualizado = await actualizarHabilidad(editando.id, datos);
        setLista(prev => prev.map(x => x.id === editando.id ? actualizado : x));
      } else {
        const nueva = await crearHabilidad(datos);
        setLista(prev => [...prev, nueva]);
      }
      setModalAbierto(false);
    } catch (e: unknown) {
      setErrorForm(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      setGuardando(false);
    }
  }

  async function handleEliminar(id: string) {
    setEliminandoId(id);
    try {
      await eliminarHabilidad(id);
      setLista(prev => prev.filter(x => x.id !== id));
      setConfirmId(null);
    } catch (e: unknown) {
      setErrorLista(e instanceof Error ? e.message : 'Error al eliminar');
    } finally {
      setEliminandoId(null);
    }
  }

  // Color de la barra por porcentaje
  function colorBarra(pct: number) {
    if (pct >= 85) return 'bg-primary';
    if (pct >= 70) return 'bg-secondary';
    return 'bg-primary/50';
  }

  return (
    <div>
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/5 pb-6">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Gestión de Habilidades</h2>
          <p className="font-body-md text-[1.6rem] text-on-surface-variant">
            Administra tus skills, porcentajes y categorías.
          </p>
        </div>
        <button onClick={abrirCrear} className="btn-primary flex items-center gap-2 fuchsia-glow">
          <PlusCircle size={20} /> Añadir Habilidad
        </button>
      </div>

      {/* Error */}
      {errorLista && (
        <div className="flex items-center gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4 mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <p className="font-body-md text-[1.4rem]">{errorLista}</p>
        </div>
      )}

      {/* Filtros de categoría */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setCategActiva('todas')}
          className={`px-4 py-2 rounded-lg font-label-md text-[1.3rem] transition-colors cursor-pointer border ${
            categActiva === 'todas'
              ? 'bg-primary/15 border-primary/40 text-primary'
              : 'bg-surface-container-low border-white/5 text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Todas ({lista.length})
        </button>
        {CATEGORIAS.map(cat => {
          const count = lista.filter(h => h.categoria === cat.value).length;
          return (
            <button
              key={cat.value}
              onClick={() => setCategActiva(cat.value)}
              className={`px-4 py-2 rounded-lg font-label-md text-[1.3rem] transition-colors cursor-pointer border ${
                categActiva === cat.value
                  ? 'bg-primary/15 border-primary/40 text-primary'
                  : 'bg-surface-container-low border-white/5 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {cat.emoji} {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Lista de habilidades */}
      {cargando ? (
        <div className="flex justify-center py-24"><Loader2 size={36} className="animate-spin text-primary" /></div>
      ) : listaFiltrada.length === 0 ? (
        <div className="text-center py-24 text-on-surface-variant text-[1.6rem]">No hay habilidades. ¡Crea la primera!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {listaFiltrada.map(h => {
            const cat = CATEGORIAS.find(c => c.value === h.categoria);
            return (
              <div key={h.id} className="glass-panel rounded-xl p-6 group hover:border-primary/30 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[2rem]">{cat?.emoji ?? '💡'}</span>
                    <div>
                      <h3 className="font-headline-md text-[1.8rem] font-semibold text-on-surface">{h.nombre}</h3>
                      <span className="font-label-md text-[1.2rem] text-on-surface-variant">{cat?.label ?? h.categoria}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-code text-[1.6rem] font-bold text-primary">{h.porcentaje}%</span>
                    <button
                      onClick={() => abrirEditar(h)}
                      className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                    >
                      <Edit2 size={16} />
                    </button>
                    {confirmId === h.id ? (
                      <>
                        <button onClick={() => handleEliminar(h.id)} disabled={eliminandoId === h.id}
                          className="p-2 text-error hover:bg-error/10 rounded transition-colors cursor-pointer">
                          {eliminandoId === h.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                        </button>
                        <button onClick={() => setConfirmId(null)} className="p-2 text-on-surface-variant hover:bg-white/5 rounded transition-colors cursor-pointer">
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setConfirmId(h.id)}
                        className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${colorBarra(h.porcentaje)}`}
                    style={{ width: `${h.porcentaje}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══ MODAL ══ */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl w-full max-w-[50rem] border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between p-8 border-b border-white/5">
              <h3 className="font-headline-md text-[2.4rem] font-bold text-on-surface">
                {editando ? 'Editar Habilidad' : 'Nueva Habilidad'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleGuardar} className="p-8 space-y-6">
              {errorForm && (
                <div className="flex items-center gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4">
                  <AlertCircle size={18} /> <p className="font-body-md text-[1.4rem]">{errorForm}</p>
                </div>
              )}

              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Nombre *</label>
                <input required value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                  className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem]" placeholder="Ej: React, Python..." />
              </div>

              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Categoría</label>
                <select value={form.categoria} onChange={e => setForm(f => ({ ...f, categoria: e.target.value as CategoriaHabilidad }))}
                  className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem]">
                  {CATEGORIAS.map(c => (
                    <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">
                  Nivel: <span className="text-primary font-bold">{form.porcentaje}%</span>
                </label>
                <input type="range" min={10} max={100} step={5}
                  value={form.porcentaje}
                  onChange={e => setForm(f => ({ ...f, porcentaje: Number(e.target.value) }))}
                  className="w-full accent-primary cursor-pointer h-2 rounded-full" />
                <div className="flex justify-between text-[1.2rem] text-on-surface-variant mt-1">
                  <span>Básico</span><span>Intermedio</span><span>Experto</span>
                </div>
                {/* Preview de la barra */}
                <div className="mt-3 h-2 bg-surface-container-high rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${colorBarra(form.porcentaje)}`}
                    style={{ width: `${form.porcentaje}%` }} />
                </div>
              </div>

              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Orden</label>
                <input type="number" min={0} value={form.orden}
                  onChange={e => setForm(f => ({ ...f, orden: Number(e.target.value) }))}
                  className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem]" />
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button type="submit" disabled={guardando}
                  className="btn-primary flex-1 py-4 flex items-center justify-center gap-2 rounded-xl disabled:opacity-50">
                  {guardando ? <><Loader2 size={20} className="animate-spin" /> Guardando...</> : <><Save size={20} /> {editando ? 'Guardar cambios' : 'Crear'}</>}
                </button>
                <button type="button" onClick={() => setModalAbierto(false)}
                  className="flex-1 py-4 rounded-xl border border-outline text-on-surface hover:bg-surface-variant transition-colors cursor-pointer text-[1.5rem]">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
