/**
 * AdminLayout - Layout principal del panel de administración
 * Incluye sidebar con navegación, logout funcional y datos del usuario autenticado.
 */

import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  FolderKanban, BrainCircuit, Briefcase, Mail,
  LogOut, PlusCircle, UserCircle, ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, cerrarSesion } = useAuth();

  // Items de navegación del sidebar
  const navItems = [
    { name: 'Proyectos',    path: '/admin/projects',   icon: FolderKanban },
    { name: 'Habilidades',  path: '/admin/skills',     icon: BrainCircuit },
    { name: 'Experiencia',  path: '/admin/experience', icon: Briefcase    },
    { name: 'Mensajes',     path: '/admin/messages',   icon: Mail         },
  ];

  /** Maneja el cierre de sesión */
  async function handleLogout() {
    await cerrarSesion();
    navigate('/login', { replace: true });
  }

  /** Obtiene el email abreviado del usuario */
  const emailUsuario = user?.email ?? 'Admin';
  const nombreUsuario = emailUsuario.split('@')[0];

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex selection:bg-primary-container selection:text-on-primary-container">

      {/* ── SideNavBar ─────────────────────────────────────────────────── */}
      <nav className="h-screen w-64 fixed left-0 top-0 bg-surface border-r border-white/10 backdrop-blur-xl bg-surface/60 shadow-md shadow-primary/5 flex flex-col py-6 z-50">

        {/* Header / Marca y usuario */}
        <div className="px-6 mb-8 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            {/* Avatar con inicial */}
            <div className="w-12 h-12 rounded-full border-2 border-primary/30 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shrink-0">
              <span className="font-bold text-[1.8rem] text-primary uppercase">
                {nombreUsuario.charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="font-headline-md font-bold text-primary text-[1.8rem] truncate capitalize">
                {nombreUsuario}
              </h2>
              <span className="font-label-md text-label-md text-on-surface-variant text-[1.2rem] block truncate">
                {emailUsuario}
              </span>
            </div>
          </div>

          {/* Botón rápido: Añadir Proyecto */}
          <Link
            to="/admin/projects"
            className="w-full mt-2 bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 font-label-md text-[1.4rem] py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <PlusCircle size={18} />
            Nuevo Proyecto
          </Link>
        </div>

        {/* Divisor */}
        <div className="mx-6 mb-4 border-t border-white/10" />

        {/* Navegación principal */}
        <div className="flex-1 flex flex-col gap-1 px-3">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-[1.4rem] transition-all duration-200 ${
                  isActive
                    ? 'text-primary bg-primary/10 font-bold shadow-sm'
                    : 'text-on-surface-variant hover:text-primary hover:bg-white/5'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-primary' : ''} />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Footer del sidebar */}
        <div className="mt-auto px-3 flex flex-col gap-1 border-t border-white/5 pt-4">
          {/* Ver portafolio público */}
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:text-primary transition-colors hover:bg-white/5 rounded-lg font-label-md text-[1.4rem]"
          >
            <ExternalLink size={20} />
            Ver portafolio
          </Link>

          {/* Botón de cerrar sesión */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:text-error transition-colors hover:bg-error/10 rounded-lg w-full text-left cursor-pointer font-label-md text-[1.4rem]"
          >
            <LogOut size={20} />
            Cerrar Sesión
          </button>
        </div>
      </nav>

      {/* ── Main Workspace ──────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col ml-64 min-h-screen">

        {/* TopBar */}
        <header className="sticky top-0 border-b border-white/10 backdrop-blur-xl bg-surface/60 flex justify-between items-center w-full px-8 py-4 z-40">
          <div className="flex items-center gap-4">
            <h1 className="font-headline-sm font-extrabold text-on-surface text-[2rem]">
              Panel de Control
            </h1>
            <span className="hidden md:block h-5 w-px bg-white/10" />
            <Link to="/" className="hidden md:block text-on-surface-variant hover:text-primary transition-colors font-label-md text-[1.4rem]">
              Vista Pública
            </Link>
          </div>

          {/* Usuario en la topbar */}
          <div className="flex items-center gap-3 text-on-surface-variant font-label-md text-[1.3rem]">
            <UserCircle size={22} />
            <span className="hidden sm:block capitalize">{nombreUsuario}</span>
          </div>
        </header>

        {/* Contenido de la página */}
        <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
