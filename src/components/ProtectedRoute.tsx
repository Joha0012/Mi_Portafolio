/**
 * ProtectedRoute - Componente de ruta protegida
 * Redirige al login si el usuario no está autenticado.
 * Muestra un spinner mientras se verifica la sesión.
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, cargando } = useAuth();

  // Mientras se verifica la sesión, mostrar spinner
  if (cargando) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {/* Spinner animado */}
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-on-surface-variant font-body-md text-[1.4rem]">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  // Si no hay sesión, redirigir al login
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Sesión válida: renderizar el contenido protegido
  return <>{children}</>;
}
