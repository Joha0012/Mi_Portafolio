/**
 * Admin Projects - Gestión de Proyectos
 * CRUD completo conectado a Supabase.
 * Permite: listar, crear, editar y eliminar proyectos.
 */

import { useState, useEffect, FormEvent } from 'react';
import { PlusCircle, Edit2, Trash2, X, Save, Loader2, AlertCircle } from 'lucide-react';
import {
  Proyecto, ProyectoInput,
  getProyectos, crearProyecto, actualizarProyecto, eliminarProyecto
} from '../../services/proyectos';

// ─── Valor por defecto del formulario ──────────────────────────────────────

const FORM_VACIO: ProyectoInput = {
  titulo: '',
  descripcion: '',
  imagen_url: '',
  enlace_url: '',
  repositorio: '',
  tecnologias: [],
  estado: 'borrador',
  destacado: false,
  orden: 0,
};

export default function AdminProjects() {
  // ─── Estado principal ────────────────────────────────────────────────────
  const [proyectos, setProyectos]         = useState<Proyecto[]>([]);
  const [cargando, setCargando]           = useState(true);
  const [filtro, setFiltro]               = useState<'todos' | 'publicado' | 'borrador'>('todos');

  // Estado del modal formulario
  const [modalAbierto, setModalAbierto]   = useState(false);
  const [editando, setEditando]           = useState<Proyecto | null>(null);
  const [form, setForm]                   = useState<ProyectoInput>(FORM_VACIO);
  const [tecInput, setTecInput]           = useState('');
  const [guardando, setGuardando]         = useState(false);
  const [errorForm, setErrorForm]         = useState<string | null>(null);

  // Estado de eliminación
  const [eliminandoId, setEliminandoId]   = useState<string | null>(null);
  const [confirmId, setConfirmId]         = useState<string | null>(null);
  const [errorLista, setErrorLista]       = useState<string | null>(null);

  // ─── Cargar proyectos al montar ──────────────────────────────────────────
  useEffect(() => { cargarProyectos(); }, []);

  async function cargarProyectos() {
    try {
      setCargando(true);
      const data = await getProyectos(); // admin: obtiene todos
      setProyectos(data);
    } catch (e: unknown) {
      setErrorLista(e instanceof Error ? e.message : 'Error al cargar proyectos');
    } finally {
      setCargando(false);
    }
  }

  // ─── Filtrado local ───────────────────────────────────────────────────────
  const proyectosFiltrados = proyectos.filter(p =>
    filtro === 'todos' ? true : p.estado === filtro
  );

  // ─── Abrir modal para crear ───────────────────────────────────────────────
  function abrirCrear() {
    setEditando(null);
    setForm(FORM_VACIO);
    setTecInput('');
    setErrorForm(null);
    setModalAbierto(true);
  }

  // ─── Abrir modal para editar ──────────────────────────────────────────────
  function abrirEditar(p: Proyecto) {
    setEditando(p);
    setForm({
      titulo: p.titulo, descripcion: p.descripcion,
      imagen_url: p.imagen_url ?? '',
      enlace_url: p.enlace_url ?? '',
      repositorio: p.repositorio ?? '',
      tecnologias: p.tecnologias, estado: p.estado,
      destacado: p.destacado, orden: p.orden,
    });
    setTecInput('');
    setErrorForm(null);
    setModalAbierto(true);
  }

  // ─── Guardar (crear o actualizar) ─────────────────────────────────────────
  async function handleGuardar(e: FormEvent) {
    e.preventDefault();
    setErrorForm(null);
    setGuardando(true);

    // Limpiar campos opcionales vacíos
    const datos: ProyectoInput = {
      ...form,
      imagen_url: form.imagen_url || null,
      enlace_url: form.enlace_url || null,
      repositorio: form.repositorio || null,
    };

    try {
      if (editando) {
        const actualizado = await actualizarProyecto(editando.id, datos);
        setProyectos(prev => prev.map(p => p.id === editando.id ? actualizado : p));
      } else {
        const nuevo = await crearProyecto(datos);
        setProyectos(prev => [...prev, nuevo]);
      }
      setModalAbierto(false);
    } catch (e: unknown) {
      setErrorForm(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      setGuardando(false);
    }
  }

  // ─── Eliminar proyecto ────────────────────────────────────────────────────
  async function handleEliminar(id: string) {
    setEliminandoId(id);
    try {
      await eliminarProyecto(id);
      setProyectos(prev => prev.filter(p => p.id !== id));
      setConfirmId(null);
    } catch (e: unknown) {
      setErrorLista(e instanceof Error ? e.message : 'Error al eliminar');
    } finally {
      setEliminandoId(null);
    }
  }

  // ─── Gestión de tecnologías en el formulario ──────────────────────────────
  function agregarTecnologia() {
    const tec = tecInput.trim();
    if (tec && !form.tecnologias.includes(tec)) {
      setForm(f => ({ ...f, tecnologias: [...f.tecnologias, tec] }));
    }
    setTecInput('');
  }
  function quitarTecnologia(t: string) {
    setForm(f => ({ ...f, tecnologias: f.tecnologias.filter(x => x !== t) }));
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* ── Cabecera ────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/5 pb-6">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Gestión de Proyectos</h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl text-[1.6rem]">
            Administra los proyectos de tu portafolio. Añade, edita o cambia el estado de visibilidad.
          </p>
        </div>
        <button
          id="btn-nuevo-proyecto"
          onClick={abrirCrear}
          className="btn-primary flex items-center justify-center gap-2 fuchsia-glow"
        >
          <PlusCircle size={20} />
          Añadir Nuevo Proyecto
        </button>
      </div>

      {/* ── Error general ──────────────────────────────────────────────── */}
      {errorLista && (
        <div className="flex items-center gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4 mb-6">
          <AlertCircle size={20} className="shrink-0" />
          <p className="font-body-md text-[1.4rem]">{errorLista}</p>
        </div>
      )}

      {/* ── Filtros ────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex gap-2 bg-surface-container-low p-1 rounded-lg border border-white/5">
          {(['todos', 'publicado', 'borrador'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-4 py-1.5 rounded-md font-label-md text-label-md transition-colors cursor-pointer ${
                filtro === f
                  ? 'bg-surface-variant text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f === 'todos' ? 'Todos' : f === 'publicado' ? 'Publicados' : 'Borradores'}
              <span className="ml-2 text-[1.1rem] opacity-60">
                ({f === 'todos' ? proyectos.length : proyectos.filter(p => p.estado === f).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Grid de proyectos ──────────────────────────────────────────── */}
      {cargando ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 size={36} className="animate-spin text-primary" />
        </div>
      ) : proyectosFiltrados.length === 0 ? (
        <div className="text-center py-24 text-on-surface-variant font-body-md text-[1.6rem]">
          No hay proyectos{filtro !== 'todos' ? ` ${filtro}s` : ''}. ¡Crea el primero!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proyectosFiltrados.map((p) => (
            <article
              key={p.id}
              className="glass-panel rounded-xl overflow-hidden group flex flex-col relative transition-all duration-300 hover:border-primary/50"
            >
              {/* Imagen */}
              <div className="h-48 w-full relative overflow-hidden bg-surface-container-highest">
                {p.imagen_url ? (
                  <img
                    src={p.imagen_url}
                    alt={p.titulo}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=60'; }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-on-surface-variant/30">
                    <span className="font-headline-lg text-[4rem]">🖼️</span>
                  </div>
                )}

                {/* Badge de estado */}
                <div className={`absolute top-4 right-4 bg-background/80 backdrop-blur-sm border ${
                  p.estado === 'publicado'
                    ? 'border-secondary/30 text-secondary'
                    : 'border-outline-variant text-on-surface-variant'
                } px-3 py-1 rounded-full font-label-md text-[1.2rem] flex items-center gap-1.5`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${p.estado === 'publicado' ? 'bg-secondary shadow-[0_0_8px_#ffaaf3]' : 'bg-outline-variant'}`} />
                  {p.estado === 'publicado' ? 'Publicado' : 'Borrador'}
                </div>
              </div>

              {/* Contenido */}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex flex-wrap gap-2 mb-3">
                  {p.tecnologias.slice(0, 4).map(t => (
                    <span key={t} className="bg-surface-container-high border border-white/5 text-on-surface-variant font-code text-code px-2 py-0.5 rounded text-[1.2rem]">
                      {t}
                    </span>
                  ))}
                  {p.tecnologias.length > 4 && (
                    <span className="text-on-surface-variant text-[1.2rem]">+{p.tecnologias.length - 4}</span>
                  )}
                </div>

                <h3 className="font-headline-md text-[2.0rem] font-semibold text-on-surface mb-2 group-hover:text-primary transition-colors">
                  {p.titulo}
                </h3>
                <p className="font-body-md text-[1.4rem] text-on-surface-variant line-clamp-3 mb-6 flex-1">
                  {p.descripcion}
                </p>

                {/* Acciones */}
                <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5 mt-auto">
                  <button
                    onClick={() => abrirEditar(p)}
                    className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded transition-colors cursor-pointer"
                    title="Editar proyecto"
                  >
                    <Edit2 size={18} />
                  </button>

                  {/* Confirmar eliminación */}
                  {confirmId === p.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[1.2rem] text-on-surface-variant">¿Eliminar?</span>
                      <button
                        onClick={() => handleEliminar(p.id)}
                        disabled={eliminandoId === p.id}
                        className="p-2 text-error hover:bg-error/20 rounded transition-colors cursor-pointer"
                        title="Confirmar eliminación"
                      >
                        {eliminandoId === p.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                      </button>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="p-2 text-on-surface-variant hover:bg-white/5 rounded transition-colors cursor-pointer"
                        title="Cancelar"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmId(p.id)}
                      className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded transition-colors cursor-pointer"
                      title="Eliminar proyecto"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ══ MODAL: Formulario crear/editar ══════════════════════════════════ */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl w-full max-w-[64rem] max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl">

            {/* Cabecera del modal */}
            <div className="flex items-center justify-between p-8 border-b border-white/5 sticky top-0 bg-surface/90 backdrop-blur-xl z-10">
              <h3 className="font-headline-md text-[2.4rem] font-bold text-on-surface">
                {editando ? 'Editar Proyecto' : 'Nuevo Proyecto'}
              </h3>
              <button
                onClick={() => setModalAbierto(false)}
                className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleGuardar} className="p-8 space-y-6">

              {/* Error del formulario */}
              {errorForm && (
                <div className="flex items-center gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4">
                  <AlertCircle size={18} className="shrink-0" />
                  <p className="font-body-md text-[1.4rem]">{errorForm}</p>
                </div>
              )}

              {/* Título */}
              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">
                  Título <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.titulo}
                  onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
                  className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                  placeholder="Nombre del proyecto"
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">
                  Descripción <span className="text-error">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.descripcion}
                  onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
                  className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem] resize-none"
                  placeholder="Describe el proyecto..."
                />
              </div>

              {/* URLs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">URL de la Imagen</label>
                  <input
                    type="url"
                    value={form.imagen_url ?? ''}
                    onChange={e => setForm(f => ({ ...f, imagen_url: e.target.value }))}
                    className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Enlace al Proyecto</label>
                  <input
                    type="url"
                    value={form.enlace_url ?? ''}
                    onChange={e => setForm(f => ({ ...f, enlace_url: e.target.value }))}
                    className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Repositorio (GitHub)</label>
                  <input
                    type="url"
                    value={form.repositorio ?? ''}
                    onChange={e => setForm(f => ({ ...f, repositorio: e.target.value }))}
                    className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Orden de visualización</label>
                  <input
                    type="number"
                    min={0}
                    value={form.orden}
                    onChange={e => setForm(f => ({ ...f, orden: Number(e.target.value) }))}
                    className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                  />
                </div>
              </div>

              {/* Tecnologías */}
              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Tecnologías</label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={tecInput}
                    onChange={e => setTecInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); agregarTecnologia(); } }}
                    className="input-dark flex-1 rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                    placeholder="Ej: React, TypeScript..."
                  />
                  <button
                    type="button"
                    onClick={agregarTecnologia}
                    className="px-4 py-3 bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 rounded-xl font-label-md text-[1.4rem] transition-colors cursor-pointer"
                  >
                    Añadir
                  </button>
                </div>
                {form.tecnologias.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.tecnologias.map(t => (
                      <span key={t} className="flex items-center gap-2 bg-surface-container-high border border-white/10 text-on-surface px-3 py-1 rounded-full text-[1.3rem]">
                        {t}
                        <button type="button" onClick={() => quitarTecnologia(t)} className="text-on-surface-variant hover:text-error cursor-pointer">
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Estado y Destacado */}
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex-1">
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Estado</label>
                  <select
                    value={form.estado}
                    onChange={e => setForm(f => ({ ...f, estado: e.target.value as 'publicado' | 'borrador' }))}
                    className="input-dark w-full rounded-xl px-4 py-3 font-body-md text-[1.5rem]"
                  >
                    <option value="borrador">Borrador</option>
                    <option value="publicado">Publicado</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.destacado}
                      onChange={e => setForm(f => ({ ...f, destacado: e.target.checked }))}
                      className="w-5 h-5 accent-primary cursor-pointer"
                    />
                    <span className="font-label-md text-[1.4rem] text-on-surface">Proyecto destacado</span>
                  </label>
                </div>
              </div>

              {/* Acciones del modal */}
              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={guardando}
                  className="btn-primary flex-1 py-4 flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {guardando ? (
                    <><Loader2 size={20} className="animate-spin" /> Guardando...</>
                  ) : (
                    <><Save size={20} /> {editando ? 'Guardar cambios' : 'Crear proyecto'}</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="flex-1 py-4 rounded-xl font-label-md text-[1.5rem] border border-outline text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
                >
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
