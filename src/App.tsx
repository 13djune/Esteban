import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  IMAGES,
  PROJECTS_DATA,
  TEAM_DATA,
  ACHIEVEMENTS_DATA,
  COUPONS_DATA,
  ProjectItem,
  TeamPerson,
} from './data/mockData';
import { testConnection } from './firebase';
import { OfficeRunner } from './components/OfficeRunner';
import { CommentsSection } from './components/CommentsSection';
import { TropicalEasterEgg } from './components/TropicalEasterEgg';
import { Quiz } from './components/Quiz';
import { Roulette } from './components/Roulette';
import { Playlist } from './components/Playlist';
import { CheckoutSection } from './components/CheckoutModal';
import { playNicaraguaMarimbaTune } from './utils/audio';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [isTropicalMode, setIsTropicalMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('esteban_tropical_nica') === 'true';
    } catch {
      return false;
    }
  });

  const [toasts, setToasts] = useState<{ id: string; text: string }[]>([]);
  const [showRunnerModal, setShowRunnerModal] = useState(false);
  const [activeModal, setActiveModal] = useState<{
    title: string;
    body: React.ReactNode;
  } | null>(null);

  const [isFavorite, setIsFavorite] = useState<boolean>(() => {
    try {
      return localStorage.getItem('esteban_favorite') === 'true';
    } catch {
      return false;
    }
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<Set<number>>(new Set());
  const [isContentReady, setIsContentReady] = useState(false);

  // Carousel team ref
  const teamRailRef = useRef<HTMLDivElement>(null);

  // Parallax ref
  const heroArchRef = useRef<HTMLDivElement>(null);

  // GSAP animation container refs
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const toastContainerRef = useRef<HTMLDivElement>(null);

  // Skeleton loading state initialization: prevents cumulative layout shift (CLS)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsContentReady(true);
    }, 280);
    return () => clearTimeout(timer);
  }, []);

  // GSAP: Animate key landing sections and page components without delaying content
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Immediate, non-blocking hero entrance with clearProps to guarantee all info is visible
      gsap.from('.gsap-header', {
        y: -15,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'all',
      });

      gsap.from('.gsap-hero-title', {
        y: 20,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'all',
      });

      gsap.from('.gsap-hero-desc', {
        y: 15,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'all',
      });

      gsap.from('.gsap-hero-btn', {
        scale: 0.94,
        stagger: 0.04,
        duration: 0.3,
        ease: 'back.out(1.5)',
        clearProps: 'all',
      });

      gsap.from('.gsap-hero-visual', {
        scale: 0.95,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'all',
      });

      // Floating idle loop on edition badge
      gsap.to('.gsap-float-badge', {
        y: -6,
        rotation: -8,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Shimmering stars in year strip
      gsap.to('.gsap-star-shimmer', {
        scale: 1.3,
        color: '#ffffff',
        stagger: 0.25,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, pageContainerRef);

    return () => ctx.revert();
  }, []);

  // GSAP ScrollTrigger: Subtle fade-in and slide-up across main sections on scroll
  useEffect(() => {
    if (!isContentReady) return;

    const ctx = gsap.context(() => {
      // 1. Cifras Section (Stats cards)
      gsap.from('#cifras .gsap-stat-card', {
        scrollTrigger: {
          trigger: '#cifras',
          start: 'top 85%',
          once: true,
        },
        y: 22,
        opacity: 0,
        stagger: 0.05,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'all',
      });

      // 2. Hits Section (Project cards)
      gsap.from('#hits .gsap-project-card', {
        scrollTrigger: {
          trigger: '#hits',
          start: 'top 85%',
          once: true,
        },
        y: 28,
        opacity: 0,
        stagger: 0.07,
        duration: 0.5,
        ease: 'power2.out',
        clearProps: 'all',
      });

      // 3. Equipo Section (Team cards)
      gsap.from('#equipo .gsap-team-card', {
        scrollTrigger: {
          trigger: '#equipo',
          start: 'top 85%',
          once: true,
        },
        y: 28,
        opacity: 0,
        stagger: 0.06,
        duration: 0.5,
        ease: 'power2.out',
        clearProps: 'all',
      });

      // 4. Logros Section (Achievement cards)
      gsap.from('#logros .gsap-achievement-card', {
        scrollTrigger: {
          trigger: '#logros',
          start: 'top 85%',
          once: true,
        },
        y: 20,
        opacity: 0,
        stagger: 0.05,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'all',
      });

      ScrollTrigger.refresh();
    }, pageContainerRef);

    return () => ctx.revert();
  }, [isContentReady]);

  // GSAP: Animate new toast notifications with bounce
  useEffect(() => {
    if (toasts.length > 0 && toastContainerRef.current) {
      const lastToast = toastContainerRef.current.lastElementChild;
      if (lastToast) {
        gsap.fromTo(
          lastToast,
          { x: 80, opacity: 0, scale: 0.85 },
          { x: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' }
        );
      }
    }
  }, [toasts]);

  // Trigger toast notification
  const addToast = (text: string) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev.slice(-3), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  };

  // Test Firebase connection on mount
  useEffect(() => {
    testConnection().then((connected) => {
      if (connected) {
        console.log('Firebase Firestore conectado.');
      }
    });
  }, []);

  // Keyboard Easter egg listener: "NICA" or Konami code
  useEffect(() => {
    let keyBuffer: string[] = [];
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIdx = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      // Check "NICA"
      keyBuffer.push(e.key.toLowerCase());
      if (keyBuffer.length > 4) keyBuffer.shift();
      if (keyBuffer.join('') === 'nica') {
        toggleTropical();
        keyBuffer = [];
      }

      // Check Konami code
      if (e.key === konamiCode[konamiIdx]) {
        konamiIdx++;
        if (konamiIdx === konamiCode.length) {
          konamiIdx = 0;
          toggleTropical();
          addToast('🎮 ¡Easter Egg Desbloqueado! ¡Orgullo y sabor de Nicaragua!');
        }
      } else {
        konamiIdx = e.key === konamiCode[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTropicalMode]);

  // Toggle tropical mode
  const toggleTropical = () => {
    const next = !isTropicalMode;
    setIsTropicalMode(next);
    try {
      localStorage.setItem('esteban_tropical_nica', String(next));
    } catch {}

    if (next) {
      playNicaraguaMarimbaTune();
      confetti({
        particleCount: 85,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#0067c6', '#ffffff', '#ffd500', '#10b981'],
      });
      addToast('🇳🇮 ¡Easter Egg Activado: Modo Tropical de Nicaragua! ¡Ideay maje, qué deacachimba!');
    } else {
      addToast('Volviendo al modo clásico de oficina.');
    }
  };

  // Logo 5-click easter egg
  const handleLogoClick = () => {
    const next = logoClicks + 1;
    setLogoClicks(next);
    if (next === 5) {
      setLogoClicks(0);
      toggleTropical();
    } else {
      setTimeout(() => setLogoClicks(0), 2500);
    }
  };

  // Parallax effect on hero photo
  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroArchRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    heroArchRef.current.style.transform = `rotate(${3 + x * 2.5}deg) translate(${x * 8}px, ${y * 8}px)`;
  };

  const handleHeroMouseLeave = () => {
    if (!heroArchRef.current) return;
    heroArchRef.current.style.transform = 'rotate(3deg)';
  };

  // Team scroll
  const scrollTeam = (dir: number) => {
    if (!teamRailRef.current) return;
    teamRailRef.current.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  // Toggle favorite product
  const toggleFavorite = () => {
    const next = !isFavorite;
    setIsFavorite(next);
    try {
      localStorage.setItem('esteban_favorite', String(next));
    } catch {}
    addToast(
      next
        ? 'Añadido a tus favoritos. ¡El departamento de nostalgia te lo agradece!'
        : 'Quitado de tus favoritos. ¡Seguimos siendo grandes colegas!'
    );
  };

  // Unlock achievement
  const handleUnlockAchievement = (idx: number) => {
    setUnlockedAchievements((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
    addToast(`🏆 Logro desbloqueado: ${ACHIEVEMENTS_DATA[idx].title}`);
  };

  // Project details modal
  const openProjectModal = (proj: ProjectItem) => {
    setActiveModal({
      title: proj.title,
      body: (
        <div className="space-y-4">
          <img src={proj.image} alt={proj.title} className="w-full h-56 object-cover rounded-xl" />
          <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
            {proj.label}
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{proj.title}</h3>
          <p className="text-sm text-gray-700 leading-relaxed">{proj.story}</p>
          <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900 italic">
            💡 {proj.anecdote}
          </div>
        </div>
      ),
    });
  };

  // Team details modal
  const openPersonModal = (person: TeamPerson) => {
    setActiveModal({
      title: person.name,
      body: (
        <div className="space-y-4">
          <div className="flex gap-4 items-center">
            <img src={person.image} alt={person.name} className="w-20 h-20 rounded-xl object-cover" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider bg-yellow-400 px-2 py-0.5 rounded text-black inline-block mb-1">
                {person.tag}
              </span>
              <h3 className="text-xl font-bold text-gray-900">{person.title}</h3>
              <p className="text-xs text-gray-500">{person.name}</p>
            </div>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">{person.description}</p>
          <div className="p-3 bg-gray-100 rounded-lg text-xs font-semibold text-gray-800">
            ⭐ {person.badge}
          </div>
        </div>
      ),
    });
  };

  return (
    <div
      ref={pageContainerRef}
      className={`min-h-screen text-[#191919] font-['DM_Sans',sans-serif] selection:bg-yellow-400 selection:text-black transition-colors duration-500 ${
        isTropicalMode ? 'bg-[#f0f9ff]' : 'bg-[#f7f5ef]'
      }`}
    >
      {/* Top Banner Notice */}
      <div className={`text-center py-2 px-4 text-xs tracking-wider transition-colors ${
        isTropicalMode ? 'bg-blue-900 text-blue-100 font-semibold' : 'bg-[#191919] text-[#e5e4dd]'
      }`}>
        {isTropicalMode ? (
          <span>
            🇳🇮 ¡Ideay! Este producto dejará de estar disponible próximamente.{' '}
            <strong className="text-yellow-300">Gracias por estos 4 años de puro cariño y buena vibra.</strong>
          </span>
        ) : (
          <span>
            Este producto dejará de estar disponible próximamente.{' '}
            <strong className="text-yellow-400">Gracias por estos 4 años de confianza.</strong>
          </span>
        )}
      </div>

      {/* Floating Tropical Easter Egg Pill (Completely removed from the header) */}
      <TropicalEasterEgg
        isTropicalMode={isTropicalMode}
        onToggleTropical={toggleTropical}
        onOpenRunner={() => setShowRunnerModal(true)}
      />

      {/* Clean, Perfectly Aligned Header */}
      <header className="sticky top-0 z-40 bg-[#f7f5ef]/95 backdrop-blur-md border-b border-[#dcdad1] gsap-header">
        <div className="max-w-7xl mx-auto px-6 h-[82px] flex items-center justify-between gap-6">
          
          {/* Brand Logo (Left) */}
          <div
            className="flex items-center gap-3.5 flex-shrink-0 cursor-pointer select-none group"
            onClick={handleLogoClick}
            title="Haz 5 clics para el Easter Egg"
          >
            <div className="w-[52px] h-[52px] bg-[#ffd500] text-white flex items-center justify-center font-['Arial',sans-serif] font-black italic text-3xl -rotate-3 rounded-none shadow-sm group-hover:rotate-0 transition-transform">
              fnac
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-['DM_Sans'] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#191919] leading-tight">
                {isTropicalMode ? '¡HASTA AQUÍ MI CARRETA!' : 'LA ÚLTIMA CAMPAÑA'}
              </span>
              <span className="text-[10px] text-[#68675f] font-medium tracking-wide">
                Esteban Daudén · 2022—2026
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-[11px] font-extrabold uppercase tracking-wider text-[#191919]">
            <a href="#cifras" className="hover:text-amber-600 transition-colors py-2">
              En cifras
            </a>
            <a href="#hits" className="hover:text-amber-600 transition-colors py-2">
              Greatest hits
            </a>
            <a href="#equipo" className="hover:text-amber-600 transition-colors py-2">
              El equipo
            </a>
            <a
              href="#runner-game"
              className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md transition-colors flex items-center gap-1.5 font-black"
            >
              <span>🏃</span>
              <span>Fuga de Oficina</span>
            </a>
            <a href="#quiz" className="hover:text-amber-600 transition-colors py-2">
              El quiz
            </a>
            <a href="#mensajes" className="hover:text-amber-600 transition-colors py-2">
              Comentarios
            </a>
          </nav>

          {/* Header Action Tools (Right) */}
          <div className="flex items-center gap-3.5 flex-shrink-0">
            {/* Direct Message Link Button */}
            <a
              href="#mensajes"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-[#191919] hover:bg-neutral-800 text-white text-[11px] font-extrabold uppercase tracking-wider rounded-none shadow-sm transition-transform active:scale-95"
            >
              <span>Dejar un mensaje</span>
              <span className="text-xs">↗</span>
            </a>

            {/* Cart Link with Badge */}
            <a
              href="#checkout"
              className="flex items-center gap-2 px-3 py-2 rounded text-[#191919] hover:bg-black/5 transition-colors cursor-pointer"
              title="Tu carrito: 4 años de grandes recuerdos"
            >
              <span className="text-xl">🛍️</span>
              <span className="w-5 h-5 rounded-full bg-[#ffd500] text-[#191919] text-xs font-black flex items-center justify-center">
                4
              </span>
            </a>

            {/* Mobile Burger Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-2xl text-gray-800 cursor-pointer"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#f7f5ef] border-t border-[#dcdad1] px-6 py-4 space-y-2">
            <a
              href="#cifras"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-extrabold uppercase tracking-wider text-gray-800"
            >
              En cifras
            </a>
            <a
              href="#hits"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-extrabold uppercase tracking-wider text-gray-800"
            >
              Greatest hits
            </a>
            <a
              href="#equipo"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-extrabold uppercase tracking-wider text-gray-800"
            >
              El equipo
            </a>
            <a
              href="#runner-game"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-black uppercase tracking-wider text-amber-800"
            >
              🏃 Fuga de la Oficina (Juego)
            </a>
            <a
              href="#quiz"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-extrabold uppercase tracking-wider text-gray-800"
            >
              El quiz
            </a>
            <a
              href="#mensajes"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-extrabold uppercase tracking-wider text-gray-800"
            >
              Comentarios
            </a>
            <a
              href="#checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-xs font-extrabold uppercase tracking-wider text-gray-800"
            >
              Finalizar compra
            </a>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="contenido">
        
        {/* HERO SECTION */}
        <section
          id="inicio"
          className="relative py-16 md:py-24 overflow-hidden"
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
        >
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Copy (Left) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="eyebrow flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#191919]">
                {isTropicalMode
                  ? 'ESTEBAN DAUDÉN / WEB MERCHANDISER / EDICIÓN TROPICAL NICARAGUA'
                  : 'ESTEBAN DAUDÉN / WEB MERCHANDISER / FNAC ESPAÑA'}
              </div>

              <h1 className="font-['Barlow_Condensed'] text-6xl sm:text-7xl md:text-8xl font-black tracking-tight leading-[0.88] text-[#191919] uppercase gsap-hero-title">
                {isTropicalMode ? '¡HASTA AQUÍ' : 'HASTA AQUÍ'}
                <br />
                <span className="relative inline-block z-10">
                  <span className="relative z-10">
                    {isTropicalMode ? 'MI CARRETA!' : 'MI CARRITO.'}
                  </span>
                  <span
                    className={`absolute inset-x-[-10px] top-[28%] bottom-0 -z-0 -rotate-2 rounded ${
                      isTropicalMode ? 'bg-blue-400' : 'bg-yellow-400'
                    }`}
                  />
                </span>
              </h1>

              <p className="text-xl md:text-2xl font-bold text-gray-900 leading-snug max-w-lg gsap-hero-desc">
                {isTropicalMode
                  ? '4 años de campañas, cafecito de Matagalpa y una despedida bien deacachimba.'
                  : '4 años, miles de cambios y una última actualización.'}
              </p>

              <p className="text-sm text-gray-600 leading-relaxed max-w-md gsap-hero-desc">
                Después de tantas campañas, landings, promociones y urgencias de última hora, ha llegado el momento de cerrar mi sesión con el mejor equipo del mundo.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#cifras"
                  className="gsap-hero-btn px-6 py-3.5 bg-[#191919] hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider rounded-none shadow-md transition-transform active:scale-95 flex items-center gap-2"
                >
                  <span>Ver mis 4 años</span>
                  <span>↓</span>
                </a>

                <a
                  href="#mensajes"
                  className="gsap-hero-btn px-6 py-3.5 bg-white hover:bg-gray-100 text-[#191919] font-bold text-xs uppercase tracking-wider rounded-none border border-gray-400 shadow-sm transition-transform active:scale-95 flex items-center gap-2"
                >
                  <span>Dejar comentario</span>
                  <span>✍️</span>
                </a>

                <a
                  href="#runner-game"
                  className="gsap-hero-btn px-6 py-3.5 bg-yellow-400 hover:bg-yellow-300 text-black font-black text-xs uppercase tracking-wider rounded-none shadow-md transition-transform active:scale-95 flex items-center gap-2"
                >
                  <span>🏃 Fuga de Oficina</span>
                </a>
              </div>

              {/* Social Proof Avatars */}
              <div className="flex items-center gap-3 pt-4">
                <div className="flex -space-x-2">
                  {TEAM_DATA.slice(0, 4).map((p, idx) => (
                    <img
                      key={idx}
                      src={p.image}
                      alt=""
                      className="w-8 h-8 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                </div>
                <div className="text-xs text-gray-600 leading-tight">
                  <strong className="block text-gray-900">
                    Lo mejor de estos años no estaba en el catálogo.
                  </strong>
                  Estaba al otro lado de la mesa.
                </div>
              </div>
            </div>

            {/* Visual Arch & Stickers (Right) */}
            <div className="lg:col-span-5 relative flex justify-center items-center min-h-[460px]">
              
              {/* Arch Photo Card */}
              <div
                ref={heroArchRef}
                className="gsap-hero-visual w-72 sm:w-80 h-[430px] rounded-t-[140px] rounded-b-xl overflow-hidden shadow-2xl border-2 border-black/10 bg-[#e5e4d9] relative rotate-3 transition-transform duration-300"
              >
                <img
                  src={isTropicalMode ? IMAGES.momotombo : IMAGES.hero}
                  alt="Esteban Daudén"
                  className="w-full h-full object-cover filter grayscale contrast-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                <div className="absolute bottom-6 right-5 text-right text-white z-10">
                  <div className="font-['Barlow_Condensed'] text-3xl font-black leading-tight uppercase">
                    {isTropicalMode ? 'VOLCÁN MOMOTOMBO' : 'ESTEBAN DAUDÉN'}
                  </div>
                  <div className="text-[10px] tracking-wider opacity-80 uppercase">
                    {isTropicalMode ? 'NICARAGUA TROPICAL' : 'FNAC ESPAÑA · 2022—2026'}
                  </div>
                </div>
              </div>

              {/* Circular Badge */}
              <div className="gsap-float-badge absolute -top-3 left-4 sm:left-2 w-28 h-28 rounded-full bg-yellow-400 text-black border-2 border-black shadow-lg flex items-center justify-center text-center font-['Barlow_Condensed'] text-xl font-black leading-none -rotate-12 z-20">
                {isTropicalMode ? 'EDICIÓN<br/>NICA' : 'EDICIÓN<br/>LIMITADA'}
              </div>

              {/* Product Sticker */}
              <div className="absolute bottom-2 left-0 sm:-left-4 bg-white text-black p-4 rounded-lg shadow-xl border border-gray-300 -rotate-6 w-52 z-20">
                <span className="bg-black text-white text-[9px] font-black uppercase px-2 py-0.5 rounded inline-block mb-1">
                  Últimas unidades
                </span>
                <p className="text-xs font-bold leading-tight m-0 mb-2">
                  1 web merchandiser.<br />4 años de historias.
                </p>
                <div className="h-6 w-full bg-[repeating-linear-gradient(90deg,#000_0_2px,transparent_2px_4px,#000_4px_6px,transparent_6px_8px,#000_8px_11px)]" />
                <span className="text-[8px] font-mono text-gray-500 block text-center mt-1">
                  REF. ESTEBAN-22-26 · SIN DEVOLUCIÓN
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* YEAR STRIP */}
        <div className="w-full bg-yellow-400 text-black font-['Barlow_Condensed'] text-2xl font-black py-4 overflow-x-auto whitespace-nowrap border-y-2 border-black flex items-center justify-around gap-6 px-6">
          <span><small className="text-xs font-sans font-bold">2022</small> APRENDER</span>
          <span className="gsap-star-shimmer inline-block">✳</span>
          <span><small className="text-xs font-sans font-bold">2023</small> CONSTRUIR</span>
          <span className="gsap-star-shimmer inline-block">✳</span>
          <span><small className="text-xs font-sans font-bold">2024</small> REINVENTAR</span>
          <span className="gsap-star-shimmer inline-block">✳</span>
          <span><small className="text-xs font-sans font-bold">2025</small> RESOLVER</span>
          <span className="gsap-star-shimmer inline-block">✳</span>
          <span><small className="text-xs font-sans font-bold">2026</small> {isTropicalMode ? 'DAR GRACIAS Y TOMAR PINOLILLO' : 'DAR LAS GRACIAS'}</span>
        </div>

        {/* EN CIFRAS (STATS) */}
        <section className="py-20 max-w-7xl mx-auto px-6" id="cifras">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919]">
                01 / El balance
              </div>
              <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-[#191919]">
                CUATRO AÑOS.<br />MUCHO EN<br />EL CARRITO.
              </h2>
              <p className="text-sm text-gray-600 max-w-sm leading-relaxed">
                Un resumen muy poco auditado de todo lo que ha pasado entre «lo subimos» y «ya está online».
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
              {[
                { val: '146', label: 'campañas publicadas' },
                { val: '2.840', label: 'banners creados' },
                { val: '918', label: 'cafés consumidos' },
                { val: '127', label: 'reuniones que pudieron ser emails' },
                { val: '63', label: 'urgencias de última hora' },
                { val: '∞', label: 'aprendizajes que me llevo' },
              ].map((s, idx) => (
                <div key={idx} className="bg-white p-5 rounded-none border border-gray-200 shadow-sm gsap-stat-card hover:shadow-md transition-shadow">
                  <div className="font-['Barlow_Condensed'] text-5xl md:text-6xl font-black text-[#191919] leading-none mb-2">
                    {s.val}
                  </div>
                  <div className="text-xs text-gray-600 font-medium leading-snug">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* GREATEST HITS */}
        <section className="py-20 bg-white border-y border-[#dcdad1]" id="hits">
          <div className="max-w-7xl mx-auto px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919] mb-2">
                  02 / Mi lado más comercial
                </div>
                <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-[#191919]">
                  MIS GREATEST HITS.
                </h2>
              </div>
              <p className="text-sm text-gray-600 max-w-sm leading-relaxed">
                De un «¿y si hacemos...?» a una campaña publicada. Haz clic en cada una para ver la historia detrás.
              </p>
            </div>

            {!isContentReady ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="relative rounded-xl overflow-hidden min-h-[340px] p-6 bg-neutral-200 border border-neutral-300 animate-pulse flex flex-col justify-end space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="h-4 w-28 bg-neutral-300 rounded" />
                      <div className="h-8 w-4/5 bg-neutral-300 rounded" />
                      <div className="h-3.5 w-full bg-neutral-300 rounded" />
                      <div className="h-3.5 w-2/3 bg-neutral-300 rounded" />
                      <div className="h-4 w-24 bg-neutral-300 rounded pt-1" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {PROJECTS_DATA.map((proj, idx) => (
                  <article
                    key={idx}
                    onClick={() => openProjectModal(proj)}
                    className="gsap-project-card group relative rounded-xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-end min-h-[340px] p-6 text-white"
                    style={{ backgroundColor: proj.color }}
                  >
                    <img
                      src={proj.image}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

                    <div className="relative z-10 space-y-2">
                      <span className="bg-yellow-400 text-black text-[10px] font-black uppercase px-2.5 py-0.5 rounded tracking-wider inline-block">
                        {proj.label}
                      </span>
                      <h3 className="font-['Barlow_Condensed'] text-3xl font-black leading-tight text-white group-hover:text-yellow-300 transition-colors">
                        {isTropicalMode && proj.tropicalTitle ? proj.tropicalTitle : proj.title}
                      </h3>
                      <p className="text-xs text-gray-200 line-clamp-2">
                        {isTropicalMode && proj.tropicalStory ? proj.tropicalStory : proj.short}
                      </p>
                      <span className="text-xs font-bold text-yellow-300 inline-flex items-center gap-1 pt-1">
                        Ver historia ➔
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* EL EQUIPO (5 MIEMBROS A LA VEZ) */}
        <section className="py-20 max-w-7xl mx-auto px-6 space-y-10" id="equipo">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919] mb-2">
                03 / Los 5 imprescindibles de Fnac
              </div>
              <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-[#191919]">
                EL EQUIPO.<br />LOS CINCO DE SIEMPRE.
              </h2>
            </div>
            <div className="flex items-center gap-2 bg-yellow-400 text-black px-3.5 py-1.5 rounded-none font-bold text-xs uppercase tracking-wider shadow-sm">
              <span>★</span>
              <span>5 / 5 Compañeros de confianza</span>
            </div>
          </div>

          {!isContentReady ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm flex flex-col justify-between animate-pulse"
                >
                  <div className="h-56 bg-neutral-200 relative">
                    <div className="absolute top-2.5 left-2.5 h-4 w-16 bg-neutral-300 rounded shadow" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="h-3 w-16 bg-neutral-200 rounded" />
                      <div className="h-4 w-4/5 bg-neutral-300 rounded" />
                      <div className="h-3 w-full bg-neutral-200 rounded" />
                      <div className="h-3 w-3/4 bg-neutral-200 rounded" />
                    </div>
                    <div className="pt-2 border-t border-gray-100">
                      <div className="h-3.5 w-24 bg-neutral-300 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
              {TEAM_DATA.map((person, idx) => (
                <div
                  key={idx}
                  onClick={() => openPersonModal(person)}
                  className="gsap-team-card bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="h-56 relative overflow-hidden bg-gray-200">
                    <img
                      src={person.image}
                      alt={person.name}
                      className="w-full h-full object-cover filter grayscale contrast-110 hover:grayscale-0 transition-all duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-sm text-black text-[9px] font-black uppercase px-2 py-0.5 rounded shadow">
                      {isTropicalMode && person.tropicalTag ? person.tropicalTag : person.tag}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="text-[11px] text-amber-500 font-bold mb-1">★★★★★ 5,0</div>
                      <h3 className="font-bold text-sm text-gray-900 leading-snug">
                        {isTropicalMode && person.tropicalTitle ? person.tropicalTitle : person.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 line-clamp-2 mt-1">
                        {person.description}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-gray-900 block pt-2 border-t border-gray-100">
                      {person.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* LOGROS DESBLOQUEADOS */}
        <section className="py-20 bg-[#20211e] text-[#f6f5ed]" id="logros">
          <div className="max-w-7xl mx-auto px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-yellow-400 mb-2">
                  04 / Se ha guardado tu progreso
                </div>
                <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-white">
                  LOGROS<br />DESBLOQUEADOS.
                </h2>
              </div>
              <div className="text-xs font-mono font-bold text-yellow-400">
                PARTIDA: FNAC ESPAÑA · 2022—2026 ({unlockedAchievements.size} / 6 ACTIVADOS)
              </div>
            </div>

            {!isContentReady ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="p-6 rounded-xl border border-white/10 bg-white/5 flex items-start gap-4 animate-pulse"
                  >
                    <div className="w-12 h-12 rounded-lg bg-white/10 flex-shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="h-3 w-24 bg-white/10 rounded" />
                      <div className="h-4 w-40 bg-white/20 rounded" />
                      <div className="h-3 w-full bg-white/10 rounded" />
                      <div className="h-3 w-4/5 bg-white/10 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ACHIEVEMENTS_DATA.map((ach, idx) => {
                  const isUnlocked = unlockedAchievements.has(idx);
                  return (
                    <div
                      key={idx}
                      onClick={() => handleUnlockAchievement(idx)}
                      className={`gsap-achievement-card p-6 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${
                        isUnlocked
                          ? 'bg-yellow-400/10 border-yellow-400 text-white shadow-md'
                          : 'bg-white/5 border-white/10 hover:border-white/30 text-gray-300'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg bg-yellow-400 text-black flex items-center justify-center text-2xl flex-shrink-0 shadow">
                        {idx === 0 ? '🔥' : idx === 1 ? '⚡' : idx === 2 ? '📊' : idx === 3 ? '🪄' : idx === 4 ? '🗂️' : '☀️'}
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-yellow-400 font-bold block">
                          {ach.category} {isUnlocked && '· ¡DESBLOQUEADO!'}
                        </span>
                        <h3 className="font-bold text-base text-white">
                          {isTropicalMode && ach.tropicalTitle ? ach.tropicalTitle : ach.title}
                        </h3>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          {ach.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* PRODUCT STICKER / ESTEBAN DESCATALOGADO */}
        <section className="py-20 max-w-7xl mx-auto px-6" id="producto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6 relative flex justify-center">
              <div className="w-80 sm:w-96 rounded-2xl overflow-hidden border-2 border-black bg-gray-200 shadow-xl relative">
                <img
                  src={isTropicalMode ? IMAGES.momotombo : IMAGES.hero}
                  alt="Esteban Daudén"
                  className="w-full h-[400px] object-cover filter grayscale contrast-110"
                />
                <div className="absolute top-1/2 -translate-y-1/2 right-4 bg-yellow-400 text-black border-2 border-black px-4 py-2 font-['Barlow_Condensed'] text-3xl font-black -rotate-12 shadow-lg">
                  {isTropicalMode ? '¡PINOLERO!' : 'DESCATALOGADO.'}
                </div>
                <div className="p-4 bg-white border-t border-black flex items-center justify-between">
                  <div>
                    <strong className="block text-xs font-bold uppercase text-gray-900">
                      ESTEBAN DAUDÉN
                    </strong>
                    <span className="text-[10px] text-gray-500 font-mono">
                      EDICIÓN FNAC · 2022—2026
                    </span>
                  </div>
                  <div className="h-5 w-24 bg-[repeating-linear-gradient(90deg,#000_0_2px,transparent_2px_4px,#000_4px_6px,transparent_6px_8px,#000_8px_11px)]" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#191919]">
                05 / Un producto fuera de catálogo
              </div>
              <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none text-[#191919]">
                ESTEBAN<br />DAUDÉN.
              </h2>
              <p className="text-sm text-gray-600 font-medium">
                Edición Fnac 2022–2026 · Web Merchandiser
              </p>
              <div className="text-sm font-bold text-gray-900">
                ★★★★★ <span className="text-xs text-gray-500 font-normal">Valoración del equipo (Inmejorable)</span>
              </div>

              <div className="pt-2 pb-4 border-t border-gray-300">
                <s className="text-xs text-gray-500 block">4 años en plantilla</s>
                <span className="font-['Barlow_Condensed'] text-4xl md:text-5xl font-black text-gray-900">
                  Valor incalculable.
                </span>
                <p className="text-xs text-emerald-800 font-semibold mt-1">
                  ● Próximamente en nuevos mercados y retos.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={toggleFavorite}
                  className={`px-5 py-3 rounded-none text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-sm ${
                    isFavorite
                      ? 'bg-red-500 text-white'
                      : 'bg-yellow-400 text-black hover:bg-yellow-300'
                  }`}
                >
                  <span>{isFavorite ? '❤️ En mis favoritos' : '🤍 Añadir a favoritos'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => addToast('Sin fecha de reposición. ¡Pero sigo disponible para un café!')}
                  className="px-5 py-3 bg-white hover:bg-gray-100 text-gray-800 border border-gray-400 rounded-none text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  🔔 Avisarme si vuelve
                </button>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed pt-2">
                Sin fecha de reposición. Con garantía de buenos recuerdos de por vida. El cariño del equipo no caduca.
              </p>
            </div>

          </div>
        </section>

        {/* OFFICE RUNNER ENDLESS PLATFORM GAME (REPLACES BUSCAMINAS) */}
        <section className="py-20 bg-gradient-to-b from-neutral-900 via-stone-900 to-black text-white" id="runner-game">
          <div className="max-w-4xl mx-auto px-6 text-center space-y-4 mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-400 text-black font-['Barlow_Condensed'] text-sm font-black uppercase tracking-wider rounded-none shadow">
              <span>🏃💨</span>
              <span>06 / Minijuego de Plataformas</span>
            </div>

            <h2 className="font-['Barlow_Condensed'] text-5xl md:text-6xl font-black uppercase tracking-tight text-white leading-none">
              {isTropicalMode ? '¡HACIA LA LIBERTAD TROPICAL!' : 'LA GRAN ESCAPADA: HORA 16:45'}
            </h2>

            <p className="text-sm text-gray-300 max-w-xl mx-auto leading-relaxed">
              Controla libremente a Esteban desde las 07:45 AM. Atraviesa el despacho de Yago, salta por el comedor, reúne los objetos de Ana, Susana, Laura, María, Belén y Henry, y cruza la puerta de salida a las 16:45 PM.
            </p>
          </div>

          <OfficeRunner isTropicalMode={isTropicalMode} />
        </section>

        {/* QUIZ INTERACTIVO */}
        <Quiz isTropicalMode={isTropicalMode} onToast={addToast} />

        {/* RULETA DEL "¿TE ACUERDAS?" */}
        <Roulette isTropicalMode={isTropicalMode} />

        {/* CUPONES DE DESPEDIDA */}
        <section className="py-20 bg-yellow-400 text-black border-y-2 border-black" id="cupones">
          <div className="max-w-6xl mx-auto px-6 space-y-10">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-widest opacity-80">
                08 / Promos que sí me llevo
              </div>
              <h2 className="font-['Barlow_Condensed'] text-6xl md:text-7xl font-black tracking-tight leading-none">
                MIS ÚLTIMOS CUPONES.
              </h2>
              <p className="text-sm text-neutral-800">
                Sin letra pequeña. Bueno, alguna hay, pero promete risas y cero reuniones.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {COUPONS_DATA.map((c, idx) => (
                <div
                  key={idx}
                  className="bg-[#f7f5ef] p-6 rounded-none border-2 border-black shadow-lg flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold">
                      {c.label}
                    </span>
                    <h3 className="font-['Barlow_Condensed'] text-3xl font-black leading-tight text-gray-900">
                      {c.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {c.subtitle}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-dashed border-gray-300 flex items-center justify-between">
                    <code className="text-xs font-mono font-bold bg-gray-200 px-2 py-1 rounded">
                      {c.code}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code).catch(() => {});
                        addToast(`¡Cupón ${c.code} copiado!`);
                      }}
                      className="text-xs font-bold text-gray-900 hover:text-amber-600 underline cursor-pointer"
                    >
                      Copiar código 📋
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PLAYLIST DE ESTOS AÑOS */}
        <Playlist isTropicalMode={isTropicalMode} />

        {/* REALTIME FIREBASE COMMENTS SECTION (Text & Date only, reverse chronological, accessible) */}
        <CommentsSection isTropicalMode={isTropicalMode} onToast={addToast} />

        {/* CHECKOUT FINAL */}
        <CheckoutSection
          isTropicalMode={isTropicalMode}
          onToast={addToast}
          onOpenModal={(content) => setActiveModal(content)}
        />
      </main>

      {/* FOOTER */}
      <footer className="bg-[#191919] text-[#e4e4db] py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-black italic text-xl px-2.5 py-1 bg-yellow-400 text-black">
                fnac
              </span>
              <div>
                <strong className="block text-xs uppercase tracking-wider text-white">
                  HASTA AQUÍ MI CARRITO.
                </strong>
                <span className="text-[10px] text-gray-400">
                  Una última campaña de despedida de Esteban Daudén.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Secret Easter Egg trigger button */}
              <button
                type="button"
                onClick={toggleTropical}
                className="w-8 h-8 rounded-full border border-white/20 text-yellow-400 flex items-center justify-center text-sm hover:border-yellow-400 transition-colors cursor-pointer"
                title="Botón secreto Easter Egg"
              >
                ?
              </button>
            </div>
          </div>

          <div className="text-[11px] text-gray-500 leading-relaxed border-t border-white/10 pt-6">
            Despedida personal inspirada en Fnac. Comentarios guardados automáticamente con Firebase Cloud Firestore. Fotografías con fines ilustrativos. Creado con cariño y sin fecha de entrega.
          </div>
        </div>
      </footer>

      {/* MODAL WINDOW */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#f7f5ef] text-[#191919] max-w-lg w-full rounded-2xl p-6 md:p-8 relative shadow-2xl border border-gray-300 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 text-gray-800 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
            >
              ✕
            </button>
            {activeModal.body}
          </div>
        </div>
      )}

      {/* FULLSCREEN OFFICE RUNNER MODAL IF LAUNCHED */}
      {showRunnerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1e201b] rounded-2xl shadow-2xl border border-white/20 max-h-[95vh] overflow-y-auto w-full max-w-3xl">
            <OfficeRunner
              onClose={() => setShowRunnerModal(false)}
              isTropicalMode={isTropicalMode}
            />
          </div>
        </div>
      )}

      {/* FLOATING TOAST NOTIFICATIONS */}
      <div ref={toastContainerRef} className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bg-[#191919] text-[#f7f5ef] text-xs font-semibold px-4 py-3 rounded-none border-l-4 border-yellow-400 shadow-xl flex items-center justify-between gap-3 animate-slideUp"
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="text-gray-400 hover:text-white text-xs font-bold ml-2"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
