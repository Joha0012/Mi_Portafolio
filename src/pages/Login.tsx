/**
 * Login Page - Página de inicio de sesión (ruta secreta /johana-0012)
 * Antes de mostrar el formulario de auth se solicita una palabra secreta.
 * La clave se almacena cifrada con btoa para no exponerla en texto plano.
 */

import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck, KeyRound } from 'lucide-react';

// ── Clave secreta cifrada con btoa (NO en texto plano) ──────────────────────
// Para obtenerla: btoa("pepino") → "cGVwaW5v"
const CLAVE_CIFRADA = 'cGVwaW5v';

// Verifica si la palabra ingresada coincide con la clave secreta
function verificarClave(entrada: string): boolean {
  return btoa(entrada.trim().toLowerCase()) === CLAVE_CIFRADA;
}

export default function Login() {
  const navigate = useNavigate();
  const { session } = useAuth();

  // ─── Fase 1: validación de palabra secreta ────────────────────────────────
  const [claveIngresada, setClaveIngresada] = useState('');
  const [claveValida, setClaveValida]       = useState(false);
  const [errorClave, setErrorClave]         = useState<string | null>(null);

  // ─── Fase 2: autenticación con Supabase ──────────────────────────────────
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [mostrarPass, setMostrarPass] = useState(false);
  const [cargando, setCargando]       = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [exito, setExito]             = useState<string | null>(null);
  const [modo, setModo]               = useState<'login' | 'registro'>('login');

  // Si ya hay sesión activa, redirigir directamente al admin
  useEffect(() => {
    if (session) navigate('/admin', { replace: true });
  }, [session, navigate]);

  // ─── Handler: verificar palabra secreta ──────────────────────────────────
  const handleVerificarClave = (e: FormEvent) => {
    e.preventDefault();
    setErrorClave(null);
    if (verificarClave(claveIngresada)) {
      setClaveValida(true);
    } else {
      setErrorClave('Palabra secreta incorrecta. Acceso denegado.');
      setClaveIngresada('');
    }
  };

  // ─── Handler: iniciar sesión / registro ──────────────────────────────────
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setExito(null);
    setCargando(true);

    try {
      if (modo === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/admin', { replace: true });
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setExito('¡Cuenta creada! Revisa tu email para confirmar tu cuenta.');
        setModo('login');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Invalid login credentials')) {
        setError('Email o contraseña incorrectos.');
      } else if (msg.includes('Email not confirmed')) {
        setError('Debes confirmar tu email antes de entrar.');
      } else if (msg.includes('User already registered')) {
        setError('Este email ya está registrado. Inicia sesión.');
      } else {
        setError(msg);
      }
    } finally {
      setCargando(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">

      {/* Fondo decorativo */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60rem] h-[60rem] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50rem] h-[50rem] rounded-full bg-secondary/5 blur-[100px]" />
      </div>

      <div className="w-full max-w-[44rem] relative z-10">

        {/* Header de la marca */}
        <div className="text-center mb-10">
          <a href="/" className="inline-flex items-center gap-3 mb-8 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span className="text-[1.8rem] font-bold text-background">J</span>
            </div>
            <span className="font-headline-md text-[2.2rem] font-bold text-on-surface group-hover:text-primary transition-colors">
              Johana Carvajal
            </span>
          </a>

          {!claveValida ? (
            <>
              <h1 className="font-headline-lg text-[3.2rem] font-bold text-on-surface mb-2">
                Acceso Restringido
              </h1>
              <p className="text-on-surface-variant font-body-md text-[1.5rem]">
                Introduce la palabra secreta para continuar
              </p>
            </>
          ) : (
            <>
              <h1 className="font-headline-lg text-[3.2rem] font-bold text-on-surface mb-2">
                {modo === 'login' ? 'Bienvenida de vuelta' : 'Crear cuenta'}
              </h1>
              <p className="text-on-surface-variant font-body-md text-[1.5rem]">
                {modo === 'login'
                  ? 'Accede al panel de administración'
                  : 'Regístrate para gestionar tu portafolio'}
              </p>
            </>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-10 border border-white/10 shadow-2xl shadow-primary/5">

          {/* ── FASE 1: Formulario de palabra secreta ─────────────────────── */}
          {!claveValida && (
            <form onSubmit={handleVerificarClave} className="space-y-6" noValidate>

              {/* Icono decorativo */}
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <ShieldCheck size={32} className="text-primary" />
                </div>
              </div>

              {/* Error de clave */}
              {errorClave && (
                <div className="flex items-start gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4">
                  <AlertCircle size={20} className="mt-0.5 shrink-0" />
                  <p className="font-body-md text-[1.4rem]">{errorClave}</p>
                </div>
              )}

              {/* Campo palabra secreta */}
              <div>
                <label htmlFor="secret-word" className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">
                  Palabra secreta
                </label>
                <div className="relative">
                  <KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                  <input
                    id="secret-word"
                    type="password"
                    required
                    autoComplete="off"
                    value={claveIngresada}
                    onChange={e => setClaveIngresada(e.target.value)}
                    placeholder="••••••••"
                    className="input-dark w-full rounded-xl pl-12 pr-4 py-4 font-body-md text-[1.5rem]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!claveIngresada}
                className="btn-primary w-full py-4 text-[1.6rem] rounded-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed fuchsia-glow"
              >
                Verificar acceso
              </button>
            </form>
          )}

          {/* ── FASE 2: Formulario de autenticación ───────────────────────── */}
          {claveValida && (
            <>
              {/* Indicador de acceso verificado */}
              <div className="flex items-center gap-2 bg-secondary/10 border border-secondary/20 text-secondary rounded-xl p-3 mb-6">
                <CheckCircle2 size={18} className="shrink-0" />
                <p className="font-body-md text-[1.3rem]">Acceso verificado correctamente</p>
              </div>

              {/* Mensaje de éxito */}
              {exito && (
                <div className="flex items-start gap-3 bg-secondary/10 border border-secondary/20 text-secondary rounded-xl p-4 mb-6">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
                  <p className="font-body-md text-[1.4rem]">{exito}</p>
                </div>
              )}

              {/* Mensaje de error */}
              {error && (
                <div className="flex items-start gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4 mb-6">
                  <AlertCircle size={20} className="mt-0.5 shrink-0" />
                  <p className="font-body-md text-[1.4rem]">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>

                {/* Campo: Email */}
                <div>
                  <label htmlFor="login-email" className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="hola@johanacarvajal.com"
                      className="input-dark w-full rounded-xl pl-12 pr-4 py-4 font-body-md text-[1.5rem]"
                    />
                  </div>
                </div>

                {/* Campo: Contraseña */}
                <div>
                  <label htmlFor="login-password" className="block font-label-md text-[1.4rem] text-on-surface-variant mb-2">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                    <input
                      id="login-password"
                      type={mostrarPass ? 'text' : 'password'}
                      required
                      autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-dark w-full rounded-xl pl-12 pr-12 py-4 font-body-md text-[1.5rem]"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarPass(v => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                      aria-label={mostrarPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {mostrarPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Botón principal */}
                <button
                  type="submit"
                  disabled={cargando || !email || !password}
                  className="btn-primary w-full py-4 text-[1.6rem] rounded-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed fuchsia-glow"
                >
                  {cargando ? (
                    <>
                      <div className="w-5 h-5 rounded-full border-2 border-on-primary/30 border-t-on-primary animate-spin" />
                      {modo === 'login' ? 'Entrando...' : 'Creando cuenta...'}
                    </>
                  ) : (
                    modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta'
                  )}
                </button>
              </form>

              {/* Cambiar entre login y registro */}
              <div className="mt-8 text-center">
                <p className="text-on-surface-variant font-body-md text-[1.4rem]">
                  {modo === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
                  {' '}
                  <button
                    type="button"
                    onClick={() => { setModo(m => m === 'login' ? 'registro' : 'login'); setError(null); setExito(null); }}
                    className="text-primary hover:text-primary/80 font-semibold transition-colors cursor-pointer"
                  >
                    {modo === 'login' ? 'Regístrate' : 'Iniciar sesión'}
                  </button>
                </p>
              </div>
            </>
          )}

          {/* Volver al portafolio */}
          <div className="mt-6 text-center border-t border-white/5 pt-6">
            <a href="/" className="text-on-surface-variant hover:text-primary font-label-md text-[1.3rem] transition-colors">
              ← Volver al portafolio público
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
