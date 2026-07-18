/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Páginas públicas
import PublicPortfolio from './pages/PublicPortfolio';
import Login from './pages/Login';

// Panel de administración
import AdminLayout from './components/layout/AdminLayout';
import AdminProjects from './pages/admin/Projects';
import AdminSkills from './pages/admin/Skills';
import AdminExperience from './pages/admin/Experience';
import AdminMessages from './pages/admin/Messages';

export default function App() {
  return (
    /* AuthProvider envuelve toda la app para proveer el estado de sesión */
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Rutas públicas ─────────────────────────────────────── */}
          <Route path="/" element={<PublicPortfolio />} />
          {/* URL secreta de acceso al panel admin — no visible en la interfaz pública */}
          <Route path="/johana-0012" element={<Login />} />

          {/* ── Rutas protegidas (requieren autenticación) ──────────── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/projects" replace />} />
            <Route path="projects"   element={<AdminProjects />} />
            <Route path="skills"     element={<AdminSkills />} />
            <Route path="experience" element={<AdminExperience />} />
            <Route path="messages"   element={<AdminMessages />} />
          </Route>

          {/* ── Fallback: redirige a la portada ────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
