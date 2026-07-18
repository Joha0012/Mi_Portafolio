/**
 * Admin Experience - Gestión de Experiencia Laboral
 * CRUD completo conectado a Supabase.
 */

import { useState, useEffect, FormEvent } from 'react';
import { PlusCircle, Edit2, Trash2, X, Save, Loader2, AlertCircle } from 'lucide-react';
import {
  Experiencia, ExperienciaInput,
  getExperiencia, crearExperiencia, actualizarExperiencia, eliminarExperiencia
} from '../../services/experiencia';

const FORM_VACIO: ExperienciaInput = {
  puesto: '', empresa: '', fecha_inicio: '', fecha_fin: 'Presente',
  descripcion: '', tecnologias: [], es_trabajo_actual: false, orden: 0,
};

export default function AdminExperience() {
  const [lista, setLista]             = useState<Experiencia[]>([]);
  const [cargando, setCargando]       = useState(true);
  const [errorLista, setErrorLista]   = useState<string | null>(null);

  // Modal
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando]         = useState<Experiencia | null>(null);
  const [form, setForm]                 = useState<ExperienciaInput>(FORM_VACIO);
  const [tecInput, setTecInput]         = useState('');
  const [guardando, setGuardando]       = useState(false);
  const [errorForm, setErrorForm]       = useState<string | null>(null);

  // Eliminación
  const [confirmId, setConfirmId]     = useState<string | null>(null);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    try {
      setCargando(true);
      setLista(await getExperiencia());
    } catch (e: unknown) {
      setErrorLista(e instanceof Error ? e.message : 'Error al cargar');
    } finally {
      setCargando(false);
    }
  }

  function abrirCrear() {
    setEditando(null);
    setForm(FORM_VACIO);
    setTecInput('');
    setErrorForm(null);
    setModalAbierto(true);
  }

  function abrirEditar(exp: Experiencia) {
    setEditando(exp);
    setForm({
      puesto: exp.puesto, empresa: exp.empresa,
      fecha_inicio: exp.fecha_inicio, fecha_fin: exp.fecha_fin,
      descripcion: exp.descripcion, tecnologias: exp.tecnologias,
      es_trabajo_actual: exp.es_trabajo_actual, orden: exp.orden,
    });
    setTecInput('');
    setErrorForm(null);
    setModalAbierto(true);
  }

  async function handleGuardar(e: FormEvent) {
    e.preventDefault();
    setErrorForm(null);
    setGuardando(true);
    const datos = { ...form, fecha_fin: form.es_trabajo_actual ? 'Presente' : form.fecha_fin };
    try {
      if (editando) {
        const actualizado = await actualizarExperiencia(editando.id, datos);
        setLista(prev => prev.map(x => x.id === editando.id ? actualizado : x));
      } else {
        const nuevo = await crearExperiencia(datos);
        setLista(prev => [...prev, nuevo]);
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
      await eliminarExperiencia(id);
      setLista(prev => prev.filter(x => x.id !== id));
      setConfirmId(null);
    } catch (e: unknown) {
      setErrorLista(e instanceof Error ? e.message : 'Error al eliminar');
    } finally {
      setEliminandoId(null);
    }
  }

  function agregarTec() {
    const t = tecInput.trim();
    if (t && !form.tecnologias.includes(t)) setForm(f => ({ ...f, tecnologias: [...f.tecnologias, t] }));
    setTecInput('');
  }

  return (
    <div className="max-w-[1200px] mx-auto">
      {/* Cabecera */}
      <div className="flex justify-between items-end mb-8 border-b border-white/5 pb-6">
        <div>
          <h2 className="font-headline-lg text-[3.2rem] font-bold text-primary mb-2">Gestión de Experiencia</h2>
          <p className="font-body-md text-[1.6rem] text-on-surface-variant">Administra tu trayectoria profesional y roles clave.</p>
        </div>
        <button onClick={abrirCrear} className="btn-primary flex items-center gap-2 fuchsia-glow">
          <PlusCircle size={20} /> Añadir Rol
        </button>
      </div>

      {/* Error */}
      {errorLista && (
        <div className="flex items-center gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4 mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <p className="font-body-md text-[1.4rem]">{errorLista}</p>
        </div>
      )}

      {/* Lista */}
      {cargando ? (
        <div className="flex justify-center py-24"><Loader2 size={36} className="animate-spin text-primary" /></div>
      ) : lista.length === 0 ? (
        <div className="text-center py-24 text-on-surface-variant text-[1.6rem]">No hay experiencia registrada. ¡Añade la primera!</div>
      ) : (
        <div className="space-y-6">
          {lista.map((exp) => (
            <div key={exp.id} className="glass-panel rounded-xl p-8 relative overflow-hidden group">
              <div className={`absolute left-0 top-0 h-full w-1 ${exp.es_trabajo_actual ? 'bg-primary-container' : 'bg-surface-variant group-hover:bg-primary-container'} transition-colors`} />

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-headline-md text-[2.4rem] font-semibold text-on-surface mb-1">{exp.puesto}</h3>
                  <p className="font-label-md text-[1.6rem] text-primary">{exp.empresa}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-code text-[1.4rem] text-on-surface-variant bg-surface-container-high px-4 py-1.5 rounded-md border border-white/5">
                    {exp.fecha_inicio} – {exp.fecha_fin}
                  </span>
                  <button onClick={() => abrirEditar(exp)} className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer p-1">
                    <Edit2 size={20} />
                  </button>
                  {confirmId === exp.id ? (
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEliminar(exp.id)} disabled={eliminandoId === exp.id}
                        className="p-1 text-error hover:bg-error/10 rounded transition-colors cursor-pointer">
                        {eliminandoId === exp.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                      </button>
                      <button onClick={() => setConfirmId(null)} className="p-1 text-on-surface-variant hover:bg-white/5 rounded transition-colors cursor-pointer">
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmId(exp.id)} className="text-on-surface-variant hover:text-error transition-colors cursor-pointer p-1">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </div>

              <p className="font-body-md text-[1.6rem] text-on-surface-variant mb-4 leading-relaxed">{exp.descripcion}</p>
              <div className="flex flex-wrap gap-2">
                {exp.tecnologias.map(t => (
                  <span key={t} className="font-label-md text-[1.3rem] bg-surface-container px-3 py-1 rounded-full border border-white/10 text-on-surface">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══ MODAL ══ */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl w-full max-w-[60rem] max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between p-8 border-b border-white/5 sticky top-0 bg-surface/90 backdrop-blur-xl z-10">
              <h3 className="font-headline-md text-[2.4rem] font-bold text-on-surface">
                {editando ? 'Editar Experiencia' : 'Nueva Experiencia'}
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Puesto *</label>
                  <input required value={form.puesto} onChange={e => setForm(f => ({...f, puesto: e.target.value}))}
                    className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem]" placeholder="Ej: Senior Developer" />
                </div>
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Empresa *</label>
                  <input required value={form.empresa} onChange={e => setForm(f => ({...f, empresa: e.target.value}))}
                    className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem]" placeholder="Ej: TechCorp Inc." />
                </div>
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Año inicio *</label>
                  <input required value={form.fecha_inicio} onChange={e => setForm(f => ({...f, fecha_inicio: e.target.value}))}
                    className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem]" placeholder="Ej: 2021" />
                </div>
                <div>
                  <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Año fin</label>
                  <input disabled={form.es_trabajo_actual} value={form.es_trabajo_actual ? 'Presente' : form.fecha_fin}
                    onChange={e => setForm(f => ({...f, fecha_fin: e.target.value}))}
                    className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem] disabled:opacity-50" placeholder="Ej: 2023" />
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.es_trabajo_actual}
                  onChange={e => setForm(f => ({...f, es_trabajo_actual: e.target.checked}))}
                  className="w-5 h-5 accent-primary cursor-pointer" />
                <span className="font-label-md text-[1.4rem] text-on-surface">Trabajo actual</span>
              </label>

              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Descripción *</label>
                <textarea required rows={4} value={form.descripcion}
                  onChange={e => setForm(f => ({...f, descripcion: e.target.value}))}
                  className="input-dark w-full rounded-xl px-4 py-3 text-[1.5rem] resize-none"
                  placeholder="Describe tus responsabilidades y logros..." />
              </div>

              <div>
                <label className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">Tecnologías</label>
                <div className="flex gap-2 mb-3">
                  <input value={tecInput} onChange={e => setTecInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); agregarTec(); } }}
                    className="input-dark flex-1 rounded-xl px-4 py-3 text-[1.5rem]" placeholder="Ej: React..." />
                  <button type="button" onClick={agregarTec}
                    className="px-4 py-3 bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 rounded-xl text-[1.4rem] transition-colors cursor-pointer">
                    Añadir
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.tecnologias.map(t => (
                    <span key={t} className="flex items-center gap-2 bg-surface-container-high border border-white/10 text-on-surface px-3 py-1 rounded-full text-[1.3rem]">
                      {t}
                      <button type="button" onClick={() => setForm(f => ({...f, tecnologias: f.tecnologias.filter(x => x !== t)}))}
                        className="text-on-surface-variant hover:text-error cursor-pointer"><X size={14} /></button>
                    </span>
                  ))}
                </div>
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
