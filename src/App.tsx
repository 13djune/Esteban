import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Compass,
  Layers,
  Disc3,
  Zap,
  Plane,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  IMAGES,
  PROJECTS_DATA,
  TEAM_DATA,
  COUPONS_DATA,
  MEMORIES_DATA,
  ProjectItem,
  TeamPerson,
} from './data/mockData';
import { testConnection } from './firebase';
import { OfficeRunner } from './components/OfficeRunner';
import { Quiz } from './components/Quiz';
import { Playlist } from './components/Playlist';
import { CommentsSection } from './components/CommentsSection';
import { CheckoutSection } from './components/CheckoutModal';

interface Toast {
  id: number;
  message: string;
}

const NAV_LINKS = [
  { href: '#balance', label: 'El balance' },
  { href: '#hits', label: 'Greatest Hits' },
  { href: '#equipo', label: 'El equipo' },
  { href: '#album', label: 'Álbum' },
  { href: '#minijuego', label: 'Fuga de oficina' },
  { href: '#quiz', label: 'El quiz' },
];

const NILO_START_SEC = 3.9;
const NILO_END_SEC = 9.2;

const MARQUEE_PHRASES = [
  '2022 APRENDER',
  '2023 CONSTRUIR',
  '2024 REINVENTAR',
  '2025 RESOLVER',
  '2026 DAR LAS GRACIAS',
];

const YEAR_MILESTONES = [
  {
    year: '2022',
    title: 'Llegada a FNAC',
    text: 'Primeras portadas y primeros cafés con el equipo.',
    icon: Compass,
    highlight: false,
  },
  {
    year: '2023',
    title: 'Voz propia en portada',
    text: 'Especiales de cine, espacio y ritmo de campaña.',
    icon: Layers,
    highlight: false,
  },
  {
    year: '2024',
    title: 'Música y buen humor',
    text: 'Vinilos, cultura y muchas risas en la mesa.',
    icon: Disc3,
    highlight: false,
  },
  {
    year: '2025',
    title: 'Cierres sobre la bocina',
    text: 'Black Friday, grandes lanzamientos y cierres de campaña.',
    icon: Zap,
    highlight: false,
  },
  {
    year: '2026',
    title: 'Rumbo a Nicaragua',
    text: 'Maleta llena y los seis de siempre conmigo.',
    icon: Plane,
    highlight: true,
  },
];

