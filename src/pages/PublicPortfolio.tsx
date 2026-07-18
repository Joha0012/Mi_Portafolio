/**
 * PublicPortfolio - Portafolio público de Johana Carvajal
 * Las secciones de Proyectos y Habilidades cargan datos desde Supabase.
 * El formulario de Contacto guarda mensajes en Supabase.
 */

import { useState, useEffect, FormEvent } from 'react';
import { Menu, X, ExternalLink, Github, Loader2, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import fotoPerfil from '../assets/images/johana-profile.jpg';
import { getProyectos, Proyecto } from '../services/proyectos';
import { getHabilidades, Habilidad } from '../services/habilidades';
import { enviarMensaje } from '../services/mensajes';

export default function PublicPortfolio() {
  // ─── Estado: Menú móvil ────────────────────────────────────────────────
  const [menuAbierto, setMenuAbierto] = useState(false);

  // ─── Estado: Proyectos ─────────────────────────────────────────────────
  const [proyectos, setProyectos]   = useState<Proyecto[]>([]);
  const [cargandoProj, setCargandoProj] = useState(true);

  // ─── Estado: Habilidades ───────────────────────────────────────────────
  const [habilidades, setHabilidades] = useState<Habilidad[]>([]);

  // ─── Estado: Formulario de contacto ───────────────────────────────────
  const [contactForm, setContactForm] = useState({ nombre: '', email: '', asunto: '', mensaje: '' });
  const [enviando, setEnviando]       = useState(false);
  const [contactExito, setContactExito] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  // ─── Cargar datos de Supabase al montar ────────────────────────────────
  useEffect(() => {
    // Cargar proyectos publicados
    getProyectos(true).then(setProyectos).catch(console.error).finally(() => setCargandoProj(false));
    // Cargar habilidades
    getHabilidades().then(setHabilidades).catch(console.error);
  }, []);

  // ─── Enviar formulario de contacto ─────────────────────────────────────
  async function handleContacto(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setContactError(null);
    try {
      await enviarMensaje(contactForm);
      setContactExito(true);
      setContactForm({ nombre: '', email: '', asunto: '', mensaje: '' });
      // Ocultar mensaje de éxito después de 5 segundos
      setTimeout(() => setContactExito(false), 5000);
    } catch (err: unknown) {
      setContactError(err instanceof Error ? err.message : 'Error al enviar el mensaje. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  // ─── Agrupar habilidades por categorías clave para el portafolio ───────
  const habilidadesPorCateg = {
    lenguaje:    habilidades.filter(h => h.categoria === 'lenguaje').slice(0, 5),
    framework:   habilidades.filter(h => h.categoria === 'framework').slice(0, 5),
    herramienta: habilidades.filter(h => h.categoria === 'herramienta').slice(0, 5),
    diseno:      habilidades.filter(h => h.categoria === 'diseno'),
    ia:          habilidades.filter(h => h.categoria === 'ia'),
  };

  // Habilidades destacadas para las barras de progreso
  const topHabilidades = habilidades.slice(0, 8);

  // ─── Helper: cerrar menú al hacer clic en un enlace ────────────────────
  const navClick = () => setMenuAbierto(false);

  return (
    <div className="relative min-h-screen bg-background text-on-surface font-body-md antialiased selection:bg-primary-container selection:text-white">

      {/* ── TopNavBar ──────────────────────────────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 bg-surface/60 backdrop-blur-xl border-b border-white/10">
        <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-xs max-w-container-max mx-auto">
          {/* Logo */}
          <div className="flex items-center gap-sm">
            <img
              src={fotoPerfil}
              alt="Logo Johana Carvajal"
              className="w-10 h-10 rounded-full object-cover object-top"
            />
            <span className="font-headline-md text-headline-md font-bold text-primary hidden md:block">Johana Carvajal</span>
          </div>

          {/* Navegación Desktop */}
          <div className="hidden md:flex items-center gap-md">
            {[
              { href: '#home',       label: 'Inicio' },
              { href: '#experience', label: 'Experiencia' },
              { href: '#skills',     label: 'Habilidades' },
              { href: '#projects',   label: 'Proyectos' },
              { href: '#contact',    label: 'Contacto' },
            ].map(item => (
              <a
                key={item.href}
                href={item.href}
                className="text-on-surface-variant hover:text-primary transition-all duration-200 font-body-md text-body-md hover:scale-105"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Solo el botón de menú móvil — el botón admin NO se muestra en el portafolio público */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuAbierto(v => !v)}
              className="md:hidden text-primary p-2 cursor-pointer"
              aria-label="Abrir menú"
            >
              {menuAbierto ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Menú móvil — sin link al admin */}
        {menuAbierto && (
          <div className="md:hidden bg-surface/95 backdrop-blur-xl border-t border-white/10 px-6 py-4 flex flex-col gap-3">
            {[
              { href: '#home',       label: 'Inicio' },
              { href: '#experience', label: 'Experiencia' },
              { href: '#skills',     label: 'Habilidades' },
              { href: '#projects',   label: 'Proyectos' },
              { href: '#contact',    label: 'Contacto' },
            ].map(item => (
              <a key={item.href} href={item.href} onClick={navClick}
                className="text-on-surface-variant hover:text-primary transition-colors font-body-md text-[1.6rem] py-2 border-b border-white/5">
                {item.label}
              </a>
            ))}
          </div>
        )}
      </nav>

      <main className="pt-[10rem]">

        {/* ── 00. Hero Section ─────────────────────────────────────────── */}
        <section id="home" className="min-h-[90vh] flex items-center px-margin-mobile md:px-margin-desktop relative overflow-hidden">
          {/* Fondo radial */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[50rem] h-[70rem] bg-primary/5 blur-[100px] rounded-full -z-10" />

          <div className="max-w-container-max mx-auto w-full flex flex-col md:flex-row items-center gap-xl py-xl">

            {/* ── Texto: ocupa el 60% en desktop ── */}
            <div className="flex-1 min-w-0 z-10 flex flex-col items-center md:items-start text-center md:text-left">

              {/* Badge disponible */}
              <span className="inline-flex items-center gap-2 mb-md px-sm py-xxs rounded-full border border-primary/30 bg-primary/10 font-code text-code text-[1.3rem] text-primary">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse inline-block" />
                Disponible para proyectos
              </span>

              <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg mb-md leading-[1.1] w-full">
                Desarrolladora Full Stack &amp;{' '}
                <span className="text-gradient">Especialista en IA</span>
              </h1>

              <p className="font-body-lg text-body-lg text-on-surface-variant mb-lg w-full">
                Construyendo experiencias web modernas y funcionales. Combino diseño atractivo, código limpio e inteligencia artificial para crear soluciones digitales de alto impacto.
              </p>

              <div className="flex flex-col sm:flex-row gap-md">
                <a href="#projects" className="btn-primary text-center">Ver Proyectos</a>
                <a href="#contact" className="btn-secondary text-center">Contactar</a>
              </div>
            </div>

            {/* ── Foto: tamaño fijo a la derecha ── */}
            <div className="relative flex-shrink-0">
              {/* Glow difuso */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[30rem] h-[30rem] rounded-full bg-primary/15 blur-[60px]" />
              </div>

              <div className="relative">
                {/* Borde gradiente */}
                <div className="absolute -inset-[3px] rounded-[2.4rem] bg-gradient-to-br from-primary/60 via-primary/20 to-transparent blur-[2px]" />
                <img
                  src={fotoPerfil}
                  alt="Johana Carvajal — Desarrolladora Web"
                  className="relative w-[26rem] h-[34rem] md:w-[30rem] md:h-[38rem] object-cover object-top rounded-[2.2rem] border border-primary/20 shadow-[0_20px_60px_rgba(255,0,255,0.2)]"
                />
                {/* Badge: años de exp */}
                <div className="absolute -bottom-4 -left-4 glass-card rounded-xl px-md py-sm flex items-center gap-sm shadow-lg">
                  <span className="text-[2.4rem]">⚡</span>
                  <div>
                    <span className="block font-headline-md text-headline-md text-primary leading-none">3+</span>
                    <span className="font-code text-code text-on-surface-variant text-[1.2rem]">Años de exp.</span>
                  </div>
                </div>
                {/* Badge: proyectos */}
                <div className="absolute -top-4 -right-4 glass-card rounded-xl px-md py-sm flex items-center gap-sm shadow-lg">
                  <span className="text-[2.4rem]">🚀</span>
                  <div>
                    <span className="block font-headline-md text-headline-md text-primary leading-none">15+</span>
                    <span className="font-code text-code text-on-surface-variant text-[1.2rem]">Proyectos</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── 01. Sobre Mí ─────────────────────────────────────────────── */}
        <section id="about" className="px-margin-mobile md:px-margin-desktop py-xl bg-surface-container-lowest">
          <div className="max-w-container-max mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-xl items-center">
              <div>
                <h2 className="font-headline-xl text-headline-xl mb-md"><span className="text-primary">01.</span> Sobre mí</h2>
                <p className="font-body-md text-body-md text-on-surface-variant mb-sm">
                  Soy una desarrolladora web apasionada por crear experiencias digitales modernas y funcionales. Me especializo en construir aplicaciones web con tecnologías actuales, combinando diseño atractivo con código limpio y eficiente.
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant mb-lg">
                  Con 3 años de experiencia en el campo tecnológico, he tenido la oportunidad de trabajar en entornos industriales y también de forma independiente, desarrollando soluciones web adaptadas a las necesidades reales de cada proyecto. Me entusiasma la inteligencia artificial y cómo está transformando el desarrollo de software.
                </p>
                <div className="flex flex-wrap gap-sm">
                  <span className="px-sm py-xxs bg-surface-variant rounded-full font-code text-code border border-white/5">Problem Solver</span>
                  <span className="px-sm py-xxs bg-surface-variant rounded-full font-code text-code border border-white/5">Clean Coder</span>
                  <span className="px-sm py-xxs bg-surface-variant rounded-full font-code text-code border border-white/5">AI Enthusiast</span>
                  <span className="px-sm py-xxs bg-surface-variant rounded-full font-code text-code border border-white/5">Autodidacta</span>
                </div>
              </div>

              <div className="glass-card rounded-xl p-lg relative overflow-hidden group">
                <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-500" />
                <div className="relative z-10 grid grid-cols-2 gap-md">
                  <div>
                    <span className="block font-headline-lg text-headline-lg text-primary mb-xxs">3+</span>
                    <span className="font-label-md text-label-md text-on-surface-variant">Años de Exp.</span>
                  </div>
                  <div>
                    <span className="block font-headline-lg text-headline-lg text-primary mb-xxs">15+</span>
                    <span className="font-label-md text-label-md text-on-surface-variant">Proyectos</span>
                  </div>
                  <div>
                    <span className="block font-headline-lg text-headline-lg text-primary mb-xxs">100%</span>
                    <span className="font-label-md text-label-md text-on-surface-variant">Compromiso</span>
                  </div>
                  <div>
                    <span className="block font-headline-lg text-headline-lg text-primary mb-xxs">☕</span>
                    <span className="font-label-md text-label-md text-on-surface-variant">Café infinito</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 02. Experiencia ──────────────────────────────────────────── */}
        <section id="experience" className="px-margin-mobile md:px-margin-desktop py-xl">
          <div className="max-w-container-max mx-auto">
            <h2 className="font-headline-xl text-headline-xl mb-xl"><span className="text-primary">02.</span> Experiencia</h2>
            <div className="space-y-md">
              {[
                {
                  periodo: '2023 – Presente', empresa: 'CVG Venalum',
                  puesto: 'Analista de Control de Procesos II',
                  dpto: 'Dpto. Automatización y Control',
                  desc: 'Responsable del análisis, monitoreo y optimización de los procesos industriales dentro del Departamento de Automatización y Control. Colaboré en la implementación de soluciones tecnológicas para la mejora continua de la eficiencia operativa, generando reportes de datos y apoyando al equipo con herramientas digitales.',
                  tags: ['Análisis de Datos', 'Automatización', 'Control de Procesos', 'Reportes'],
                },
                {
                  periodo: '2023 – Presente', empresa: 'Freelance / Cuenta Propia',
                  puesto: 'Desarrolladora Web Full Stack',
                  dpto: '',
                  desc: 'Desarrollo de aplicaciones web y portafolios digitales para clientes en distintos sectores. Trabajo con React, JavaScript, TailwindCSS y Supabase para crear productos modernos, responsivos y funcionales, aplicando también herramientas de IA para acelerar el flujo de desarrollo.',
                  tags: ['React', 'JavaScript', 'TailwindCSS', 'Supabase', 'IA'],
                },
              ].map((exp, i) => (
                <div key={i} className="glass-card rounded-lg p-md md:p-lg flex flex-col md:flex-row gap-md hover:-translate-y-1 transition-transform">
                  <div className="md:w-1/4 shrink-0">
                    <span className="font-label-md text-label-md text-primary block mb-xs">{exp.periodo}</span>
                    <span className="font-headline-md text-headline-md block">{exp.empresa}</span>
                    {exp.dpto && <span className="font-label-md text-label-md text-on-surface-variant block mt-xxs text-[1.2rem]">{exp.dpto}</span>}
                  </div>
                  <div className="md:w-3/4">
                    <h3 className="font-headline-lg text-headline-lg mb-sm text-[2.8rem]">{exp.puesto}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-md">{exp.desc}</p>
                    <div className="flex flex-wrap gap-xs">
                      {exp.tags.map(tag => (
                        <span key={tag} className="px-sm py-xxs bg-surface border border-white/10 rounded-md font-code text-code">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 03. Habilidades ──────────────────────────────────────────── */}
        <section id="skills" className="px-margin-mobile md:px-margin-desktop py-xl bg-surface-container-lowest">
          <div className="max-w-container-max mx-auto">
            <h2 className="font-headline-xl text-headline-xl mb-xl"><span className="text-primary">03.</span> Habilidades</h2>

            {/* ── Tecnologías: chips con brillo al hover ─────────────────── */}
            <div className="mb-xl">
              <h3 className="font-headline-md text-[2rem] text-on-surface-variant mb-md">Tecnologías que uso</h3>
              <div className="flex flex-wrap gap-3">
                {(habilidades.length > 0 ? habilidades.map(h => h.nombre) : [
                  'React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'TailwindCSS',
                  'Node.js', 'Python', 'Supabase', 'Git', 'GitHub', 'Figma',
                  'Antigravity', 'Claude Code',
                ]).map((nombre, i) => (
                  <span
                    key={nombre}
                    className="skill-chip"
                    style={{ animationDelay: `${i * 0.08}s` }}
                  >
                    {nombre}
                  </span>
                ))}
              </div>
            </div>

            {/* ── Áreas de conocimiento: tarjetas flotantes ──────────────── */}
            <div className="mb-xl">
              <h3 className="font-headline-md text-[2rem] text-on-surface-variant mb-md">Áreas de conocimiento</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-md">
                {[
                  { emoji: '🌐', label: 'Desarrollo Web' },
                  { emoji: '⚛️',  label: 'React & Frontend' },
                  { emoji: '🎨', label: 'Diseño UI/UX' },
                  { emoji: '🤖', label: 'Desarrollo con IA' },
                  { emoji: '🗄️', label: 'Bases de Datos' },
                  { emoji: '🔧', label: 'Automatización' },
                  { emoji: '☁️', label: 'Cloud & Backend' },
                  { emoji: '📊', label: 'Control de Procesos' },
                ].map((area, i) => (
                  <div
                    key={area.label}
                    className="skill-float-card"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    <span className="text-[2.8rem] mb-sm block">{area.emoji}</span>
                    <span className="font-label-md text-label-md text-on-surface-variant text-center leading-snug">{area.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Tipos de proyectos ─────────────────────────────────────── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
              {[
                { emoji: '💼', label: 'Aplicaciones Web', count: '10+' },
                { emoji: '📱', label: 'Apps Móviles', count: '3+' },
                { emoji: '🤖', label: 'Proyectos con IA', count: '5+' },
                { emoji: '⚡', label: 'APIs & Backend', count: '8+' },
              ].map(cat => (
                <div key={cat.label} className="glass-card rounded-xl p-md text-center group hover:-translate-y-1 transition-transform">
                  <span className="text-[3rem] block mb-sm">{cat.emoji}</span>
                  <span className="font-headline-md text-headline-md text-primary block mb-xxs">{cat.count}</span>
                  <span className="font-label-md text-label-md text-on-surface-variant">{cat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 04. Proyectos ────────────────────────────────────────────── */}
        <section id="projects" className="px-margin-mobile md:px-margin-desktop py-xl">
          <div className="max-w-container-max mx-auto">
            <h2 className="font-headline-xl text-headline-xl mb-xl"><span className="text-primary">04.</span> Proyectos</h2>

            {cargandoProj ? (
              <div className="flex justify-center py-16">
                <Loader2 size={36} className="animate-spin text-primary" />
              </div>
            ) : proyectos.length === 0 ? (
              <div className="text-center py-16 text-on-surface-variant font-body-md text-[1.6rem]">
                No hay proyectos publicados todavía.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
                {proyectos.map(p => (
                  <div key={p.id} className="glass-card rounded-xl overflow-hidden group flex flex-col hover:-translate-y-2 transition-all duration-300">
                    {/* Imagen */}
                    <div className="h-48 md:h-56 overflow-hidden relative bg-surface-container-highest">
                      <div className="absolute inset-0 bg-background/50 group-hover:bg-transparent transition-colors duration-300 z-10" />
                      {p.imagen_url ? (
                        <img
                          src={p.imagen_url}
                          alt={p.titulo}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                          onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=60'; }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-on-surface-variant/20 text-[5rem]">💻</div>
                      )}
                      {p.destacado && (
                        <div className="absolute top-3 left-3 z-20 bg-primary/90 text-on-primary text-[1.1rem] font-bold px-3 py-1 rounded-full">
                          ⭐ Destacado
                        </div>
                      )}
                    </div>

                    {/* Contenido */}
                    <div className="p-md flex-1 flex flex-col">
                      <h3 className="font-headline-lg text-headline-lg mb-sm text-[2.4rem]">{p.titulo}</h3>
                      <p className="font-body-md text-body-md text-on-surface-variant mb-md flex-1 line-clamp-3">{p.descripcion}</p>

                      {/* Tags de tecnologías */}
                      <div className="flex flex-wrap gap-xs mt-auto mb-md">
                        {p.tecnologias.slice(0, 4).map(tag => (
                          <span key={tag} className="font-code text-code text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20 text-[1.2rem]">
                            {tag}
                          </span>
                        ))}
                        {p.tecnologias.length > 4 && (
                          <span className="font-code text-[1.2rem] text-on-surface-variant">+{p.tecnologias.length - 4}</span>
                        )}
                      </div>

                      {/* Acciones */}
                      <div className="flex gap-3">
                        {p.enlace_url && (
                          <a href={p.enlace_url} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 btn-primary py-2 px-4 text-[1.3rem] rounded-lg flex-1 justify-center">
                            <ExternalLink size={16} /> Ver Proyecto
                          </a>
                        )}
                        {p.repositorio && (
                          <a href={p.repositorio} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 btn-secondary py-2 px-4 text-[1.3rem] rounded-lg flex-1 justify-center">
                            <Github size={16} /> Código
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── 05. Contacto ─────────────────────────────────────────────── */}
        <section id="contact" className="px-margin-mobile md:px-margin-desktop py-xl bg-surface-container-lowest">
          <div className="max-w-container-max mx-auto max-w-3xl">
            <div className="text-center mb-lg">
              <h2 className="font-headline-xl text-headline-xl mb-sm"><span className="text-primary">05.</span> Contacto</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                ¿Interesado en colaborar? Hablemos sobre tu próximo gran proyecto tecnológico.
              </p>
            </div>

            <form onSubmit={handleContacto} className="glass-card rounded-xl p-lg space-y-md" noValidate>

              {/* Éxito */}
              {contactExito && (
                <div className="flex items-start gap-3 bg-secondary/10 border border-secondary/20 text-secondary rounded-xl p-4">
                  <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
                  <p className="font-body-md text-[1.4rem]">
                    ¡Mensaje enviado con éxito! Te responderé lo antes posible.
                  </p>
                </div>
              )}

              {/* Error */}
              {contactError && (
                <div className="flex items-start gap-3 bg-error/10 border border-error/20 text-error rounded-xl p-4">
                  <AlertCircle size={20} className="shrink-0 mt-0.5" />
                  <p className="font-body-md text-[1.4rem]">{contactError}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                <div>
                  <label htmlFor="contact-nombre" className="block font-label-md text-label-md mb-xs text-on-surface-variant">
                    Nombre <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-nombre"
                    type="text"
                    required
                    value={contactForm.nombre}
                    onChange={e => setContactForm(f => ({ ...f, nombre: e.target.value }))}
                    placeholder="Tu nombre"
                    className="input-dark w-full rounded-md p-sm font-body-md text-body-md"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block font-label-md text-label-md mb-xs text-on-surface-variant">
                    Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="tu@email.com"
                    className="input-dark w-full rounded-md p-sm font-body-md text-body-md"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-asunto" className="block font-label-md text-label-md mb-xs text-on-surface-variant">Asunto</label>
                <input
                  id="contact-asunto"
                  type="text"
                  value={contactForm.asunto}
                  onChange={e => setContactForm(f => ({ ...f, asunto: e.target.value }))}
                  placeholder="¿De qué quieres hablar?"
                  className="input-dark w-full rounded-md p-sm font-body-md text-body-md"
                />
              </div>

              <div>
                <label htmlFor="contact-mensaje" className="block font-label-md text-label-md mb-xs text-on-surface-variant">
                  Mensaje <span className="text-error">*</span>
                </label>
                <textarea
                  id="contact-mensaje"
                  rows={5}
                  required
                  value={contactForm.mensaje}
                  onChange={e => setContactForm(f => ({ ...f, mensaje: e.target.value }))}
                  placeholder="Hola Johana, me gustaría hablar sobre..."
                  className="input-dark w-full rounded-md p-sm font-body-md text-body-md resize-none"
                />
              </div>

              <div className="text-right">
                <button
                  type="submit"
                  disabled={enviando || !contactForm.nombre || !contactForm.email || !contactForm.mensaje}
                  className="btn-primary w-full md:w-auto flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {enviando ? (
                    <><Loader2 size={18} className="animate-spin" /> Enviando...</>
                  ) : (
                    <><Send size={18} /> Enviar Mensaje</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* ── Footer — sin link al admin ─────────────────────────────────── */}
      <footer className="bg-surface-dim border-t border-white/10 w-full">
        <div className="flex flex-col md:flex-row justify-between items-center px-margin-mobile md:px-margin-desktop py-lg max-w-container-max mx-auto">
          <div className="mb-md md:mb-0 text-center md:text-left">
            <span className="font-headline-sm text-headline-sm font-bold text-on-surface block mb-xs">Johana Carvajal</span>
            <span className="font-body-md text-body-md text-on-surface-variant">© {new Date().getFullYear()} Johana Carvajal. Hecho con 💜 y mucho café.</span>
          </div>
          <div className="flex gap-md">
            <a href="https://www.linkedin.com/in/johana-carvajal" target="_blank" rel="noopener noreferrer"
              className="text-on-surface-variant hover:text-secondary transition-colors font-body-md text-body-md">LinkedIn</a>
            <a href="https://github.com/Joha0012" target="_blank" rel="noopener noreferrer"
              className="text-on-surface-variant hover:text-secondary transition-colors font-body-md text-body-md">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
