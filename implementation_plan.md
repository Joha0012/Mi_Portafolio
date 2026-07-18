# Backend Supabase - Portafolio Johana Carvajal

## Descripción

Implementar el backend completo usando Supabase para el portafolio. Esto incluye:
- Autenticación (Login / Registro) con Supabase Auth
- Base de datos con tablas para proyectos, habilidades, experiencia y mensajes de contacto
- Panel de administración protegido por autenticación
- Contexto global de autenticación en React
- Integración total en el frontend existente

## Base de datos - Migraciones a aplicar en Supabase

### Tablas a crear:

| Tabla | Descripción |
|---|---|
| `proyectos` | Proyectos del portafolio |
| `habilidades` | Skills con categoría y porcentaje |
| `experiencia` | Experiencia laboral |
| `mensajes_contacto` | Mensajes del formulario de contacto |

---

## Propuestas de Cambios

### 1. Base de Datos (Supabase MCP)

#### [NEW] Migración 001 - Tablas principales
Crea todas las tablas con RLS (Row Level Security)

#### [NEW] Migración 002 - Datos iniciales (seed)
Inserta los datos de ejemplo de Johana Carvajal

---

### 2. Frontend - Autenticación

#### [NEW] `src/context/AuthContext.tsx`
Contexto global de React para gestionar el estado de autenticación (usuario, sesión, cargando)

#### [NEW] `src/pages/Login.tsx`
Página de login con formulario de email/contraseña

#### [MODIFY] `src/App.tsx`
- Envolver la app con `AuthProvider`
- Agregar ruta `/login`
- Agregar `ProtectedRoute` para el área admin

#### [NEW] `src/components/ProtectedRoute.tsx`
Componente que redirige a `/login` si el usuario no está autenticado

---

### 3. Frontend - Servicios Supabase

#### [NEW] `src/services/proyectos.ts`
CRUD completo para proyectos (obtener, crear, editar, eliminar)

#### [NEW] `src/services/habilidades.ts`
CRUD para habilidades

#### [NEW] `src/services/experiencia.ts`
CRUD para experiencia laboral

#### [NEW] `src/services/mensajes.ts`
Servicio para guardar y leer mensajes de contacto

---

### 4. Frontend - Admin Panel

#### [MODIFY] `src/pages/admin/Projects.tsx`
Conectar con Supabase: listado real, CRUD funcional, formulario modal

#### [MODIFY] `src/pages/admin/Experience.tsx`
Conectar con Supabase: formulario edición funcional

#### [MODIFY] `src/pages/admin/Skills.tsx`
Conectar con Supabase: gestión de habilidades

#### [MODIFY] `src/components/layout/AdminLayout.tsx`
- Añadir botón "Cerrar Sesión" funcional (llama a `supabase.auth.signOut()`)
- Mostrar nombre/email del usuario autenticado

---

### 5. Frontend - Portafolio Público

#### [MODIFY] `src/pages/PublicPortfolio.tsx`
- Sección proyectos: carga datos desde Supabase
- Sección contacto: formulario guarda en tabla `mensajes_contacto`

## Plan de ejecución

1. Aplicar migraciones en Supabase (tablas + RLS + seed data)
2. Crear `AuthContext` y `ProtectedRoute`
3. Crear servicios de datos
4. Actualizar `App.tsx` con rutas protegidas y página Login
5. Crear página `Login.tsx`
6. Conectar panel Admin a Supabase (Projects, Experience, Skills)
7. Conectar portafolio público a Supabase
8. Actualizar `AdminLayout` con logout funcional