const ProjectPoster: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const isYellow = project.posterTheme === 'yellow';
  const bgClass = isYellow ? 'bg-[#FFCC00] text-[#111111]' : 'bg-[#111111] text-white';
  const accentStroke = isYellow ? '#111111' : '#FFCC00';
  const subtleStroke = isYellow ? 'rgba(17,17,17,0.22)' : 'rgba(255,255,255,0.2)';

  return (
    <div
      className={`w-full h-full relative overflow-hidden ${bgClass}`}
      aria-label={project.imageAlt}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {project.posterSymbol === 'orbit' ? (
          <>
            <circle cx="240" cy="115" r="95" fill="none" stroke={subtleStroke} strokeWidth="2" />
            <circle cx="240" cy="115" r="58" fill="none" stroke={accentStroke} strokeWidth="2.5" />
            <ellipse
              cx="240"
              cy="115"
              rx="132"
              ry="38"
              transform="rotate(-22 240 115)"
              fill="none"
              stroke={accentStroke}
              strokeWidth="2"
            />
            <circle cx="240" cy="115" r="15" fill={accentStroke} />
            <circle cx="152" cy="150" r="6" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <circle cx="235" cy="115" r="76" fill={accentStroke} />
            <circle cx="268" cy="100" r="64" fill="#FFCC00" />
            <rect x="28" y="42" width="52" height="8" fill={accentStroke} />
            <line x1="28" y1="62" x2="140" y2="62" stroke={subtleStroke} strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  );
};

const getTeamCardBg = (accent: TeamPerson['accent']) => {
  if (accent === 'yellow') return 'bg-[#FFCC00]';
  if (accent === 'black') return 'bg-[#1C1C1C]';
  return 'bg-white border border-[#E4E4E7]';
};

export function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<{
    title: string;
    body: React.ReactNode;
    wide?: boolean;
  } | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedMemoryIndex, setSelectedMemoryIndex] = useState<number | null>(null);
  const [activeCollagePhoto, setActiveCollagePhoto] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  const [redeemedCoupons, setRedeemedCoupons] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [niloMuted, setNiloMuted] = useState(true);
  const niloVideoRef = useRef<HTMLVideoElement | null>(null);

  const toggleNiloSound = () => {
    setNiloMuted((prev) => {
      const next = !prev;
      if (niloVideoRef.current) {
        niloVideoRef.current.muted = next;
        if (
          niloVideoRef.current.currentTime < NILO_START_SEC ||
          niloVideoRef.current.currentTime >= NILO_END_SEC
        ) {
          niloVideoRef.current.currentTime = NILO_START_SEC;
        }
        niloVideoRef.current.play().catch(() => {});
      }
      return next;
    });
  };

  const handleNiloLoadedMetadata = () => {
    const video = niloVideoRef.current;
    if (!video) return;
    if (video.currentTime < NILO_START_SEC) {
      video.currentTime = NILO_START_SEC;
    }
    video.play().catch(() => {});
  };

  const handleNiloTimeUpdate = () => {
    const video = niloVideoRef.current;
    if (!video) return;
    if (video.currentTime < NILO_START_SEC - 0.1 || video.currentTime >= NILO_END_SEC) {
      video.currentTime = NILO_START_SEC;
      if (video.paused) {
        video.play().catch(() => {});
      }
    }
  };

  const addToast = useCallback((message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    testConnection().catch(() => {});
  }, []);

  const showPrevMemory = useCallback(() => {
    setActiveCollagePhoto(null);
    setSelectedMemoryIndex((prev) =>
      prev === null ? null : (prev - 1 + MEMORIES_DATA.length) % MEMORIES_DATA.length
    );
  }, []);

  const showNextMemory = useCallback(() => {
    setActiveCollagePhoto(null);
    setSelectedMemoryIndex((prev) =>
      prev === null ? null : (prev + 1) % MEMORIES_DATA.length
    );
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeCollagePhoto) {
          setActiveCollagePhoto(null);
          return;
        }
        setActiveModal(null);
        setSelectedProjectId(null);
        setSelectedMemoryIndex(null);
        setMobileMenuOpen(false);
      } else if (selectedMemoryIndex !== null && !activeCollagePhoto && MEMORIES_DATA.length > 1) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          showPrevMemory();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          showNextMemory();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMemoryIndex, activeCollagePhoto, showPrevMemory, showNextMemory]);

  const handleRedeemCoupon = (id: string, code: string, note: string) => {
    if (!redeemedCoupons.includes(id)) {
      setRedeemedCoupons((prev) => [...prev, id]);
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    addToast(note);
  };

  const selectedProject = PROJECTS_DATA.find((p) => p.id === selectedProjectId) || null;
  const selectedMemory =
    selectedMemoryIndex !== null ? MEMORIES_DATA[selectedMemoryIndex] ?? null : null;

  return (
    <div className="min-h-screen bg-white text-[#111111] selection:bg-[#FFCC00] selection:text-[#111111]">
      {/* 1. NAVBAR SUPERIOR FIJA Y LIMPIA */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E4E4E7]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <a
            href="#inicio"
            className="inline-flex items-center gap-3 shrink-0 focus-visible:outline-2"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 bg-[#FFCC00] text-[#111111] font-display text-base uppercase -rotate-3 shrink-0 select-none">
              fnac
            </span>
            <span className="font-display text-xl uppercase tracking-wide text-[#111111] whitespace-nowrap">
              Esteban Daudén
            </span>
          </a>

          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-bold uppercase tracking-wider text-[#111111] hover:underline underline-offset-4 decoration-[#FFCC00] decoration-2 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#mensajes"
              className="hidden sm:inline-flex items-center justify-center bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
            >
              Dejar un mensaje
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden border-2 border-[#111111] text-[#111111] px-3 py-1.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
              aria-expanded={mobileMenuOpen}
              aria-label="Abrir menú de navegación"
            >
              {mobileMenuOpen ? 'Cerrar' : 'Menú'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navegación móvil"
            className="lg:hidden bg-white border-t border-[#E4E4E7] px-5 py-4 space-y-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 text-sm font-bold uppercase tracking-wider text-[#111111] border-b border-[#F4F4F5] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#mensajes"
              onClick={() => setMobileMenuOpen(false)}
              className="block mt-3 text-center bg-[#111111] text-white py-3 text-xs font-bold uppercase tracking-wider"
            >
              Dejar un mensaje
            </a>
          </nav>
        )}
      </header>

      <main>
        {/* 2. HERO EN 2 COLUMNAS SOBRE BLANCO PURO */}
        <section id="inicio" className="bg-white pt-10 pb-16 md:pt-16 md:pb-24 overflow-x-clip">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left column */}
              <div className="lg:col-span-6">
                <h1 className="font-display text-[4rem] sm:text-[5.5rem] lg:text-[6.25rem] uppercase leading-[0.88] text-[#111111]">
                  Hasta aquí
                  <br />
                  <span className="inline-block bg-[#FFCC00] px-3 pt-0.5 pb-1 -rotate-1 mt-1.5">
                    mi carrito.
                  </span>
                </h1>

                <p className="text-xl sm:text-2xl font-bold text-[#111111] mt-7 leading-snug max-w-lg">
                  Cuatro años, miles de cambios y una última actualización antes de cerrar sesión.
                </p>

                <p className="text-base sm:text-lg text-[#52525B] mt-4 leading-relaxed max-w-lg">
                  Después de tantas campañas, portadas, promociones y urgencias de última hora, toca despedirme de la etapa que mejor sabor de boca me ha dejado junto a un equipo inolvidable.
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <a
                    href="#balance"
                    className="inline-flex items-center justify-center bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                  >
                    Ver mis 4 años
                  </a>
                  <a
                    href="#mensajes"
                    className="inline-flex items-center justify-center border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#F4F4F5] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                  >
                    Dejar comentario
                  </a>
                  <a
                    href="#minijuego"
                    className="inline-flex items-center justify-center bg-[#FFCC00] text-[#111111] hover:bg-[#111111] hover:text-white px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                  >
                    Fuga de oficina
                  </a>
                </div>

                {/* Team portraits strip */}
                <div className="mt-10 pt-6 border-t border-[#E4E4E7] flex items-center gap-4 max-w-md">
                  <div className="flex -space-x-2.5 shrink-0">
                    {TEAM_DATA.map((p) => (
                      <div
                        key={p.id}
                        className="w-10 h-10 rounded-full border-2 border-white bg-[#FFCC00] overflow-hidden"
                      >
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#52525B] leading-snug">
                    <strong className="text-[#111111]">Lo mejor de estos años no estaba en el catálogo,</strong>{' '}
                    sino al otro lado de la mesa cada mañana.
                  </p>
                </div>
              </div>

              {/* Right column: Arched portrait with Esteban's avatar + yellow sticker + barcode tag cleanly below */}
              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[400px] pt-6 pl-4 sm:pl-8">
                  {/* Tilted yellow circular sticker */}
                  <div
                    className="absolute top-0 left-0 sm:left-1 z-20 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#FFCC00] border-2 border-[#111111] -rotate-12 flex flex-col items-center justify-center text-center shadow-md select-none"
                    aria-hidden="true"
                  >
                    <span className="font-display text-lg sm:text-xl uppercase leading-[0.95] text-[#111111]">
                      Edición
                      <br />
                      limitada
                    </span>
                  </div>

                  {/* Arched portrait container with dedicated solid dark caption band */}
                  <div className="relative rounded-t-[190px] rounded-b-xl overflow-hidden border-2 border-[#111111] bg-[#F4F4F5] w-full shadow-lg flex flex-col">
                    <div className="aspect-[4/4.3] w-full flex items-end justify-center pt-6">
                      <img
                        src={IMAGES.hero}
                        alt="Retrato de Esteban Daudén sosteniendo un vinilo de Fnac"
                        className="w-[92%] h-[92%] object-contain object-bottom"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="bg-[#111111] px-5 py-4 flex items-center justify-between gap-3 border-t-2 border-[#111111]">
                      <p className="font-display text-2xl sm:text-3xl uppercase text-white leading-none">
                        Esteban Daudén
                      </p>
                      <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#FFCC00] text-right leading-tight">
                        Fnac España / 2022–2026
                      </p>
                    </div>
                  </div>

                  {/* White barcode card placed cleanly underneath with zero overlap */}
                  <div className="mt-4 -ml-2 sm:-ml-6 bg-white border-2 border-[#111111] p-3.5 -rotate-1 w-[250px] sm:w-[270px] shadow-lg">
                    <span className="inline-block bg-[#111111] text-white font-mono-tabular text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                      Últimas unidades
                    </span>
                    <p className="text-xs font-bold text-[#111111] leading-snug mt-1.5">
                      1 web merchandiser y 4 años de historias compartidas.
                    </p>
                    <div
                      className="h-6 w-full flex items-stretch gap-[2px] mt-2 overflow-hidden"
                      aria-hidden="true"
                    >
                      {[3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3].map(
                        (w, idx) => (
                          <span
                            key={idx}
                            className="bg-[#111111] block"
                            style={{ width: `${w * 2}px` }}
                          />
                        )
                      )}
                    </div>
                    <p className="font-mono-tabular text-[9px] uppercase tracking-wider text-[#52525B] mt-1.5">
                      REF ESTEBAN-22-26 / SIN DEVOLUCIÓN
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BANDA AMARILLA (TICKER / MARQUEE) A TODO ANCHO */}
        <div
          className="bg-[#FFCC00] text-[#111111] border-y-2 border-[#111111] py-3.5 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div className="animate-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {MARQUEE_PHRASES.map((phrase) => (
                  <span
                    key={`${dup}-${phrase}`}
                    className="font-display text-3xl uppercase tracking-wide inline-flex items-center"
                  >
                    <span className="px-6 sm:px-8">{phrase}</span>
                    <span className="font-mono-tabular text-xl font-bold opacity-55">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 4. TIMELINE EDITORIAL "CUATRO AÑOS. MUCHO EN EL CARRITO." */}
        <section id="balance" className="bg-white py-20 md:py-24 border-b border-[#E4E4E7]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.9] text-[#111111]">
                Cuatro años. Mucho en el carrito.
              </h2>
              <p className="font-mono-tabular text-xs sm:text-sm uppercase tracking-wider text-[#52525B]">
                De la 2ª planta en 2022 rumbo a Nicaragua en 2026
              </p>
            </div>

            {/* Responsive Timeline: vertical rail on mobile, horizontal 5-stop rail on desktop */}
            <div className="relative">
              {/* Desktop horizontal connector rail */}
              <div
                className="hidden lg:block absolute top-6 left-6 right-6 h-[3px] bg-[#111111]"
                aria-hidden="true"
              />
              {/* Mobile vertical connector rail */}
              <div
                className="lg:hidden absolute top-4 bottom-4 left-[23px] w-[3px] bg-[#111111]"
                aria-hidden="true"
              />

              <ol className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-6 relative">
                {YEAR_MILESTONES.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <li
                      key={item.year}
                      className="flex lg:flex-col items-start gap-5 lg:gap-0 relative"
                    >
                      {/* Timeline Node */}
                      <div
                        className={`w-12 h-12 shrink-0 border-2 border-[#111111] flex items-center justify-center z-10 transition-transform duration-200 hover:-translate-y-1 ${
                          item.highlight
                            ? 'bg-[#111111] text-[#FFCC00]'
                            : 'bg-[#FFCC00] text-[#111111]'
                        }`}
                      >
                        <IconComponent className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                      </div>

                      {/* Milestone Body */}
                      <div className="lg:mt-5 pt-0.5 lg:pt-0">
                        <span
                          className={`inline-block font-display text-3xl uppercase leading-none ${
                            item.highlight
                              ? 'bg-[#FFCC00] text-[#111111] px-2 py-0.5'
                              : 'text-[#111111]'
                          }`}
                        >
                          {item.year}
                        </span>
                        <h3 className="font-display text-xl sm:text-2xl uppercase text-[#111111] leading-tight mt-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#52525B] mt-1 leading-snug max-w-[220px]">
                          {item.text}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. "MIS GREATEST HITS." (3x2 BANNERS UNIFORMES 2026) */}
        <section id="hits" className="bg-white py-20 md:py-28">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.92] text-[#111111]">
                  Mis Greatest Hits.
                </h2>
                <p className="text-base sm:text-lg text-[#52525B] mt-3 leading-relaxed">
                  Seis campañas de 2026 que guardo con especial cariño. Pulsa sobre cualquiera para leer la anécdota interna.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#52525B]">
                Selección 2026
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROJECTS_DATA.map((project) => {
                const resolvedImage = project.image;
                const isContainBottom = project.imageFit === 'contain-bottom';

                return (
                  <article key={project.id} className="group h-full">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="w-full h-full flex flex-col border-2 border-[#111111] bg-white text-left cursor-pointer focus-visible:outline-2 hover:-translate-y-1 transition-transform duration-200"
                    >
                      <div
                        className="w-full aspect-[480/302] overflow-hidden border-b-2 border-[#111111] flex items-center justify-center shrink-0"
                        style={{ backgroundColor: project.imageBg || '#111111' }}
                      >
                        {resolvedImage ? (
                          <img
                            src={resolvedImage}
                            alt={project.imageAlt}
                            loading="lazy"
                            decoding="async"
                            className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                              isContainBottom
                                ? 'object-contain object-center'
                                : 'object-cover object-center'
                            }`}
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <ProjectPoster project={project} />
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="inline-block bg-[#FFCC00] text-[#111111] font-mono-tabular text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5">
                            {project.category} / {project.year}
                          </span>
                          <h3 className="font-display text-3xl uppercase text-[#111111] leading-[0.95] mt-2.5 group-hover:underline underline-offset-4 decoration-[#FFCC00] decoration-2">
                            {project.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#52525B] mt-2 line-clamp-2 leading-snug">
                            {project.short}
                          </p>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. "EL EQUIPO. LOS SEIS DE SIEMPRE." (GRIS NEUTRO FRÍO #F4F4F5) */}
        <section id="equipo" className="bg-[#F4F4F5] py-20 md:py-28 border-y border-[#E4E4E7]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="max-w-2xl">
                <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.92] text-[#111111]">
                  El equipo. Los seis de siempre.
                </h2>
                <p className="text-base sm:text-lg text-[#52525B] mt-3 leading-relaxed">
                  Las personas con las que he compartido cada mañana, cada cierre de campaña y las mejores risas de la semana.
                </p>
              </div>
              <span className="font-mono-tabular text-xs uppercase tracking-wider text-[#52525B] lg:hidden">
                Desliza en horizontal
              </span>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-5 pb-4 editorial-scroll -mx-5 px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:pb-0">
              {TEAM_DATA.map((person) => (
                <article
                  key={person.id}
                  className="min-w-[205px] sm:min-w-[220px] lg:min-w-0 snap-start flex flex-col"
                >
                  <div className="text-left flex-1 flex flex-col">
                    <div
                      className={`aspect-[4/5] w-full overflow-hidden flex items-end justify-center ${getTeamCardBg(
                        person.accent
                      )}`}
                    >
                      {person.image && (
                        <img
                          src={person.image}
                          alt={`Retrato de ${person.name}`}
                          loading="lazy"
                          decoding="async"
                          className="w-[94%] h-[94%] object-contain object-bottom"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>

                    <div className="pt-3.5">
                      <h3 className="font-display text-3xl uppercase text-[#111111] leading-none">
                        {person.name}
                      </h3>
                      <p className="text-sm text-[#52525B] leading-snug mt-1.5">
                        {person.quote}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PERFIL "ESTEBAN DAUDÉN." (SOBRE BLANCO, 2 COLUMNAS CON CINTA AMARILLA INCLINADA) */}
        <section id="perfil" className="bg-white py-20 md:py-28">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <div className="relative pt-4">
                  {/* Tilted yellow tape/sticker over Esteban's photo */}
                  <div
                    className="absolute top-0 left-6 z-20 bg-[#FFCC00] text-[#111111] border-2 border-[#111111] px-4 py-1.5 -rotate-3 font-mono-tabular text-xs font-bold uppercase tracking-wider shadow-sm select-none"
                    aria-hidden="true"
                  >
                    Web Merchandiser / 2022–2026
                  </div>

                  <div className="aspect-[4/5] w-full overflow-hidden border-2 border-[#111111] bg-[#F4F4F5]">
                    <img
                      src={IMAGES.manifesto}
                      alt="Esteban Daudén en su mesa de la oficina"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-[50%_35%]"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <p className="mt-3 text-xs text-[#52525B]">
                    Esteban en su puesto de la oficina
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <h2 className="font-display text-5xl sm:text-6xl lg:text-[4.75rem] uppercase leading-[0.9] text-[#111111]">
                  Esteban Daudén.
                </h2>

                <div className="space-y-4 mt-6 text-base sm:text-lg text-[#111111] leading-relaxed">
                  <p>
                    Durante estos cuatro años he disfrutado preparando escaparates digitales, ajustando titulares hasta el último minuto y buscando siempre que cada campaña tuviera ritmo y cercanía.
                  </p>
                  <p className="text-[#52525B]">
                    Lo que mejor me llevo no cabe en ninguna carpeta compartida: es la tranquilidad de saber que en este equipo siempre había alguien dispuesto a echarte un cable, compartir un café o soltar una broma justo cuando más hacía falta.
                  </p>
                </div>

                {/* Compact card for Nilo — remote-work assistant with center-cropped circular video */}
                <div className="mt-7 max-w-md border-2 border-[#111111] bg-[#F4F4F5] p-3.5 sm:p-4 flex items-center gap-4 shadow-[4px_4px_0px_#111111]">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-full border-2 border-[#111111] bg-[#111111] overflow-hidden relative">
                    <video
                      ref={niloVideoRef}
                      src={`/assets/aistudio/MicrosoftTeams-video_7aa3384b.mp4#t=${NILO_START_SEC}`}
                      autoPlay
                      muted={niloMuted}
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={handleNiloLoadedMetadata}
                      onTimeUpdate={handleNiloTimeUpdate}
                      onEnded={handleNiloTimeUpdate}
                      aria-label="Vídeo de Nilo, el gato naranja de Esteban y asistente de teletrabajo"
                      className="w-full h-full object-cover object-center scale-[1.21]"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block bg-[#FFCC00] text-[#111111] font-mono-tabular text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                      Asistente de teletrabajo
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl uppercase text-[#111111] leading-[0.92] mt-1.5">
                      Nilo
                    </h3>
                    <p className="text-xs sm:text-sm text-[#52525B] leading-snug mt-1">
                      Supervisor felino de reuniones, guardián del teclado y alma de la oficina en casa.
                    </p>
                    <button
                      type="button"
                      onClick={toggleNiloSound}
                      className="mt-2.5 inline-flex items-center gap-1.5 border border-[#111111] bg-white hover:bg-[#111111] hover:text-[#FFCC00] text-[#111111] px-2.5 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {niloMuted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                          Activar sonido
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Silenciar
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3.5 mt-8">
                  <a
                    href="#minijuego"
                    className="bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                  >
                    Jugar a la fuga de oficina
                  </a>
                  <a
                    href="#mensajes"
                    className="border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#F4F4F5] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                  >
                    Escribir en el muro
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7B. ÁLBUM DE RECUERDOS (SOLO FOTOS EN CUADRADOS PEQUEÑOS CON GALERÍA AMPLIABLE) */}
        <section id="album" className="bg-[#F4F4F5] py-20 md:py-24 border-t border-[#E4E4E7]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.92] text-[#111111]">
                Álbum de recuerdos.
              </h2>
              <p className="text-base sm:text-lg text-[#52525B] mt-3 leading-relaxed">
                Pulsa cualquier foto para ampliarla y pasar por toda la galería.
              </p>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {MEMORIES_DATA.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setActiveCollagePhoto(null);
                    setSelectedMemoryIndex(idx);
                  }}
                  aria-label={`Ampliar foto: ${photo.alt}`}
                  className="group aspect-square w-full overflow-hidden border-2 border-[#111111] bg-[#111111] shadow-[3px_3px_0px_#111111] hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer focus-visible:outline-2"
                >
                  {photo.collage && photo.collage.length > 0 ? (
                    <div className="w-full h-full grid grid-rows-[3fr_4fr_3fr] gap-[2px] bg-[#111111]">
                      <div className="grid grid-cols-3 gap-[2px] min-h-0">
                        {photo.collage.slice(0, 3).map((item) => (
                          <img
                            key={item.src}
                            src={item.thumb || item.src}
                            alt={item.alt}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-[2px] min-h-0">
                        {photo.collage.slice(3, 5).map((item) => (
                          <img
                            key={item.src}
                            src={item.thumb || item.src}
                            alt={item.alt}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-[2px] min-h-0">
                        {photo.collage.slice(5, 8).map((item) => (
                          <img
                            key={item.src}
                            src={item.thumb || item.src}
                            alt={item.alt}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <img
                      src={photo.thumb || photo.src}
                      alt={photo.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      style={{ objectPosition: photo.objectPosition || '50% 50%' }}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 8. MINIJUEGO "LA GRAN ESCAPADA: HORA 16:45" (BLOQUE NEGRO PURO) */}
        <section id="minijuego" className="bg-[#111111] text-white py-20 md:py-28">
          <div className="max-w-[1100px] mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.92] text-white">
                La Gran Escapada:{' '}
                <span className="text-[#FFCC00]">Hora 16:45</span>
              </h2>
              <p className="text-base sm:text-lg text-[#D4D4D8] mt-4 leading-relaxed">
                Atraviesa la oficina de mañana, el despacho de Yago, el comedor a las 14:00 y baja al garaje subterráneo hasta llegar a tu coche con la barra de vida intacta.
              </p>
            </div>

            <OfficeRunner isTropicalMode={false} />
          </div>
        </section>

        {/* 9. QUIZ "¿CUÁNTO ME CONOCES?" (BLOQUE LILA #C9C0EC, 2 COLUMNAS) */}
        <Quiz onToast={addToast} />

        {/* 10. "MIS ÚLTIMOS CUPONES." (BLOQUE AMARILLO #FFCC00, 3 VALES RECORTABLES) */}
        <section id="cupones" className="bg-[#FFCC00] text-[#111111] py-20 md:py-28 border-y-2 border-[#111111]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.92] text-[#111111]">
                Mis últimos cupones.
              </h2>
              <p className="text-base sm:text-lg text-[#111111] mt-3 leading-relaxed">
                Tres vales recortables sin letra pequeña para seguir conectados incluso con el Atlántico de por medio.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {COUPONS_DATA.map((coupon) => {
                const isRedeemed = redeemedCoupons.includes(coupon.id);

                return (
                  <article
                    key={coupon.id}
                    className="relative bg-white text-[#111111] border-2 border-dashed border-[#111111] p-6 sm:p-7 flex flex-col justify-between"
                  >
                    <span
                      className="absolute top-1/2 -left-3.5 -translate-y-1/2 w-7 h-7 rounded-full bg-[#FFCC00] border-r-2 border-[#111111]"
                      aria-hidden="true"
                    />
                    <span
                      className="absolute top-1/2 -right-3.5 -translate-y-1/2 w-7 h-7 rounded-full bg-[#FFCC00] border-l-2 border-[#111111]"
                      aria-hidden="true"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-2 pb-4 border-b border-dashed border-[#111111]/30">
                        <span className="font-mono-tabular text-xs font-bold uppercase tracking-widest bg-[#111111] text-[#FFCC00] px-2.5 py-1">
                          {coupon.code}
                        </span>
                        <span className="font-mono-tabular text-[11px] uppercase text-[#52525B]">
                          {coupon.validity}
                        </span>
                      </div>

                      <h3 className="font-display text-3xl uppercase text-[#111111] leading-tight mt-5">
                        {coupon.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#52525B] leading-relaxed mt-3">
                        {coupon.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-dashed border-[#111111]/30 flex items-center justify-between gap-3">
                      <span className="font-mono-tabular text-xs uppercase text-[#52525B]">
                        {isRedeemed ? 'Cupón guardado' : 'Disponible'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleRedeemCoupon(coupon.id, coupon.code, coupon.redeemNote)
                        }
                        className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isRedeemed
                            ? 'bg-[#FFCC00] text-[#111111] border border-[#111111]'
                            : 'bg-[#111111] text-white hover:bg-[#FFCC00] hover:text-[#111111]'
                        }`}
                      >
                        {isRedeemed ? 'Código copiado' : 'Canjear vale'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. "ESTO TAMBIÉN SONABA DE FONDO." (BLOQUE CARBÓN #1C1C1C, 2 COLUMNAS) */}
        <Playlist />

        {/* 12. "DEJA TU MENSAJE." (SOBRE BLANCO + POST-ITS PASTEL) */}
        <CommentsSection onToast={addToast} />

        {/* 13. CIERRE AMARILLO + 14. FOOTER NEGRO MINIMALISTA */}
        <CheckoutSection onOpenModal={setActiveModal} />
      </main>

      {/* Modal de Greatest Hits */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedProjectId(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <div
            className="bg-white text-[#111111] max-w-2xl w-full border-2 border-[#111111] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="aspect-[480/302] w-full border-b-2 border-[#111111] overflow-hidden flex items-center justify-center"
              style={{ backgroundColor: selectedProject.imageBg || '#111111' }}
            >
              {selectedProject.image ? (
                <img
                  src={selectedProject.image}
                  alt={selectedProject.imageAlt}
                  className={`w-full h-full ${
                    selectedProject.imageFit === 'contain-bottom'
                      ? 'object-contain object-center'
                      : 'object-cover object-center'
                  }`}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <ProjectPoster project={selectedProject} />
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#52525B]">
                    {selectedProject.category} / {selectedProject.year}
                  </p>
                  <h3
                    id="project-modal-title"
                    className="font-display text-3xl sm:text-4xl uppercase text-[#111111] mt-1 leading-none"
                  >
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(null)}
                  className="border-2 border-[#111111] px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-colors shrink-0 cursor-pointer"
                >
                  Cerrar
                </button>
              </div>

              <p className="text-base text-[#111111] leading-relaxed mt-5">
                {selectedProject.story}
              </p>

              <div className="mt-5 p-4 bg-[#F4F4F5] border border-[#E4E4E7]">
                <p className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#52525B] mb-1.5">
                  Anécdota interna
                </p>
                <p className="text-sm text-[#111111] leading-relaxed">
                  {selectedProject.anecdote}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E4E4E7] flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(null)}
                  className="text-xs font-bold uppercase tracking-wider text-[#111111] underline underline-offset-4 decoration-[#FFCC00] decoration-2 cursor-pointer"
                >
                  Volver a la galería
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox de galería de Álbum de recuerdos */}
      {selectedMemory && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-8"
          onClick={() => {
            setActiveCollagePhoto(null);
            setSelectedMemoryIndex(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Galería del álbum de recuerdos"
        >
          <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2">
            {activeCollagePhoto && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCollagePhoto(null);
                }}
                className="bg-[#FFCC00] text-[#111111] border-2 border-[#111111] px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
              >
                Ver collage
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveCollagePhoto(null);
                setSelectedMemoryIndex(null);
              }}
              className="bg-white text-[#111111] border-2 border-[#111111] px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-[#FFCC00] transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          {!activeCollagePhoto && MEMORIES_DATA.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrevMemory();
              }}
              aria-label="Foto anterior"
              className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#FFCC00] flex items-center justify-center transition-colors cursor-pointer shadow-md"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>
          )}

          <div
            className="max-w-5xl max-h-[85vh] w-full flex items-center justify-center px-12 sm:px-16"
            onClick={(e) => e.stopPropagation()}
          >
            {activeCollagePhoto ? (
              <img
                src={activeCollagePhoto.src}
                alt={activeCollagePhoto.alt}
                className="max-w-full max-h-[85vh] object-contain border-2 border-white bg-[#111111] shadow-2xl"
                referrerPolicy="no-referrer"
              />
            ) : selectedMemory.collage && selectedMemory.collage.length > 0 ? (
              <div className="w-full max-h-[85vh] overflow-y-auto bg-[#111111] border-2 border-white p-2 sm:p-3 shadow-2xl">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                  {selectedMemory.collage.map((item) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setActiveCollagePhoto({ src: item.src, alt: item.alt })}
                      aria-label={`Ampliar escena: ${item.alt}`}
                      className="group aspect-[4/3] w-full overflow-hidden border border-white/25 hover:border-[#FFCC00] bg-[#1C1C1C] cursor-pointer transition-colors"
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <img
                src={selectedMemory.src}
                alt={selectedMemory.alt}
                className="max-w-full max-h-[85vh] object-contain border-2 border-white bg-[#111111] shadow-2xl"
                referrerPolicy="no-referrer"
              />
            )}
          </div>

          {!activeCollagePhoto && MEMORIES_DATA.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNextMemory();
              }}
              aria-label="Foto siguiente"
              className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#FFCC00] flex items-center justify-center transition-colors cursor-pointer shadow-md"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Modal genérico de cierre */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="generic-modal-title"
        >
          <div
            className={`bg-white text-[#111111] ${
              activeModal.wide ? 'max-w-2xl' : 'max-w-lg'
            } w-full border-2 border-[#111111] p-6 sm:p-8 max-h-[90vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
              <h3
                id="generic-modal-title"
                className="font-display text-3xl uppercase text-[#111111] leading-none"
              >
                {activeModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="border-2 border-[#111111] px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="mt-5">{activeModal.body}</div>
          </div>
        </div>
      )}

      {/* Notificaciones discretas */}
      <div
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-xs w-full pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto bg-[#111111] text-white border-2 border-[#FFCC00] px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 shadow-lg"
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-xs font-mono-tabular uppercase tracking-wider text-[#FFCC00] hover:underline shrink-0 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
