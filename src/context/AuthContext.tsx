/**
 * AuthContext - Contexto global de autenticación
 * Gestiona el estado de la sesión del usuario mediante Supabase Auth.
 * Provee: usuario actual, estado de carga, funciones de login/logout.
 */

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

// ─── Tipos del contexto ────────────────────────────────────────────────────

interface AuthContextType {
  session: Session | null;
  user: User | null;
  cargando: boolean;
  cerrarSesion: () => Promise<void>;
}

// ─── Creación del contexto ──────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Proveedor ──────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Obtener la sesión activa al montar el componente
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setCargando(false);
    });

    // Escuchar cambios de sesión (login, logout, refresh de token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setCargando(false);
    });

    // Limpiar la suscripción al desmontar
    return () => subscription.unsubscribe();
  }, []);

  /** Cierra la sesión del usuario actual */
  const cerrarSesion = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, user, cargando, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook personalizado ─────────────────────────────────────────────────────

/**
 * Hook para consumir el contexto de autenticación.
 * Lanza un error si se usa fuera del AuthProvider.
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un <AuthProvider>');
  }
  return context;
}
