import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { gsap } from 'gsap';
import {
  ShoppingBag,
  Users,
  Plane,
  Heart,
  Check,
  Luggage,
  Stamp,
  MapPin,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { playVictorySound } from '../utils/audio';

interface CheckoutSectionProps {
  onOpenModal: (content: { title: string; body: React.ReactNode; wide?: boolean }) => void;
}

const RECEIPT_ITEMS = [
  {
    id: 'campanas',
    qty: '04',
    label: 'Años de campañas y portadas',
    price: 'INCLUIDO',
    icon: ShoppingBag,
  },
  {
    id: 'equipo',
    qty: '06',
    label: 'Compañeros de la web',
    price: 'ORO PURO',
    icon: Users,
  },
  {
    id: 'maleta',
    qty: '01',
    label: 'Maleta llena rumbo a Nicaragua',
    price: 'FACTURADA',
    icon: Luggage,
  },
  {
    id: 'carino',
    qty: '100%',
    label: 'Cariño y recuerdos para siempre',
    price: '0,00 €',
    icon: Heart,
  },
];

const STAMP_LABELS = [
  'Pagado en risas',
  'Aprobado 2ª planta',
  'Destino Nicaragua',
];

const MAX_DODGES = 2;

const DODGE_LABELS = [
  'No te vayas, quédate',
  'Casi me pillas',
  '¡Vale, me has pillado!',
];

const FAREWELL_VIDEO_URL = '/assets/aistudio/MicrosoftTeams-video__1__580b8879.mp4';

const ReceiptEdge: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 420 14"
    preserveAspectRatio="none"
    className={`w-full h-3.5 block ${flip ? 'rotate-180' : ''}`}
    aria-hidden="true"
  >
    <polygon
      fill="#FFFFFF"
      points="0,14 10,0 20,14 30,0 40,14 50,0 60,14 70,0 80,14 90,0 100,14 110,0 120,14 130,0 140,14 150,0 160,14 170,0 180,14 190,0 200,14 210,0 220,14 230,0 240,14 250,0 260,14 270,0 280,14 290,0 300,14 310,0 320,14 330,0 340,14 350,0 360,14 370,0 380,14 390,0 400,14 410,0 420,14"
    />
  </svg>
);

export const CheckoutSection: React.FC<CheckoutSectionProps> = ({ onOpenModal }) => {
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    RECEIPT_ITEMS.map((item) => item.id)
  );
  const [stampIdx, setStampIdx] = useState(0);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoSrc, setVideoSrc] = useState<string>('');
  const posRef = useRef({ x: 0, y: 0 });
  const stayBtnRef = useRef<HTMLButtonElement | null>(null);
  const stampRef = useRef<HTMLButtonElement | null>(null);
  const planeRef = useRef<HTMLSpanElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isVideoVisibleRef = useRef(false);

  // Smooth continuous flight animation for the little plane across MAD / MGA
  useEffect(() => {
    if (!planeRef.current) return;
    const tween = gsap.fromTo(
      planeRef.current,
      { x: -34 },
      {
        x: 34,
        duration: 2.6,
        repeat: -1,
        ease: 'power1.inOut',
        yoyo: true,
      }
    );
    return () => {
      tween.kill();
    };
  }, []);

  // Preload the short video into memory as a Blob URL so looping never stalls on HTTP range requests
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    fetch(FAREWELL_VIDEO_URL, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Video fetch failed');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setVideoSrc(objectUrl);
      })
      .catch(() => {
        if (active) {
          setVideoSrc(FAREWELL_VIDEO_URL);
        }
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  // Keep the video playing smoothly in an unbroken loop and recover from any frame stall
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;

    video.defaultMuted = true;
    video.loop = true;

    const ensurePlaying = () => {
      if (!video) return;
      if (video.paused || video.ended) {
        if (video.ended) {
          video.currentTime = 0;
        }
        video.play().catch(() => {
          // If browser blocks unmuted autoplay, fall back to muted so the loop keeps moving
          if (!video.muted) {
            video.muted = true;
            setVideoMuted(true);
            video.play().catch(() => {});
          }
        });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        isVideoVisibleRef.current = visible;
        if (visible) {
          ensurePlaying();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(video);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isVideoVisibleRef.current) {
        ensurePlaying();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Watchdog: if the video frame freezes while visible, nudge it seamlessly
    let lastTime = -1;
    const watchdog = window.setInterval(() => {
      if (!isVideoVisibleRef.current || document.visibilityState !== 'visible') return;
      if (video.readyState < 2) return;

      const current = video.currentTime;
      const duration = video.duration;
      if (video.paused || video.ended) {
        ensurePlaying();
      } else if (lastTime >= 0 && Math.abs(current - lastTime) < 0.01) {
        video.currentTime =
          Number.isFinite(duration) && duration > 0 && current >= duration - 0.3
            ? 0
            : Math.min(current + 0.04, Math.max(0, (duration || 6) - 0.2));
        video.play().catch(() => {});
      }
      lastTime = video.currentTime;
    }, 1200);

    ensurePlaying();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearInterval(watchdog);
    };
  }, [videoSrc]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStampPunch = () => {
    setStampIdx((prev) => (prev + 1) % STAMP_LABELS.length);
    if (stampRef.current) {
      gsap.fromTo(
        stampRef.current,
        { scale: 1.45, rotate: -6 },
        { scale: 1, rotate: 10, duration: 0.42, ease: 'back.out(2.2)' }
      );
    }
  };

  const dodgeStayButton = () => {
    if (dodgeCount >= MAX_DODGES) return;
    const prev = posRef.current;
    // Playful short hop so it feels fun but easy to catch after 2 dodges
    let nextX = 0;
    let nextY = 0;
    for (let tries = 0; tries < 8; tries++) {
      nextX = Math.round((Math.random() - 0.5) * 180);
      nextY = Math.round((Math.random() - 0.5) * 76);
      if (Math.hypot(nextX - prev.x, nextY - prev.y) > 55) break;
    }
    const nextRot = Math.round((Math.random() - 0.5) * 8);
    posRef.current = { x: nextX, y: nextY };
    setDodgeCount((c) => c + 1);

    if (stayBtnRef.current) {
      gsap.to(stayBtnRef.current, {
        x: nextX,
        y: nextY,
        rotate: nextRot,
        duration: 0.36,
        ease: 'back.out(1.5)',
      });
    }
  };

  const handleFinishCheckout = () => {
    playVictorySound();
    confetti({
      particleCount: 120,
      spread: 85,
      origin: { y: 0.6 },
      colors: ['#FFCC00', '#111111', '#FFFFFF', '#C9C0EC'],
    });

    onOpenModal({
      title: 'Pedido cerrado con gratitud',
      body: (
        <div className="space-y-4 text-[#111111]">
          <p className="text-base leading-relaxed">
            Gracias de corazón a todo el equipo de la 2ª planta por estos cuatro años en Fnac. Me marcho a Nicaragua con la mochila llena de cariño, aprendizaje y muchas ganas de seguir conectados al otro lado del charco.
          </p>
          <div className="p-4 bg-[#F4F4F5] border-2 border-dashed border-[#111111] font-mono-tabular text-xs space-y-1.5">
            <p className="font-bold uppercase">Comprobante de embarque y despedida</p>
            <p>Referencia: ESTEBAN-2022-2026</p>
            <p>Destino: Nicaragua (envío internacional)</p>
            <p>Artículos facturados: {checkedIds.length} / {RECEIPT_ITEMS.length} en la maleta</p>
            <p>Estado: Siempre a un mensaje o videollamada</p>
          </div>
        </div>
      ),
    });
  };

  const toggleVideoSound = () => {
    setVideoMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
        videoRef.current.play().catch(() => {});
      }
      return next;
    });
  };

  const handleStayClick = () => {
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#FFCC00', '#111111', '#FFFFFF'],
    });

    onOpenModal({
      title: '¡Lo conseguiste! Me has pillado',
      body: (
        <div className="space-y-4 text-[#111111]">
          <p className="text-base leading-relaxed font-medium">
            Menudos reflejos, ni el último briefing del viernes corría tan rápido. Si pudiera quedarme un rato más en la 2ª planta con vosotros, lo haría sin pensarlo dos veces.
          </p>
          <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
            Aunque el billete a Nicaragua ya tiene fecha, os llevo conmigo en cada buen recuerdo. Prometo videollamadas, fotos desde allí y pasar a daros un abrazo enorme en cuanto pise de nuevo Madrid.
          </p>
          <div className="p-3.5 bg-[#FFCC00] border-2 border-[#111111] font-mono-tabular text-xs font-bold uppercase text-center">
            Vale desbloqueado: hueco reservado siempre en la 2ª planta
          </div>
        </div>
      ),
    });
  };

  const currentDodgeLabel =
    DODGE_LABELS[Math.min(dodgeCount, DODGE_LABELS.length - 1)];

  return (
    <>
      {/* CIERRE AMARILLO CON TICKET DINÁMICO Y BOTÓN ESCURRIDIZO */}
      <section id="checkout" className="bg-[#FFCC00] text-[#111111] py-20 md:py-28 overflow-x-clip">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-8 text-center">
          <h2 className="font-display text-6xl sm:text-7xl md:text-8xl uppercase leading-[0.92] text-[#111111]">
            Todo lo bueno.
            <br />
            Me lo llevo.
          </h2>

          <p className="text-base sm:text-lg text-[#111111] font-medium max-w-xl mx-auto mt-5 leading-relaxed">
            Cuatro años resumidos en un último ticket de despedida rumbo a Nicaragua. Pulsa los artículos para meterlos en la maleta o cambia el sello del ticket.
          </p>

          {/* Dynamic serrated thermal receipt + farewell video side by side */}
          <div className="mt-12 mb-14 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-10">
            <div className="relative w-full max-w-[445px] -rotate-1 hover:rotate-0 transition-transform duration-300 text-left drop-shadow-[0_18px_24px_rgba(17,17,17,0.22)]">
              <ReceiptEdge />

              <div className="bg-white text-[#111111] px-6 sm:px-8 py-6 relative overflow-hidden">
                {/* Top brand + live counter header */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b-2 border-dashed border-[#111111]/25">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-9 h-9 bg-[#111111] text-[#FFCC00] font-display text-base uppercase -rotate-3 shrink-0 select-none">
                      fnac
                    </span>
                    <div>
                      <p className="font-display text-2xl uppercase leading-none text-[#111111]">
                        Resumen del carrito
                      </p>
                      <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#52525B] mt-1">
                        Ticket Nº 04-2026 / 2ª Planta
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 bg-[#FFCC00] text-[#111111] border border-[#111111] font-mono-tabular text-[10px] font-bold uppercase px-2 py-1 shrink-0">
                    <Luggage className="w-3.5 h-3.5" aria-hidden="true" />
                    {checkedIds.length}/{RECEIPT_ITEMS.length}
                  </span>
                </div>

                {/* Animated boarding route strip: MAD / MGA with flying plane */}
                <div className="my-4 bg-[#111111] text-white px-4 py-3.5 flex items-center justify-between gap-2 font-mono-tabular">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[9px] uppercase text-[#A1A1AA]">
                      <MapPin className="w-3 h-3 text-[#FFCC00]" aria-hidden="true" />
                      Origen
                    </span>
                    <span className="block font-display text-2xl uppercase tracking-wide text-white leading-none mt-0.5">
                      MAD
                    </span>
                    <span className="block text-[10px] text-[#D4D4D8]">Fnac 2ª Planta</span>
                  </div>

                  <div className="flex flex-col items-center px-2 flex-1">
                    <span className="text-[9px] uppercase tracking-widest text-[#FFCC00] font-bold">
                      VUELO DIRECTO
                    </span>
                    <div className="relative w-full max-w-[110px] flex items-center justify-center my-1.5">
                      <div className="w-full border-b-2 border-dashed border-[#FFCC00]/60" />
                      <span
                        ref={planeRef}
                        className="absolute inline-flex items-center justify-center bg-[#111111] px-1 text-[#FFCC00]"
                        aria-hidden="true"
                      >
                        <Plane className="w-4 h-4 rotate-45" />
                      </span>
                    </div>
                    <span className="text-[9px] text-[#A1A1AA] uppercase">Sin devolución</span>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center justify-end gap-1 text-[9px] uppercase text-[#A1A1AA]">
                      Destino
                      <MapPin className="w-3 h-3 text-[#FFCC00]" aria-hidden="true" />
                    </span>
                    <span className="block font-display text-2xl uppercase tracking-wide text-[#FFCC00] leading-none mt-0.5">
                      MGA
                    </span>
                    <span className="block text-[10px] text-[#D4D4D8]">Nicaragua</span>
                  </div>
                </div>

                {/* Interactive itemized cart rows with icons */}
                <div className="py-3 border-b-2 border-dashed border-[#111111]/25">
                  <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-wider text-[#71717A] pb-2">
                    <span>Pulsa cada artículo para facturar</span>
                    <span>Importe</span>
                  </div>
                  <ul className="space-y-2 font-mono-tabular text-xs">
                    {RECEIPT_ITEMS.map((item) => {
                      const IconComp = item.icon;
                      const isChecked = checkedIds.includes(item.id);

                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            className={`w-full flex items-center justify-between gap-3 px-2 py-2 border transition-all cursor-pointer text-left ${
                              isChecked
                                ? 'bg-white border-[#111111]/25 hover:border-[#111111] hover:-translate-y-0.5'
                                : 'bg-[#F4F4F5] border-transparent opacity-60 hover:opacity-90'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-6 h-6 shrink-0 flex items-center justify-center border border-[#111111] transition-colors ${
                                  isChecked
                                    ? 'bg-[#FFCC00] text-[#111111]'
                                    : 'bg-white text-[#71717A]'
                                }`}
                              >
                                <IconComp className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                              <span
                                className={`text-[11px] sm:text-xs leading-snug ${
                                  isChecked
                                    ? 'text-[#111111] font-medium'
                                    : 'text-[#71717A] line-through'
                                }`}
                              >
                                <strong className="mr-1.5">{item.qty}x</strong>
                                {item.label}
                              </span>
                            </span>

                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <span className="font-bold text-[#111111] text-[10px]">
                                {item.price}
                              </span>
                              <span
                                className={`w-4 h-4 flex items-center justify-center border border-[#111111] ${
                                  isChecked ? 'bg-[#111111] text-[#FFCC00]' : 'bg-white text-transparent'
                                }`}
                                aria-hidden="true"
                              >
                                <Check className="w-3 h-3" strokeWidth={3} />
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Subtotal + Interactive Ink Stamp */}
                <div className="py-4 border-b-2 border-dashed border-[#111111]/25 relative">
                  <div className="flex items-center justify-between font-mono-tabular text-[11px] text-[#52525B] mb-1.5">
                    <span>Envío internacional a Nicaragua</span>
                    <span className="font-bold text-[#111111]">GRATIS</span>
                  </div>
                  <div className="flex items-center justify-between font-mono-tabular text-[11px] text-[#52525B] mb-3">
                    <span>Descuento por equipazo</span>
                    <span className="font-bold text-[#111111]">-100%</span>
                  </div>

                  <div className="flex items-baseline justify-between pt-2 border-t border-[#E4E4E7]">
                    <span className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#111111]">
                      Total a llevar
                    </span>
                    <span className="font-display text-4xl uppercase text-[#111111] leading-none">
                      {checkedIds.length === RECEIPT_ITEMS.length
                        ? 'Invaluable'
                        : `${checkedIds.length} recuerdos`}
                    </span>
                  </div>

                  {/* Interactive clickable ink stamp */}
                  <button
                    ref={stampRef}
                    type="button"
                    onClick={handleStampPunch}
                    title="Pulsa para cambiar el sello"
                    className="absolute -top-2.5 right-6 sm:right-10 rotate-[10deg] border-2 border-[#111111] bg-[#FFCC00] hover:bg-[#111111] hover:text-[#FFCC00] text-[#111111] px-2.5 py-1 inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                  >
                    <Stamp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="font-display text-xs uppercase leading-none">
                      {STAMP_LABELS[stampIdx]}
                    </span>
                  </button>
                </div>

                {/* Perforated stub cut-outs & barcode */}
                <div className="relative py-4 text-center">
                  <span
                    className="absolute -left-9 top-0 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FFCC00]"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute -right-9 top-0 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FFCC00]"
                    aria-hidden="true"
                  />

                  <div
                    className="h-11 w-full flex items-stretch justify-center gap-[2px] overflow-hidden"
                    aria-hidden="true"
                  >
                    {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 2, 3, 1, 2].map(
                      (w, idx) => (
                        <span
                          key={idx}
                          className="bg-[#111111] block"
                          style={{ width: `${w * 2}px` }}
                        />
                      )
                    )}
                  </div>
                  <p className="font-mono-tabular text-[10px] tracking-widest uppercase text-[#52525B] mt-2">
                    ESTEBAN-FNAC-NICARAGUA-2026
                  </p>
                  <p className="text-xs text-[#111111] font-medium mt-3 bg-[#F4F4F5] px-3 py-2 border border-[#E4E4E7]">
                    Conserva este ticket: vale por mil videollamadas y un abrazo enorme a la vuelta.
                  </p>
                </div>
              </div>

              <ReceiptEdge flip />
            </div>

            {/* Celebration video framed right beside the cart summary */}
            <div className="w-full max-w-[355px] sm:max-w-[370px] rotate-1 hover:rotate-0 transition-transform duration-300 bg-white border-2 border-[#111111] p-3 text-left shadow-[8px_8px_0px_#111111]">
              <div className="w-full aspect-[9/16] bg-[#111111] border-2 border-[#111111] overflow-hidden">
                <video
                  ref={videoRef}
                  src={videoSrc || undefined}
                  autoPlay
                  muted={videoMuted}
                  loop
                  playsInline
                  preload="auto"
                  onCanPlay={(e) => {
                    const el = e.currentTarget;
                    if (el.paused) {
                      el.play().catch(() => {});
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const el = e.currentTarget;
                    // Wrap cleanly before the trailing 22ms audio/video track mismatch at EOF
                    if (
                      Number.isFinite(el.duration) &&
                      el.duration > 0.5 &&
                      el.currentTime >= el.duration - 0.14
                    ) {
                      el.currentTime = 0;
                      if (el.paused) {
                        el.play().catch(() => {});
                      }
                    }
                  }}
                  onEnded={(e) => {
                    const el = e.currentTarget;
                    el.currentTime = 0;
                    el.play().catch(() => {});
                  }}
                  onStalled={(e) => {
                    const el = e.currentTarget;
                    el.play().catch(() => {});
                  }}
                  onVolumeChange={(e) => {
                    const el = e.currentTarget;
                    setVideoMuted(el.muted || el.volume === 0);
                  }}
                  aria-label="Vídeo de Esteban celebrando en el comedor"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="pt-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-xl uppercase leading-none text-[#111111]">
                    Bonus de despedida
                  </p>
                  <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#52525B] mt-1">
                    Edición especial comedor
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleVideoSound}
                  className="inline-flex items-center gap-1.5 border-2 border-[#111111] bg-[#FFCC00] hover:bg-[#111111] hover:text-[#FFCC00] text-[#111111] px-2.5 py-1.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                >
                  {videoMuted ? (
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
          </div>

          {/* Closing buttons: rock-solid stationary primary + fixed-slot dodging stay button */}
          <div className="relative flex flex-wrap items-center justify-center gap-4 min-h-[96px] py-3">
            <button
              type="button"
              onClick={handleFinishCheckout}
              className="bg-[#111111] text-white hover:bg-white hover:text-[#111111] border-2 border-[#111111] px-8 py-4 text-sm font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 z-10"
            >
              Finalizar compra
            </button>

            <div className="relative w-[250px] h-[56px] flex items-center justify-center shrink-0">
              <button
                ref={stayBtnRef}
                type="button"
                onMouseEnter={dodgeStayButton}
                onPointerDown={(e) => {
                  if (e.pointerType !== 'mouse' && dodgeCount < 1) {
                    e.preventDefault();
                    dodgeStayButton();
                  }
                }}
                onClick={handleStayClick}
                className="absolute bg-[#FFCC00] text-[#111111] border-2 border-[#111111] hover:bg-[#111111] hover:text-[#FFCC00] px-6 py-4 text-sm font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap z-20 will-change-transform"
              >
                {currentDodgeLabel}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER NEGRO MINIMALISTA */}
      <footer className="bg-[#111111] text-white py-12 border-t border-[#2E2E32]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center justify-center w-11 h-11 bg-[#FFCC00] text-[#111111] font-display text-lg uppercase -rotate-3 shrink-0 select-none">
              fnac
            </span>
            <div>
              <p className="font-display text-xl uppercase tracking-wide text-white leading-none">
                Hasta aquí mi carrito
              </p>
              <p className="font-mono-tabular text-xs text-[#A1A1AA] mt-1">
                Esteban Daudén / Web Merchandiser / 2022–2026
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-mono-tabular uppercase tracking-wider text-[#A1A1AA]">
            <a href="#inicio" className="hover:text-[#FFCC00] transition-colors">
              Volver arriba
            </a>
            <a href="#mensajes" className="hover:text-[#FFCC00] transition-colors">
              Muro de mensajes
            </a>
            <span className="text-[#71717A]">Hecho con cariño por el equipo</span>
          </div>
        </div>
      </footer>
    </>
  );
};
