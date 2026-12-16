import React, { useRef, useEffect, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { gsap } from 'gsap';
import {
  playJumpSound,
  playDuckSound,
  playScoreMilestoneSound,
  playCrashSound,
  playVictorySound,
  playItemCollectSound,
  playHealSound,
  playSlipSound,
  playElectricSparkSound,
} from '../utils/audio';
import { GAME_BACKGROUNDS } from '../data/mockData';

interface OfficeRunnerProps {
  isTropicalMode: boolean;
  onClose?: () => void;
}

// User-provided pixel-art character sprites
const SPRITES = {
  // Walking / Ground
  walkEast: '/assets/aistudio/east_86a25e47.png',
  walkWest: '/assets/aistudio/west_3a338e1b.png',
  standSouth: '/assets/aistudio/south_93c77ec9.png',

  // Jumping Sprites
  jumpEast: '/assets/aistudio/east_29d610a8.png',
  jumpWest: '/assets/aistudio/west_36883cf7.png',
  jumpSouth: '/assets/aistudio/south_d9b31399.png',
  jumpDescEast: '/assets/aistudio/south-east_4d1bc270.png',
  jumpDescWest: '/assets/aistudio/south-west_d9710c1f.png',

  // Ducking Sprites
  duckEast: '/assets/aistudio/east_3f9e7cb8.png',
  duckWest: '/assets/aistudio/west_d48efe78.png',
  duckSouth: '/assets/aistudio/south_b60ff0e3.png',
};

// The 6 Specific Iconic Objects Requested by User
const TEAM_OBJECTS = [
  { id: 1, name: 'iPhone de Ana', icon: '📱', owner: 'Ana', desc: 'Con 47 llamadas de proveedores y rebajas listas' },
  { id: 2, name: 'Gafas de Susana', icon: '👓', owner: 'Susana', desc: 'Para ver la letra pequeña de los contratos' },
  { id: 3, name: 'Cámara de Laura', icon: '📷', owner: 'Laura', desc: 'Para capturar cada momentazo del equipo' },
  { id: 4, name: 'Libro de María', icon: '📖', owner: 'María', desc: 'Una buena lectura siempre a mano entre cierre y cierre' },
  { id: 5, name: 'Auriculares de Belén', icon: '🎧', owner: 'Belén', desc: 'Música a tope y buena energía todo el día' },
  { id: 6, name: 'Ordenador de Henry', icon: '💻', owner: 'Henry', desc: 'La máquina de soporte técnico y código infalible' },
];

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  type:
    | 'desk'
    | 'cabinet'
    | 'shelf'
    | 'pier'
    | 'stairs'
    | 'elevator'
    | 'yago_desk'
    | 'dining_table'
    | 'vending'
    | 'bounce_chair'
    | 'moving_plat'
    | 'pipe_duct'
    | 'tall_obstacle';
  label?: string;
  zone?: string;
  minY?: number;
  maxY?: number;
  vy?: number;
  minX?: number;
  maxX?: number;
  vx?: number;
  _dx?: number;
  _dy?: number;
}

interface Collectible {
  id: number;
  x: number;
  y: number;
  type: 'team_object' | 'coffee' | 'tag';
  objectIdx?: number;
  collected: boolean;
  label: string;
}

interface Hazard {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  type:
    | 'teams'
    | 'coffee_spill'
    | 'printer_station'
    | 'paper_projectile'
    | 'falling_lamp'
    | 'urgent_briefs'
    | 'water_puddle'
    | 'soup_spill'
    | 'laser_gate';
  minX?: number;
  maxX?: number;
  vx?: number;
  vy?: number;
  duckable?: boolean;
  label: string;
  initialY?: number;
  fallState?: 'idle' | 'shaking' | 'falling' | 'broken';
  shakeTimer?: number;
  shootCooldown?: number;
  rotation?: number;
}

interface ArcadeDustParticle {
  x: number;
  y: number;
  r: number;
  scale: number;
  alpha: number;
  color: string;
  outlineColor: string;
  vx: number;
  vy: number;
  rotation: number;
}

export const OfficeRunner: React.FC<OfficeRunnerProps> = ({
  isTropicalMode,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Game UI State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [objectsCollected, setObjectsCollected] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [currentTimeFormatted, setCurrentTimeFormatted] = useState('07:45 AM');
  const [currentZoneName, setCurrentZoneName] = useState('Open Space Fnac');
  const [checkpointName, setCheckpointName] = useState('Entrada 07:45 AM');
  const [crashQuote, setCrashQuote] = useState('');
  const [health, setHealth] = useState(100); // Life bar: 0 - 100%
  const [isDucking, setIsDucking] = useState(false);

  // GSAP animation element refs
  const headerBarRef = useRef<HTMLDivElement>(null);
  const healthBarRef = useRef<HTMLDivElement>(null);
  const objectsBadgeRef = useRef<HTMLDivElement>(null);
  const victoryModalRef = useRef<HTMLDivElement>(null);
  const gameOverModalRef = useRef<HTMLDivElement>(null);
  const startModalRef = useRef<HTMLDivElement>(null);
  const zoneBadgeRef = useRef<HTMLElement>(null);
  const timeBadgeRef = useRef<HTMLDivElement>(null);
  const startBtnRef = useRef<HTMLButtonElement>(null);

  // Cached Image elements
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const bgImagesRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    Object.entries(SPRITES).forEach(([k, src]) => {
      const img = new Image();
      img.src = src;
      imagesRef.current[k] = img;
    });
    Object.entries(GAME_BACKGROUNDS).forEach(([k, src]) => {
      const img = new Image();
      img.src = src;
      bgImagesRef.current[k] = img;
    });
  }, []);

  // GSAP: Animate health bar when damaged or healed
  useEffect(() => {
    if (healthBarRef.current && isPlaying) {
      gsap.fromTo(
        healthBarRef.current,
        { scale: 1.15, filter: 'brightness(1.3)' },
        { scale: 1, filter: 'brightness(1)', duration: 0.35, ease: 'back.out(2)' }
      );
    }
  }, [health, isPlaying]);

  // GSAP: Animate team objects badge when collected
  useEffect(() => {
    if (objectsBadgeRef.current && objectsCollected.length > 0) {
      gsap.fromTo(
        objectsBadgeRef.current,
        { scale: 1.35, rotate: 6 },
        { scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(2)' }
      );
    }
  }, [objectsCollected.length]);

  // GSAP: Animate victory overlay entrance
  useEffect(() => {
    if (isVictory && victoryModalRef.current) {
      gsap.fromTo(
        victoryModalRef.current,
        { scale: 0.7, opacity: 0, y: 30 },
        { scale: 1, opacity: 1, y: 0, duration: 0.65, ease: 'back.out(1.6)' }
      );
    }
  }, [isVictory]);

  // GSAP: Animate game over overlay entrance
  useEffect(() => {
    if (isGameOver && gameOverModalRef.current) {
      gsap.fromTo(
        gameOverModalRef.current,
        { scale: 0.8, opacity: 0, y: -40 },
        { scale: 1, opacity: 1, y: 0, duration: 0.55, ease: 'bounce.out' }
      );
    }
  }, [isGameOver]);

  // Keep zone badge update crisp without pulsing glow
  useEffect(() => {
    if (zoneBadgeRef.current && isPlaying) {
      gsap.fromTo(
        zoneBadgeRef.current,
        { color: '#FFCC00' },
        { color: '#FFFFFF', duration: 0.35, ease: 'power2.out' }
      );
    }
  }, [currentZoneName, isPlaying]);

  // TALLER VIEWPORT CONFIGURATION: 480px height for clear multi-tiered platforming
  const LEVEL_WIDTH = 7600;
  const VIEW_WIDTH = 960;
  const VIEW_HEIGHT = 480;
  const FLOOR_Y = 398;

  const keysRef = useRef<{
    left: boolean;
    right: boolean;
    jump: boolean;
    down: boolean;
  }>({
    left: false,
    right: false,
    jump: false,
    down: false,
  });

  const gameStateRef = useRef({
    playerX: 60,
    playerY: FLOOR_Y - 44,
    vx: 0,
    vy: 0,
    isGrounded: true,
    isDucking: false,
    facing: 'right' as 'left' | 'right',
    cameraX: 0,
    lastCheckpointX: 60,
    lastCheckpointY: FLOOR_Y - 44,
    checkpointLabel: 'Entrada 07:45 AM',
    currentZone: 'Open Space Fnac',
    collectedObjects: [] as number[],
    score: 0,
    health: 100,
    maxHealth: 100,
    invulnerableTimer: 0,
    damageFlashTimer: 0,
    frame: 0,
    isPlaying: false,
    isVictory: false,
    isGameOver: false,
    slipTimer: 0,
    slipVx: 0,
    arcadeDust: [] as ArcadeDustParticle[],
    particles: [] as { x: number; y: number; r: number; alpha: number; vx: number; vy: number; color?: string }[],
    popups: [] as { x: number; y: number; text: string; color: string; alpha: number }[],
    platforms: [] as Platform[],
    standingPlatform: null as Platform | null,
    collectibles: [] as Collectible[],
    hazards: [] as Hazard[],
  });

  // Build CHALLENGING, DIVERSE, MULTI-TIERED LEVEL ACROSS 5 SECTORS
  const buildLevel = useCallback(() => {
    const plats: Platform[] = [
      // ============================================
      // 1. FLOOR SEGMENTS WITH GAPS REQUIRING PLATFORMING
      // ============================================
      // Sector 1: Oficina General (x: 0 - 1500)
      { x: 0, y: FLOOR_Y, w: 1350, h: 82, type: 'desk', zone: 'Oficina General (09:00)', label: 'Pasillo Central' },
      // Gap at 1350 - 1520 (Exit of Open Space)

      // Sector 2: Despacho de Yago (x: 1520 - 3050)
      { x: 1520, y: FLOOR_Y, w: 1400, h: 82, type: 'yago_desk', zone: 'Despacho de Yago', label: 'Suelo Dirección' },
      // Gap at 2920 - 3080 (Glass Partition trench)

      // Sector 3: Oficina General Ala Norte (x: 3080 - 4550)
      { x: 3080, y: FLOOR_Y, w: 1380, h: 82, type: 'cabinet', zone: 'Oficina General (12:30)', label: 'Suelo Técnico' },
      // Gap at 4460 - 4600 (Underground cable pit)

      // Sector 4: Comedor / Office 14:00 (x: 4600 - 6100)
      { x: 4600, y: FLOOR_Y, w: 1420, h: 82, type: 'dining_table', zone: 'Comedor / Office (14:00)', label: 'Suelo Comedor' },
      // Gap at 6020 - 6160 (Service corridor)

      // Sector 5: Ascensor y Garaje Subterráneo 16:45 (x: 6160 - 7600)
      { x: 6160, y: FLOOR_Y, w: 1440, h: 82, type: 'elevator', zone: 'Ascensor y Garaje (-1)', label: 'Garaje Subterráneo' },

      // ============================================
      // SECTOR 1 PLATFORMS: OPEN SPACE FNAC (07:45 AM)
      // Tall obstacles force players onto the upper routes!
      // ============================================
      { x: 190, y: FLOOR_Y - 70, w: 120, h: 16, type: 'desk', label: 'Mesa de Campañas' },
      { x: 340, y: FLOOR_Y - 36, w: 34, h: 36, type: 'bounce_chair', label: 'Silla Giratoria con Muelle' },
      { x: 430, y: FLOOR_Y - 170, w: 140, h: 14, type: 'pipe_duct', label: 'Conducto de Climatización' },
      { x: 620, y: FLOOR_Y - 90, w: 110, h: 16, type: 'desk', label: 'Mesa de Proveedores' },
      // Tall barrier on floor at x: 780 (Forces jumping up!)
      { x: 780, y: FLOOR_Y - 120, w: 55, h: 120, type: 'tall_obstacle', label: 'Armario Archivador Gigante' },
      { x: 890, y: FLOOR_Y - 160, w: 130, h: 14, type: 'shelf', label: 'Estantería de Libros' },
      { x: 1060, y: FLOOR_Y - 95, w: 110, h: 16, type: 'desk', label: 'Mesa de Merchan' },
      // Moving Lift over Sector 1 Gap
      { x: 1220, y: FLOOR_Y - 100, w: 100, h: 14, type: 'moving_plat', minY: FLOOR_Y - 160, maxY: FLOOR_Y - 60, vy: 1.4, label: 'Elevador de Catálogos' },
      { x: 1370, y: FLOOR_Y - 130, w: 100, h: 14, type: 'moving_plat', minX: 1340, maxX: 1480, vx: 1.6, label: 'Plataforma Volante' },

      // ============================================
      // SECTOR 2 PLATFORMS: DESPACHO DE YAGO (1520 - 3050)
      // High-skill platforming, Yago is a friendly NPC cheering Esteban on!
      // ============================================
      { x: 1580, y: FLOOR_Y - 80, w: 140, h: 18, type: 'yago_desk', label: 'Despacho de Yago' },
      { x: 1760, y: FLOOR_Y - 36, w: 34, h: 36, type: 'bounce_chair', label: 'Sillón Ejecutivo con Resorte' },
      { x: 1850, y: FLOOR_Y - 190, w: 160, h: 14, type: 'shelf', label: 'Pizarra de Estrategia Q4' },
      { x: 2070, y: FLOOR_Y - 110, w: 130, h: 16, type: 'yago_desk', label: 'Mesa de Reuniones VIP' },
      // Tall glass partition wall at 2240
      { x: 2240, y: FLOOR_Y - 140, w: 50, h: 140, type: 'tall_obstacle', label: 'Mampara de Cristal' },
      { x: 2340, y: FLOOR_Y - 170, w: 110, h: 14, type: 'moving_plat', minX: 2310, maxX: 2470, vx: 1.8, label: 'Ménsula de Cristal Móvil' },
      { x: 2530, y: FLOOR_Y - 95, w: 120, h: 16, type: 'cabinet', label: 'Vitrina de Galardones' },
      { x: 2700, y: FLOOR_Y - 36, w: 34, h: 36, type: 'bounce_chair', label: 'Taburete de Dirección' },
      { x: 2780, y: FLOOR_Y - 195, w: 130, h: 14, type: 'pipe_duct', label: 'Viga de Diseño' },
      // Moving shelf crossing over the gap into Data Center
      { x: 2940, y: FLOOR_Y - 110, w: 90, h: 14, type: 'moving_plat', minY: FLOOR_Y - 170, maxY: FLOOR_Y - 70, vy: 1.5, label: 'Elevador de Dirección' },

      // ============================================
      // SECTOR 3 PLATFORMS: DATA CENTER Y SERVIDORES (3080 - 4550)
      // Narrow racks, vertical timing, high-voltage challenges
      // ============================================
      { x: 3140, y: FLOOR_Y - 90, w: 120, h: 16, type: 'cabinet', label: 'Servidor Principal Fnac' },
      { x: 3310, y: FLOOR_Y - 180, w: 130, h: 14, type: 'pipe_duct', label: 'Bandeja de Fibra Óptica' },
      { x: 3490, y: FLOOR_Y - 36, w: 34, h: 36, type: 'bounce_chair', label: 'Silla Antiestática con Muelle' },
      // Floor Server Stack (blocking ground)
      { x: 3580, y: FLOOR_Y - 150, w: 60, h: 150, type: 'tall_obstacle', label: 'Rack de Servidores Gigante' },
      { x: 3690, y: FLOOR_Y - 210, w: 140, h: 14, type: 'shelf', label: 'Pasarela Aérea de Red' },
      { x: 3880, y: FLOOR_Y - 120, w: 100, h: 14, type: 'moving_plat', minX: 3850, maxX: 4020, vx: 2.0, label: 'Bandeja Deslizante de Backup' },
      { x: 4070, y: FLOOR_Y - 80, w: 120, h: 16, type: 'cabinet', label: 'Router Central' },
      { x: 4240, y: FLOOR_Y - 160, w: 110, h: 14, type: 'pipe_duct', label: 'Canaleta de Climatización' },
      // Moving lift across Data Center pit
      { x: 4420, y: FLOOR_Y - 120, w: 95, h: 14, type: 'moving_plat', minY: FLOOR_Y - 180, maxY: FLOOR_Y - 60, vy: 1.8, label: 'Ascensor de Servicio' },

      // ============================================
      // SECTOR 4 PLATFORMS: EL COMEDOR Y CAFETERÍA (4600 - 6100)
      // Moving food carts, microwave steam vents, coffee island
      // ============================================
      { x: 4660, y: FLOOR_Y - 85, w: 130, h: 16, type: 'dining_table', label: 'Mesa de Desayuno' },
      { x: 4840, y: FLOOR_Y - 175, w: 120, h: 14, type: 'shelf', label: 'Repisa de Microondas' },
      { x: 5010, y: FLOOR_Y - 100, w: 120, h: 18, type: 'vending', label: 'Máquina de Vending' },
      { x: 5180, y: FLOOR_Y - 36, w: 34, h: 36, type: 'bounce_chair', label: 'Taburete de la Barra' },
      { x: 5260, y: FLOOR_Y - 200, w: 140, h: 14, type: 'shelf', label: 'Campana Extractora' },
      // Tall refrigerator / recycling unit on ground
      { x: 5460, y: FLOOR_Y - 140, w: 60, h: 140, type: 'tall_obstacle', label: 'Nevera de Tuppers del Equipo' },
      { x: 5570, y: FLOOR_Y - 110, w: 130, h: 16, type: 'dining_table', label: 'Mesa de Charlas' },
      { x: 5750, y: FLOOR_Y - 165, w: 110, h: 14, type: 'moving_plat', minX: 5720, maxX: 5900, vx: 2.1, label: 'Carro de Bandejas Móvil' },
      { x: 5960, y: FLOOR_Y - 105, w: 90, h: 14, type: 'moving_plat', minY: FLOOR_Y - 170, maxY: FLOOR_Y - 70, vy: 1.7, label: 'Bandeja Elevadora' },

      // ============================================
      // SECTOR 5 PLATFORMS: SALIDA 16:45 (6160 - 7600)
      // Turnstiles, access gates, grand sprint to the door!
      // ============================================
      { x: 6220, y: FLOOR_Y - 80, w: 120, h: 16, type: 'stairs', label: 'Acceso al Lobby' },
      { x: 6390, y: FLOOR_Y - 160, w: 130, h: 14, type: 'shelf', label: 'Reloj Mural de Fichaje' },
      { x: 6570, y: FLOOR_Y - 36, w: 34, h: 36, type: 'bounce_chair', label: 'Sillón del Hall con Resorte' },
      { x: 6660, y: FLOOR_Y - 200, w: 140, h: 14, type: 'pipe_duct', label: 'Viga de Iluminación del Hall' },
      { x: 6860, y: FLOOR_Y - 100, w: 130, h: 16, type: 'cabinet', label: 'Mostrador de Seguridad' },
      { x: 7040, y: FLOOR_Y - 150, w: 120, h: 14, type: 'shelf', label: 'Pasarela de Salida' },
      { x: 7220, y: FLOOR_Y - 90, w: 160, h: 20, type: 'elevator', label: 'Puerta Principal 16:45' },
    ];

    // ============================================
    // COLLECTIBLES: The 6 Specific Team Objects at Rewarding Platform Heights
    // ============================================
    const items: Collectible[] = [
      // 1. Ana (iPhone) in Sector 1 (High Ventilation Duct)
      { id: 1, x: 500, y: FLOOR_Y - 200, type: 'team_object', objectIdx: 0, collected: false, label: 'iPhone de Ana' },
      { id: 2, x: 700, y: FLOOR_Y - 120, type: 'coffee', collected: false, label: 'Café de las 08:00' },
      { id: 3, x: 950, y: FLOOR_Y - 190, type: 'tag', collected: false, label: 'Etiqueta Fnac' },
      { id: 14, x: 1250, y: FLOOR_Y - 130, type: 'coffee', collected: false, label: 'Café de pasillo' },

      // 2. Susana (Gafas) in Sector 2 (Top of Strategy Board in Yago's Office)
      { id: 4, x: 1930, y: FLOOR_Y - 225, type: 'team_object', objectIdx: 1, collected: false, label: 'Gafas de Susana' },
      { id: 5, x: 2130, y: FLOOR_Y - 140, type: 'tag', collected: false, label: 'Brief Aprobado' },
      { id: 15, x: 2560, y: FLOOR_Y - 125, type: 'coffee', collected: false, label: 'Café de Dirección' },

      // 3. Laura (Cámara) in Sector 2 (High Beam above Yago's exit)
      { id: 6, x: 2840, y: FLOOR_Y - 230, type: 'team_object', objectIdx: 2, collected: false, label: 'Cámara de Laura' },

      // 4. María (Libro) in Sector 3 (High Server Duct in Data Center)
      { id: 7, x: 3760, y: FLOOR_Y - 245, type: 'team_object', objectIdx: 3, collected: false, label: 'Libro de María' },
      { id: 8, x: 4130, y: FLOOR_Y - 110, type: 'coffee', collected: false, label: 'Café del Servidor' },
      { id: 16, x: 3450, y: FLOOR_Y - 210, type: 'coffee', collected: false, label: 'Espresso de Red' },

      // 5. Belén (Auriculares) in Sector 4 (Top Kitchen Island in Comedor)
      { id: 9, x: 5330, y: FLOOR_Y - 235, type: 'team_object', objectIdx: 4, collected: false, label: 'Auriculares de Belén' },
      { id: 10, x: 4900, y: FLOOR_Y - 205, type: 'coffee', collected: false, label: 'Espresso del Comedor' },
      { id: 17, x: 4680, y: FLOOR_Y - 115, type: 'coffee', collected: false, label: 'Café con Leche' },

      // 6. Henry (Ordenador) in Sector 4 (High Moving Cart)
      { id: 11, x: 5800, y: FLOOR_Y - 195, type: 'team_object', objectIdx: 5, collected: false, label: 'Ordenador de Henry' },

      // Exit Sector Bonus
      { id: 12, x: 6730, y: FLOOR_Y - 235, type: 'tag', collected: false, label: 'Fichaje de Oro' },
      { id: 18, x: 6420, y: FLOOR_Y - 190, type: 'coffee', collected: false, label: 'Café para el Viaje' },
      { id: 13, x: 7100, y: FLOOR_Y - 180, type: 'coffee', collected: false, label: 'Café de la Victoria 16:45' },
    ];

    // ============================================
    // ORIGINAL & EYE-CATCHING DYNAMIC OBSTACLES:
    // - Slippery water puddles (loss of control/slide)
    // - Dangerous buzzing Microsoft Teams calls
    // - Rogue printer stations shooting flying paper sheets
    // - Crashing ceiling fluorescent lights that drop when approaching!
    // (NO Yago enemy! Yago is an ally!)
    // ============================================
    const hazards: Hazard[] = [
      // --- Sector 1: Open Space Fnac ---
      // Water cooler puddle (slippery!)
      { id: 1, x: 260, y: FLOOR_Y - 14, w: 68, h: 14, type: 'water_puddle', label: 'Charco resbaladizo de agua' },
      // Aggressive Teams notification (duck under!)
      { id: 2, x: 540, y: FLOOR_Y - 78, w: 56, h: 28, type: 'teams', minX: 480, maxX: 640, vx: 2.2, duckable: true, label: 'Llamada urgente de Teams' },
      // Rogue office printer shooting papers!
      { id: 3, x: 820, y: FLOOR_Y - 44, w: 42, h: 44, type: 'printer_station', shootCooldown: 85, label: 'Impresora descontrolada' },
      // Falling ceiling fluorescent lamp (shivers and drops when approaching!)
      { id: 4, x: 1060, y: 44, w: 56, h: 16, type: 'falling_lamp', initialY: 44, fallState: 'idle', label: 'Luz del techo que se cae' },
      { id: 5, x: 1240, y: FLOOR_Y - 38, w: 42, h: 38, type: 'urgent_briefs', label: 'Montaña de briefs urgentes' },

      // --- Sector 2: Despacho de Yago ---
      // Coffee spill on parquet (slippery!)
      { id: 6, x: 1670, y: FLOOR_Y - 14, w: 60, h: 14, type: 'coffee_spill', label: 'Café derramado resbaladizo' },
      // Teams call during meeting
      { id: 7, x: 2110, y: FLOOR_Y - 82, w: 56, h: 28, type: 'teams', minX: 2040, maxX: 2220, vx: 2.4, duckable: true, label: 'Reunión de Teams imprevista' },
      // Falling luxury lamp in executive corridor
      { id: 8, x: 2360, y: 44, w: 56, h: 16, type: 'falling_lamp', initialY: 44, fallState: 'idle', label: 'Lámpara de diseño suelta' },
      // Heavy copier spitting documents
      { id: 9, x: 2540, y: FLOOR_Y - 44, w: 42, h: 44, type: 'printer_station', shootCooldown: 80, label: 'Fotocopiadora en bucle' },
      { id: 10, x: 2720, y: FLOOR_Y - 38, w: 42, h: 38, type: 'urgent_briefs', label: 'Cambio de precios urgente' },

      // --- Sector 3: Data Center y Servidores ---
      // Server rack spitting log sheets
      { id: 11, x: 3230, y: FLOOR_Y - 44, w: 42, h: 44, type: 'printer_station', shootCooldown: 75, label: 'Servidor expulsando informes' },
      // Production Teams alert (fast!)
      { id: 12, x: 3420, y: FLOOR_Y - 84, w: 56, h: 28, type: 'teams', minX: 3360, maxX: 3540, vx: 2.6, duckable: true, label: 'Alerta crítica de Teams' },
      // Falling overhead power rack light
      { id: 13, x: 3820, y: 44, w: 56, h: 16, type: 'falling_lamp', initialY: 44, fallState: 'idle', label: 'Regleta eléctrica que cae' },
      // Air conditioner condensation puddle (very slippery!)
      { id: 14, x: 3950, y: FLOOR_Y - 14, w: 64, h: 14, type: 'water_puddle', label: 'Condensación del aire acondicionado' },

      // --- Sector 4: El Comedor y Cafetería ---
      // Soup spill on kitchen tiles (slippery slide!)
      { id: 15, x: 4760, y: FLOOR_Y - 14, w: 60, h: 14, type: 'soup_spill', label: 'Sopa derramada resbaladiza' },
      // Teams lunch alert
      { id: 16, x: 5110, y: FLOOR_Y - 84, w: 56, h: 28, type: 'teams', minX: 5040, maxX: 5240, vx: 2.7, duckable: true, label: 'Teams mientras comes' },
      // Kitchen receipt printer spitting tickets
      { id: 17, x: 5380, y: FLOOR_Y - 44, w: 42, h: 44, type: 'printer_station', shootCooldown: 70, label: 'Impresora de tickets averiada' },
      // Hanging kitchen light fixture dropping
      { id: 18, x: 5560, y: 44, w: 56, h: 16, type: 'falling_lamp', initialY: 44, fallState: 'idle', label: 'Luz de cocina descolgada' },
      { id: 19, x: 5880, y: FLOOR_Y - 44, w: 46, h: 44, type: 'urgent_briefs', label: 'Fichas de cocina atrasadas' },

      // --- Sector 5: Salida 16:45 ---
      // 16:43 frantic Teams ping
      { id: 20, x: 6310, y: FLOOR_Y - 86, w: 56, h: 28, type: 'teams', minX: 6240, maxX: 6450, vx: 3.0, duckable: true, label: 'Teams a las 16:43' },
      // Polished lobby floor wax (giant slip right before the door!)
      { id: 21, x: 6480, y: FLOOR_Y - 14, w: 64, h: 14, type: 'water_puddle', label: 'Cera resbaladiza del hall' },
      { id: 22, x: 6770, y: FLOOR_Y - 38, w: 44, h: 38, type: 'urgent_briefs', label: 'Ficha de cierre de última hora' },
    ];

    return { plats, items, hazards };
  }, []);

  // GSAP-driven arcade platform landing dust particle system
  const triggerLandingDust = useCallback(
    (x: number, y: number, surfaceType: string = 'plat', impactSpeed: number = 6) => {
      const s = gameStateRef.current;
      if (!s.isPlaying) return;

      const count = 10;
      const isSpring = surfaceType === 'bounce_chair';

      for (let i = 0; i < count; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const spreadX = dir * (10 + Math.random() * 26);
        const puffR = 3.2 + Math.random() * 4.2;

        const particle: ArcadeDustParticle = {
          x: x + (Math.random() - 0.5) * 14,
          y: y - 2,
          r: puffR,
          scale: 0.35,
          alpha: 0.95,
          color: isSpring
            ? ['#fef08a', '#facc15', '#ffffff'][i % 3]
            : surfaceType === 'pier' || surfaceType === 'yago_desk'
            ? ['#fef3c7', '#fde68a', '#e2e8f0'][i % 3]
            : ['#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8'][i % 4],
          outlineColor: isSpring ? '#ca8a04' : '#334155',
          vx: dir * (1.8 + Math.random() * 2.2),
          vy: -0.6 - Math.random() * 1.8,
          rotation: (Math.random() - 0.5) * Math.PI,
        };

        s.arcadeDust.push(particle);

        // GSAP Tween to animate expansion, lift, and opacity fade
        gsap.to(particle, {
          scale: 1.65 + Math.random() * 0.65,
          alpha: 0,
          x: particle.x + spreadX * (1 + Math.min(6, impactSpeed) * 0.06),
          y: particle.y - (isSpring ? 22 : 9) - Math.random() * 8,
          duration: 0.38 + Math.random() * 0.22,
          ease: 'power2.out',
          onComplete: () => {
            const arr = gameStateRef.current.arcadeDust;
            const idx = arr.indexOf(particle);
            if (idx !== -1) arr.splice(idx, 1);
          },
        });
      }

      // Secondary micro-spark debris on strong landings
      if (impactSpeed > 4.5) {
        for (let k = 0; k < 4; k++) {
          s.particles.push({
            x: x + (Math.random() - 0.5) * 16,
            y: y - 1,
            r: 1.5 + Math.random() * 1.5,
            alpha: 0.9,
            vx: (Math.random() - 0.5) * 3.5,
            vy: -1.2 - Math.random() * 2,
            color: isSpring ? '#facc15' : '#e2e8f0',
          });
        }
      }
    },
    []
  );

  // Jump Action
  const doJump = useCallback(() => {
    const s = gameStateRef.current;
    if (!s.isPlaying || s.isVictory || s.isGameOver) {
      startGame();
      return;
    }

    if (s.isGrounded && !s.isDucking) {
      s.vy = -13.5; // Solid jump height
      if (s.standingPlatform?.type === 'moving_plat' && s.standingPlatform._dy) {
        if (s.standingPlatform._dy < 0) {
          s.vy += s.standingPlatform._dy * 0.5;
        }
      }
      s.standingPlatform = null;
      s.isGrounded = false;
      playJumpSound();

      for (let i = 0; i < 6; i++) {
        s.particles.push({
          x: s.playerX + 18,
          y: s.playerY + 40,
          r: 2 + Math.random() * 3,
          alpha: 0.8,
          vx: (Math.random() - 0.5) * 2.5,
          vy: -Math.random() * 2,
        });
      }
    }
  }, []);

  const DUCK_DIFF = 18;

  // Duck Action (Pins player feet to the floor to prevent floor clipping)
  const startDuck = useCallback(() => {
    const s = gameStateRef.current;
    if (!s.isPlaying || s.isVictory || s.isGameOver) return;
    if (!s.isDucking) {
      s.isDucking = true;
      s.playerY += DUCK_DIFF; // Shift top down so feet remain anchored on floor surface
      keysRef.current.down = true;
      setIsDucking(true);
      playDuckSound();
    }
  }, []);

  const stopDuck = useCallback(() => {
    const s = gameStateRef.current;
    if (s.isDucking) {
      s.isDucking = false;
      s.playerY -= DUCK_DIFF; // Shift top up so feet remain anchored on floor surface
      keysRef.current.down = false;
      setIsDucking(false);
    }
  }, []);

  // Keyboard controls — active ONLY while playing, visible on screen, and outside any form field
  useEffect(() => {
    if (!isPlaying || isVictory || isGameOver) {
      keysRef.current = { left: false, right: false, jump: false, down: false };
      return;
    }

    const isEditableTarget = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el.isContentEditable ||
        Boolean(el.closest('input, textarea, select, [contenteditable="true"], form'))
      );
    };

    const isCanvasVisible = (): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const rect = canvas.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) {
        return;
      }

      const s = gameStateRef.current;
      if (!s.isPlaying || s.isVictory || s.isGameOver || !isCanvasVisible()) {
        return;
      }

      if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        keysRef.current.left = true;
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        keysRef.current.right = true;
      } else if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
          e.preventDefault();
        }
        keysRef.current.jump = true;
        doJump();
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        if (e.code === 'ArrowDown') {
          e.preventDefault();
        }
        startDuck();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) {
        return;
      }

      if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        keysRef.current.left = false;
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        keysRef.current.right = false;
      } else if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        keysRef.current.jump = false;
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        stopDuck();
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isEditableTarget(e.target)) {
        keysRef.current = { left: false, right: false, jump: false, down: false };
        stopDuck();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('focusin', handleFocusIn);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('focusin', handleFocusIn);
    };
  }, [isPlaying, isVictory, isGameOver, doJump, startDuck, stopDuck]);

  const startGame = () => {
    const { plats, items, hazards } = buildLevel();
    const s = gameStateRef.current;
    s.playerX = 60;
    s.playerY = FLOOR_Y - 44;
    s.vx = 0;
    s.vy = 0;
    s.slipTimer = 0;
    s.slipVx = 0;
    s.isGrounded = true;
    s.isDucking = false;
    s.facing = 'right';
    s.cameraX = 0;
    s.lastCheckpointX = 60;
    s.lastCheckpointY = FLOOR_Y - 44;
    s.checkpointLabel = 'Entrada 07:45 AM';
    s.currentZone = 'Open Space Fnac';
    s.collectedObjects = [];
    s.score = 0;
    s.health = 100;
    s.invulnerableTimer = 0;
    s.damageFlashTimer = 0;
    s.frame = 0;
    s.isPlaying = true;
    s.isVictory = false;
    s.isGameOver = false;
    s.arcadeDust = [];
    s.particles = [];
    s.popups = [];
    s.platforms = plats;
    s.standingPlatform = plats[0] || null;
    s.collectibles = items;
    s.hazards = hazards;

    setIsPlaying(true);
    setIsVictory(false);
    setIsGameOver(false);
    setIsDucking(false);
    setObjectsCollected([]);
    setScore(0);
    setHealth(100);
    setCurrentZoneName('Open Space Fnac');
    setCheckpointName('Entrada 07:45 AM');
    setCrashQuote('');
    setCurrentTimeFormatted('07:45 AM');
  };

  const takeHazardDamage = (damage: number, quote: string) => {
    const s = gameStateRef.current;
    if (s.invulnerableTimer > 0 || s.isGameOver || s.isVictory) return;

    s.health = Math.max(0, s.health - damage);
    setHealth(s.health);
    s.invulnerableTimer = 55; // Invincibility frames to prevent multi-hit
    s.damageFlashTimer = 10;
    playCrashSound();

    // Knockback bounce
    s.vy = -5.0;
    s.vx = s.facing === 'left' ? 3.5 : -3.5;
    s.isGrounded = false;
    s.standingPlatform = null;

    s.popups.push({
      x: s.playerX + 16,
      y: s.playerY - 14,
      text: `-${damage} VIDA 💥`,
      color: '#ef4444',
      alpha: 1,
    });

    if (healthBarRef.current) {
      gsap.fromTo(
        healthBarRef.current,
        { x: -8, backgroundColor: '#7f1d1d' },
        { x: 0, backgroundColor: '#171717', duration: 0.45, ease: 'elastic.out(1.4, 0.3)' }
      );
    }

    if (s.health <= 0) {
      s.isGameOver = true;
      setIsGameOver(true);
      setCrashQuote(quote || 'Te quedaste sin energía antes de las 16:45. Vuelve a intentarlo.');
    }
  };

  const handlePitFall = () => {
    const s = gameStateRef.current;
    if (s.isGameOver || s.isVictory) return;

    s.health = Math.max(0, s.health - 35);
    setHealth(s.health);
    playCrashSound();

    if (healthBarRef.current) {
      gsap.fromTo(
        healthBarRef.current,
        { x: -8, backgroundColor: '#7f1d1d' },
        { x: 0, backgroundColor: '#171717', duration: 0.45, ease: 'elastic.out(1.4, 0.3)' }
      );
    }

    if (s.health <= 0) {
      s.isGameOver = true;
      setIsGameOver(true);
      setCrashQuote('¡Te caíste por el hueco del pasillo y te quedaste sin energía!');
    } else {
      s.playerX = s.lastCheckpointX;
      s.playerY = s.lastCheckpointY;
      s.vx = 0;
      s.vy = 0;
      s.standingPlatform = null;
      s.isGrounded = false;
      s.slipTimer = 0;
      s.slipVx = 0;
      s.invulnerableTimer = 60;
      s.arcadeDust = [];
      s.popups.push({
        x: s.playerX + 20,
        y: s.playerY - 15,
        text: '¡Checkpoint! (-35 VIDA)',
        color: '#f59e0b',
        alpha: 1,
      });
    }
  };

  // Main Platformer Physics & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW_WIDTH * dpr;
    canvas.height = VIEW_HEIGHT * dpr;
    ctx.scale(dpr, dpr);

    const loop = () => {
      const s = gameStateRef.current;
      s.frame++;

      // ============================================
      // 1. UPDATE CONTROLS & PHYSICS
      // ============================================
      if (s.isPlaying && !s.isVictory && !s.isGameOver) {
        const keys = keysRef.current;
        const pW = 34;
        const pH = s.isDucking ? 26 : 44;

        // 1. UPDATE MOVING PLATFORMS FIRST & CALCULATE PRECISE DELTAS
        for (const plat of s.platforms) {
          if (plat.type === 'moving_plat') {
            let dx = 0;
            let dy = 0;

            if (plat.vx !== undefined && plat.minX !== undefined && plat.maxX !== undefined) {
              const nextX = plat.x + plat.vx;
              if (nextX <= plat.minX) {
                dx = plat.minX - plat.x;
                plat.x = plat.minX;
                plat.vx = Math.abs(plat.vx);
              } else if (nextX >= plat.maxX) {
                dx = plat.maxX - plat.x;
                plat.x = plat.maxX;
                plat.vx = -Math.abs(plat.vx);
              } else {
                dx = plat.vx;
                plat.x = nextX;
              }
            }

            if (plat.vy !== undefined && plat.minY !== undefined && plat.maxY !== undefined) {
              const nextY = plat.y + plat.vy;
              if (nextY <= plat.minY) {
                dy = plat.minY - plat.y;
                plat.y = plat.minY;
                plat.vy = Math.abs(plat.vy);
              } else if (nextY >= plat.maxY) {
                dy = plat.maxY - plat.y;
                plat.y = plat.maxY;
                plat.vy = -Math.abs(plat.vy);
              } else {
                dy = plat.vy;
                plat.y = nextY;
              }
            }

            plat._dx = dx;
            plat._dy = dy;
          }
        }

        // 2. CARRY PLAYER WITH MOVING PLATFORM WHEN GROUNDED ON ONE
        if (s.standingPlatform && s.standingPlatform.type === 'moving_plat') {
          s.playerX += s.standingPlatform._dx || 0;
          s.playerY += s.standingPlatform._dy || 0;
        }

        // 3. HORIZONTAL PLAYER MOVEMENT & CONTROLS
        if (s.slipTimer > 0) {
          s.slipTimer--;
          s.vx = s.slipVx; // Locked in sliding forward momentum!
          if (keys.left) s.facing = 'left';
          else if (keys.right) s.facing = 'right';

          // Water splash particles trailing behind Esteban
          if (s.frame % 3 === 0) {
            s.particles.push({
              x: s.playerX + (s.facing === 'left' ? 26 : 8),
              y: s.playerY + (s.isDucking ? 24 : 42),
              r: 2 + Math.random() * 2,
              alpha: 0.85,
              vx: (Math.random() - 0.5) * 2,
              vy: -1 - Math.random() * 2,
              color: '#38bdf8',
            });
          }
        } else {
          // Normal Acceleration & Speed
          const ACCEL = s.isDucking ? 0.35 : 0.85;
          const MAX_SPEED = s.isDucking ? 2.4 : 5.5;
          const FRICTION = 0.78;

          if (keys.left) {
            s.vx = Math.max(-MAX_SPEED, s.vx - ACCEL);
            s.facing = 'left';
          } else if (keys.right) {
            s.vx = Math.min(MAX_SPEED, s.vx + ACCEL);
            s.facing = 'right';
          } else {
            s.vx *= FRICTION;
            if (Math.abs(s.vx) < 0.05) s.vx = 0;
          }
        }

        s.playerX += s.vx;
        s.playerX = Math.max(10, Math.min(LEVEL_WIDTH - 50, s.playerX));

        // Horizontal Wall Collisions (Tall archives, racks, vending obstacles)
        const curFeet = s.playerY + pH;
        for (const plat of s.platforms) {
          if (plat.type === 'tall_obstacle') {
            if (curFeet > plat.y + 8 && s.playerY < plat.y + plat.h) {
              const curLeft = s.playerX + 6;
              const curRight = s.playerX + pW - 6;
              if (s.vx > 0 && curRight >= plat.x && curLeft < plat.x) {
                s.playerX = plat.x - pW + 6;
                s.vx = 0;
              } else if (s.vx < 0 && curLeft <= plat.x + plat.w && curRight > plat.x + plat.w) {
                s.playerX = plat.x + plat.w - 6;
                s.vx = 0;
              }
            }
          }
        }

        // 4. VERTICAL DYNAMICS & PLATFORM GROUNDING
        const pLeft = s.playerX + 6;
        const pRight = s.playerX + pW - 6;
        let pFeet = s.playerY + pH;

        if (s.standingPlatform) {
          // Verify if player walked off current platform edges
          const stillOnPlatform =
            pRight > s.standingPlatform.x + 2 && pLeft < s.standingPlatform.x + s.standingPlatform.w - 2;

          if (!stillOnPlatform) {
            // Player stepped off the edge into empty air
            s.standingPlatform = null;
            s.isGrounded = false;
          } else {
            // Solidly anchor player's feet to the platform surface (handles ducking & vertical moving platforms cleanly)
            s.playerY = s.standingPlatform.y - pH;
            pFeet = s.playerY + pH;
            s.vy = 0;
            s.isGrounded = true;
          }
        }

        // If airborne (or just walked off edge), apply gravity and check landings
        if (!s.standingPlatform) {
          const GRAVITY = 0.65;
          s.vy += GRAVITY;
          if (s.vy > 14) s.vy = 14; // Terminal velocity cap prevents tunneling through platforms

          const prevFeet = pFeet;
          const wasAirborneFalling = s.vy;
          s.playerY += s.vy;
          pFeet = s.playerY + pH;

          // Ceiling collision (industrial duct at y = 44)
          if (s.playerY < 46) {
            s.playerY = 46;
            pFeet = s.playerY + pH;
            if (s.vy < 0) s.vy = 0;
          }

          // Check Bouncing Office Chair (Super Spring!)
          let bounced = false;
          for (const plat of s.platforms) {
            if (plat.type === 'bounce_chair') {
              const overlapsX = pRight > plat.x + 2 && pLeft < plat.x + plat.w - 2;
              if (overlapsX && s.vy >= 0 && prevFeet <= plat.y + 14 && pFeet >= plat.y - 4) {
                s.vy = -17.5; // Big super bounce to reach high ventilation ducts!
                s.standingPlatform = null;
                s.isGrounded = false;
                playJumpSound();
                triggerLandingDust(plat.x + plat.w / 2, plat.y + 6, 'bounce_chair', 14);
                s.popups.push({
                  x: plat.x + 16,
                  y: plat.y - 20,
                  text: '¡BOING! 💺',
                  color: '#facc15',
                  alpha: 1,
                });
                bounced = true;
                break;
              }
            }
          }

          // Clean, jitter-free landing on Platforms & Floor
          if (!bounced && s.vy >= 0) {
            let bestPlat: Platform | null = null;
            let bestPlatY = Infinity;

            for (const plat of s.platforms) {
              if (plat.type === 'bounce_chair') continue;
              const overlapsX = pRight > plat.x + 2 && pLeft < plat.x + plat.w - 2;
              if (!overlapsX) continue;

              const platTop = plat.y;
              const wasAbove = prevFeet <= platTop + 14;
              const isAtOrBelow = pFeet >= platTop - 4 && pFeet <= platTop + Math.max(20, s.vy + 8);

              if (wasAbove && isAtOrBelow) {
                // Land on the topmost platform beneath the player
                if (platTop < bestPlatY) {
                  bestPlat = plat;
                  bestPlatY = platTop;
                }
              }
            }

            if (bestPlat) {
              // Trigger GSAP arcade landing dust cloud!
              if (wasAirborneFalling >= 0.8) {
                triggerLandingDust(s.playerX + pW / 2, bestPlat.y, bestPlat.type, wasAirborneFalling);
              }

              s.standingPlatform = bestPlat;
              s.playerY = bestPlat.y - pH;
              pFeet = s.playerY + pH;
              s.vy = 0;
              s.isGrounded = true;

              // Checkpoint and Zone Updates
              if (bestPlat.zone && bestPlat.zone !== s.currentZone) {
                s.currentZone = bestPlat.zone;
                setCurrentZoneName(bestPlat.zone);
              }

              if (bestPlat.label && bestPlat.x > s.lastCheckpointX + 500) {
                s.lastCheckpointX = bestPlat.x + 20;
                s.lastCheckpointY = bestPlat.y - pH;
                s.checkpointLabel = bestPlat.label;
                setCheckpointName(bestPlat.label);
              }
            }
          }
        }

        // Fall into gap below floor
        if (s.playerY > VIEW_HEIGHT + 30) {
          handlePitFall();
        }

        // Decrement hit invulnerability timer
        if (s.invulnerableTimer > 0) {
          s.invulnerableTimer--;
        }

        // ============================================
        // DYNAMIC HAZARDS UPDATE & COLLISION LOGIC
        // ============================================
        for (let i = 0; i < s.hazards.length; i++) {
          const h = s.hazards[i];

          // 1. Moving hazard patrols (Teams notifications)
          if (h.vx !== undefined && h.minX !== undefined && h.maxX !== undefined) {
            h.x += h.vx;
            if (h.x > h.maxX || h.x < h.minX) {
              h.vx = -h.vx;
            }
          }

          // 2. Water / Soup Puddles: Slippery mechanic (Slide fast!)
          if (h.type === 'water_puddle' || h.type === 'coffee_spill' || h.type === 'soup_spill') {
            const onPuddle =
              pRight > h.x &&
              pLeft < h.x + h.w &&
              pFeet >= h.y - 4 &&
              pFeet <= h.y + h.h + 8;

            if (onPuddle && s.isGrounded && s.slipTimer <= 0) {
              s.slipTimer = 32;
              const slipDir = s.vx > 0.1 ? 1 : s.vx < -0.1 ? -1 : (s.facing === 'left' ? -1 : 1);
              s.slipVx = slipDir * (s.isDucking ? 8.2 : 7.0);
              s.vx = s.slipVx;
              playSlipSound();
              s.popups.push({
                x: s.playerX + 16,
                y: s.playerY - 14,
                text: '¡RESBALÓN! 💦',
                color: '#38bdf8',
                alpha: 1,
              });
              for (let sp = 0; sp < 8; sp++) {
                s.particles.push({
                  x: s.playerX + 16,
                  y: s.playerY + 42,
                  r: 2 + Math.random() * 2.5,
                  alpha: 0.9,
                  vx: (Math.random() - 0.5) * 4,
                  vy: -Math.random() * 3,
                  color: h.type === 'soup_spill' ? '#d97706' : h.type === 'coffee_spill' ? '#92400e' : '#38bdf8',
                });
              }
            }
            continue; // Puddles cause sliding rather than direct fatality
          }

          // 3. Falling Ceiling Lamp (Shakes and crashes down when Esteban approaches!)
          if (h.type === 'falling_lamp') {
            const lampCenterX = h.x + h.w / 2;
            const dist = Math.abs((s.playerX + 16) - lampCenterX);
            const isApproaching = (s.playerX + 16) < lampCenterX && dist < 190;

            if (h.fallState === 'idle' && isApproaching) {
              h.fallState = 'shaking';
              h.shakeTimer = 22;
              playElectricSparkSound();
            } else if (h.fallState === 'shaking') {
              h.shakeTimer = (h.shakeTimer || 22) - 1;
              h.x += (Math.random() - 0.5) * 3; // Nervous vibration
              if (s.frame % 3 === 0) {
                s.particles.push({
                  x: h.x + Math.random() * h.w,
                  y: h.y + 12,
                  r: 2,
                  alpha: 1,
                  vx: (Math.random() - 0.5) * 3,
                  vy: Math.random() * 2,
                  color: '#facc15',
                });
              }
              if (h.shakeTimer <= 0) {
                h.fallState = 'falling';
                h.vy = 2.4;
              }
            } else if (h.fallState === 'falling') {
              h.vy = (h.vy || 2.4) + 0.85;
              h.y += h.vy;
              if (h.y >= FLOOR_Y - 16) {
                h.fallState = 'broken';
                h.y = FLOOR_Y - 12;
                playCrashSound();
                for (let k = 0; k < 12; k++) {
                  s.particles.push({
                    x: h.x + h.w / 2,
                    y: FLOOR_Y - 6,
                    r: 2 + Math.random() * 2.5,
                    alpha: 1,
                    vx: (Math.random() - 0.5) * 6,
                    vy: -Math.random() * 4,
                    color: '#e2e8f0',
                  });
                }
              }
            }

            // Hazard collision while falling!
            if (h.fallState === 'falling' && s.invulnerableTimer <= 0) {
              const lampHit =
                pRight > h.x + 4 &&
                pLeft < h.x + h.w - 4 &&
                pFeet > h.y + 4 &&
                s.playerY < h.y + h.h - 4;
              if (lampHit) {
                takeHazardDamage(35, '¡Te cayó una luz del techo encima!');
                break;
              }
            }
            continue;
          }

          // 4. Rogue Printer Station (Shoots flying paper projectiles)
          if (h.type === 'printer_station') {
            h.shootCooldown = (h.shootCooldown || 85) - 1;
            if (h.shootCooldown <= 0) {
              h.shootCooldown = 95 + Math.floor(Math.random() * 30);
              // Spawns flying paper sheet projectile
              s.hazards.push({
                id: Date.now() + Math.random(),
                x: h.x - 12,
                y: h.y + 8,
                w: 24,
                h: 16,
                type: 'paper_projectile',
                vx: -4.8,
                duckable: true,
                label: 'Folio descontrolado',
                rotation: 0,
              });
              // Toner smoke puff
              s.particles.push({
                x: h.x - 4,
                y: h.y + 12,
                r: 5,
                alpha: 0.8,
                vx: -1.5,
                vy: -0.5,
                color: '#475569',
              });
            }

            // Printer obstacle collision
            if (s.invulnerableTimer <= 0) {
              const collidesPrinter =
                pRight > h.x + 4 &&
                pLeft < h.x + h.w - 4 &&
                pFeet > h.y + 4 &&
                s.playerY < h.y + h.h - 4;
              if (collidesPrinter) {
                takeHazardDamage(30, '¡Tropezaste con la impresora averiada!');
                break;
              }
            }
            continue;
          }

          // 5. Flying Paper Projectile
          if (h.type === 'paper_projectile') {
            h.x += h.vx || -4.8;
            h.rotation = (h.rotation || 0) + 0.12;

            // Duckable! If ducking, Esteban slides safely underneath!
            if (s.isDucking && pFeet > h.y + h.h) {
              continue;
            }

            if (s.invulnerableTimer <= 0) {
              const collidesPaper =
                pRight > h.x + 2 &&
                pLeft < h.x + h.w - 2 &&
                pFeet > h.y + 2 &&
                s.playerY < h.y + h.h - 2;

              if (collidesPaper) {
                takeHazardDamage(20, '¡Un folio disparado a toda velocidad te cortó el paso!');
                break;
              }
            }
            continue;
          }

          // 6. Microsoft Teams Alert & Other Obstacles (Briefs, etc.)
          if (h.duckable && s.isDucking && pFeet > h.y + h.h) {
            continue; // Ducked safely!
          }

          if (s.invulnerableTimer <= 0) {
            const collides =
              pRight > h.x + 4 &&
              pLeft < h.x + h.w - 4 &&
              pFeet > h.y + 4 &&
              s.playerY < h.y + h.h - 4;

            if (collides) {
              takeHazardDamage(25, `¡${h.label} te cortó el paso!`);
              break;
            }
          }
        }

        // Clean up out of bounds paper projectiles
        s.hazards = s.hazards.filter(
          (hz) => !(hz.type === 'paper_projectile' && hz.x < s.cameraX - 120)
        );

        // Collectibles check (Coffee & Team items recharge life bar!)
        for (const item of s.collectibles) {
          if (!item.collected) {
            const dist = Math.hypot(s.playerX + 17 - item.x, s.playerY + 22 - item.y);
            if (dist < 34) {
              item.collected = true;

              if (item.type === 'team_object' && item.objectIdx !== undefined) {
                s.collectedObjects.push(item.objectIdx);
                setObjectsCollected([...s.collectedObjects]);
                s.score += 250;

                // María's Book provides +50 full boost, other team objects provide +45 health!
                const boost = item.objectIdx === 3 ? 50 : 45;
                s.health = Math.min(100, s.health + boost);
                setHealth(s.health);
                playHealSound();
                playItemCollectSound();

                s.popups.push({
                  x: item.x,
                  y: item.y - 18,
                  text: `¡${item.label}! +${boost} VIDA`,
                  color: '#FFCC00',
                  alpha: 1,
                });

                // Sparkling golden/emerald heal particles
                for (let k = 0; k < 12; k++) {
                  s.particles.push({
                    x: s.playerX + 16 + (Math.random() - 0.5) * 24,
                    y: s.playerY + 20 + (Math.random() - 0.5) * 24,
                    r: 2.5 + Math.random() * 2,
                    alpha: 1,
                    vx: (Math.random() - 0.5) * 4,
                    vy: -2 - Math.random() * 2,
                    color: k % 2 === 0 ? '#ffd500' : '#4ade80',
                  });
                }
              } else if (item.type === 'coffee') {
                // Coffee restores +35 health!
                s.health = Math.min(100, s.health + 35);
                setHealth(s.health);
                s.score += 100;
                playHealSound();

                s.popups.push({
                  x: item.x,
                  y: item.y - 18,
                  text: `+35 VIDA ☕`,
                  color: '#4ade80',
                  alpha: 1,
                });

                // Healing green coffee steam sparkles
                for (let k = 0; k < 12; k++) {
                  s.particles.push({
                    x: s.playerX + 16 + (Math.random() - 0.5) * 20,
                    y: s.playerY + 20 + (Math.random() - 0.5) * 20,
                    r: 2.5 + Math.random() * 2,
                    alpha: 1,
                    vx: (Math.random() - 0.5) * 3,
                    vy: -1.8 - Math.random() * 2.5,
                    color: '#4ade80',
                  });
                }
              } else {
                // Tag bonus restores +20 health!
                s.health = Math.min(100, s.health + 20);
                setHealth(s.health);
                s.score += 50;
                playHealSound();

                s.popups.push({
                  x: item.x,
                  y: item.y - 14,
                  text: `+20 VIDA ⭐`,
                  color: '#38bdf8',
                  alpha: 1,
                });
              }
              setScore(s.score);
            }
          }
        }

        // Friendly Yago interaction: touching Yago's desk area grants bonus cheering!
        if (s.playerX > 1580 && s.playerX < 1720 && s.frame % 120 === 0) {
          s.popups.push({
            x: 1650,
            y: FLOOR_Y - 140,
            text: 'Yago: «¡A por las 16:45! 👍»',
            color: '#fbbf24',
            alpha: 1,
          });
        }

        // Camera follow
        const targetCamX = s.playerX - VIEW_WIDTH * 0.35;
        s.cameraX += (targetCamX - s.cameraX) * 0.1;
        s.cameraX = Math.max(0, Math.min(LEVEL_WIDTH - VIEW_WIDTH, s.cameraX));

        // WORK SCHEDULE: 07:45 AM TO 16:45 PM
        const startMinutes = 7 * 60 + 45; // 07:45 AM = 465 mins
        const endMinutes = 16 * 60 + 45;  // 16:45 PM = 1005 mins
        const totalDuration = endMinutes - startMinutes;
        const progress = Math.min(1, s.playerX / (LEVEL_WIDTH - 300));

        const currentMins = startMinutes + Math.floor(progress * totalDuration);
        const hr = Math.floor(currentMins / 60);
        const mn = currentMins % 60;
        const formattedTime = currentMins >= endMinutes
          ? '16:45 ¡Hora de salir!'
          : `${String(hr).padStart(2, '0')}:${String(mn).padStart(2, '0')}`;
        setCurrentTimeFormatted(formattedTime);

        // Victory at Exit Door (x >= 7240)
        if (s.playerX >= 7240 && !s.isVictory) {
          s.isVictory = true;
          setIsVictory(true);
          playVictorySound();
          confetti({
            particleCount: 180,
            spread: 110,
            origin: { y: 0.5 },
            colors: ['#ffd500', '#10b981', '#3b82f6', '#ffffff'],
          });
        }

        // Particles & Popups update
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.04;
          if (p.alpha <= 0) s.particles.splice(i, 1);
        }

        for (let i = s.popups.length - 1; i >= 0; i--) {
          const pop = s.popups[i];
          pop.y -= 0.8;
          pop.alpha -= 0.022;
          if (pop.alpha <= 0) s.popups.splice(i, 1);
        }
      }

      // ============================================
      // 2. RENDER THE EXPANDED PIXEL-ART OFFICE WORLD
      // Frontal 2D Side-View Style (matching user images!)
      // ============================================
      ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

      // Deep Wall Base Color
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

      // Save for world-space camera scrolling
      ctx.save();
      ctx.translate(-Math.floor(s.cameraX), 0);

      // ============================================
      // A. DISTINCTIVE ROOM/ZONE WALL BACKGROUNDS
      // (No text banners at the top as requested!)
      // ============================================

      const hasPixelBgs =
        bgImagesRef.current.morningOffice?.complete &&
        bgImagesRef.current.morningOffice.naturalWidth > 0;

      if (!hasPixelBgs) {
      // --- SECTOR 1: OPEN SPACE FNAC (x: 0 - 1520) ---
      // Warm beige/cream office walls fallback while pixel art loads
      ctx.fillStyle = '#ece5d8';
      ctx.fillRect(0, 44, 1520, FLOOR_Y - 44);

      // Pixel Art Wall Dither Pattern (retro 16-bit stipple effect)
      ctx.fillStyle = '#ded5c5';
      for (let px = 0; px < 1520; px += 16) {
        for (let py = 50; py < FLOOR_Y - 24; py += 16) {
          ctx.fillRect(px, py, 2, 2);
          ctx.fillRect(px + 8, py + 8, 2, 2);
        }
      }

      // Wall baseboard trim
      ctx.fillStyle = '#c5baa5';
      ctx.fillRect(0, FLOOR_Y - 20, 1520, 20);
      ctx.fillStyle = '#a69980';
      ctx.fillRect(0, FLOOR_Y - 22, 1520, 2);

      // Pixel Art Office Windows overlooking City Skyline (with half-drawn blinds)
      for (const wx of [160, 480, 840, 1180]) {
        // Window outer frame
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(wx - 2, 88, 154, 134);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx - 2, 88, 154, 134);

        // Sky background through window (8-bit stepped pixel sky gradient)
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(wx, 90, 150, 40);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(wx, 130, 150, 40);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(wx, 170, 150, 50);

        // Pixel Sun / Warm Glow
        ctx.fillStyle = '#fde047';
        ctx.fillRect(wx + 110, 105, 18, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(wx + 113, 108, 12, 12);

        // Pixel Skyline Buildings (Stepped silhouettes)
        // Building 1 (tall)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx + 10, 135, 34, 85);
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + 12, 137, 30, 83);
        // Yellow pixel window lights
        ctx.fillStyle = '#fef08a';
        for (let r = 145; r < 210; r += 12) {
          ctx.fillRect(wx + 16, r, 5, 6);
          ctx.fillRect(wx + 26, r, 5, 6);
          ctx.fillRect(wx + 34, r, 4, 6);
        }

        // Building 2 (mid)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx + 48, 155, 42, 65);
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + 50, 157, 38, 63);
        for (let r = 165; r < 210; r += 12) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(wx + 56, r, 5, 6);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(wx + 68, r, 5, 6);
          ctx.fillRect(wx + 78, r, 5, 6);
        }

        // Building 3 (right spire)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx + 94, 140, 46, 80);
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + 96, 142, 42, 78);
        // Spire antenna
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(wx + 116, 125, 3, 15);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(wx + 115, 123, 5, 3); // Red beacon light
        for (let r = 150; r < 210; r += 12) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(wx + 102, r, 5, 6);
          ctx.fillRect(wx + 114, r, 5, 6);
          ctx.fillRect(wx + 126, r, 5, 6);
        }

        // Pixel Venetian Louvered Blinds (half-open, covering top 45px)
        for (let slat = 92; slat < 135; slat += 8) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(wx + 2, slat, 146, 4);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(wx + 2, slat + 4, 146, 2);
        }
        // Blind draw cords
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(wx + 140, 92, 1.5, 55);
        ctx.fillRect(wx + 143, 92, 1.5, 50);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(wx + 138, 145, 5, 6);
        ctx.fillRect(wx + 141, 140, 5, 6);

        // Window central mullion cross
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx + 73, 90, 4, 130);
        ctx.fillRect(wx, 150, 150, 3);
      }

      // Wooden Doors with detailed grain & silver handle (scaled realistically to Esteban ~88px tall, matching image_a5e0ef67.png!)
      const doorH = 88;
      const doorW = 46;
      for (const dx of [60, 680, 1360]) {
        const dy = FLOOR_Y - doorH;
        // Outer dark wood door frame
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(dx - 3, dy - 3, doorW + 6, doorH + 3);

        // Door wooden body
        ctx.fillStyle = '#852e09';
        ctx.fillRect(dx, dy, doorW, doorH);

        // Door 680 has the reinforced security wire-mesh window (image_a5e0ef67.png)
        if (dx === 680) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(dx + 6, dy + 8, doorW - 12, 32);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1;
          for (let gy = dy + 14; gy < dy + 40; gy += 6) {
            ctx.beginPath();
            ctx.moveTo(dx + 6, gy);
            ctx.lineTo(dx + doorW - 6, gy);
            ctx.stroke();
          }
          for (let gx = dx + 12; gx < dx + doorW - 6; gx += 6) {
            ctx.beginPath();
            ctx.moveTo(gx, dy + 8);
            ctx.lineTo(gx, dy + 40);
            ctx.stroke();
          }
        } else {
          // Upper recessed wood grain panel
          ctx.fillStyle = '#a1420d';
          ctx.fillRect(dx + 5, dy + 8, doorW - 10, 32);
          ctx.fillStyle = '#782d08';
          ctx.fillRect(dx + 8, dy + 11, doorW - 16, 26);
        }

        // Lower recessed wood panel
        ctx.fillStyle = '#a1420d';
        ctx.fillRect(dx + 5, dy + 46, doorW - 10, 34);
        ctx.fillStyle = '#782d08';
        ctx.fillRect(dx + 8, dy + 49, doorW - 16, 28);

        // Silver door lever handle at waist height (dy + 44 = FLOOR_Y - 44)
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(dx + doorW - 12, dy + 44, 9, 3);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(dx + doorW - 5, dy + 46, 3, 7);
      }

      // Wall Clocks (like image_a5e0ef67.png)
      for (const clkX of [380, 1040]) {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(clkX, 110, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(clkX, 110, 20, 0, Math.PI * 2);
        ctx.fill();
        // Clock tick marks & hands
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(clkX, 110);
        ctx.lineTo(clkX, 96);
        ctx.moveTo(clkX, 110);
        ctx.lineTo(clkX + 8, 114);
        ctx.stroke();
      }

      // Wall Sockets [ : ]
      for (const sockX of [410, 780, 1140]) {
        ctx.fillStyle = '#d6cebe';
        ctx.fillRect(sockX, FLOOR_Y - 60, 16, 22);
        ctx.fillStyle = '#475569';
        ctx.fillRect(sockX + 4, FLOOR_Y - 54, 3, 4);
        ctx.fillRect(sockX + 9, FLOOR_Y - 54, 3, 4);
      }

      // Water Cooler Station with puddle & Wall Plug Adapter (exact match to image_a5e0ef67.png!)
      const wcX = 260;
      // Electric wall socket with plugged adapter and dangling black cable (image_a5e0ef67.png)
      ctx.fillStyle = '#d6cebe';
      ctx.fillRect(wcX - 28, FLOOR_Y - 70, 16, 22);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wcX - 24, FLOOR_Y - 65, 3, 3);
      ctx.fillRect(wcX - 19, FLOOR_Y - 65, 3, 3);
      // Plugged wall charger adapter
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wcX - 25, FLOOR_Y - 67, 10, 12);
      // Dangling wire leading down to floor
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wcX - 20, FLOOR_Y - 55);
      ctx.bezierCurveTo(wcX - 16, FLOOR_Y - 26, wcX - 12, FLOOR_Y - 14, wcX - 6, FLOOR_Y - 3);
      ctx.stroke();

      // White water cooler body
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(wcX + 8, FLOOR_Y - 95, 36, 75);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wcX + 8, FLOOR_Y - 95, 36, 75);
      // Inverted blue water bottle on top
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(wcX + 11, FLOOR_Y - 142, 30, 46, 6);
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Bubbles in bottle
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(wcX + 22, FLOOR_Y - 120, 4, 0, Math.PI * 2);
      ctx.arc(wcX + 30, FLOOR_Y - 130, 3, 0, Math.PI * 2);
      ctx.fill();
      // Cup dispenser on the side
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wcX + 2, FLOOR_Y - 80, 6, 40);
      // Large irregular puddle on floor (from image_a5e0ef67.png!)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.beginPath();
      ctx.ellipse(wcX + 26, FLOOR_Y - 4, 38, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Potted Ficus Plant in Terracotta Pot (from image_888bdcca.png)
      for (const plantX of [140, 1140]) {
        // Terracotta pot
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(plantX, FLOOR_Y - 35);
        ctx.lineTo(plantX + 28, FLOOR_Y - 35);
        ctx.lineTo(plantX + 24, FLOOR_Y - 4);
        ctx.lineTo(plantX + 4, FLOOR_Y - 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#9a3412';
        ctx.fillRect(plantX - 2, FLOOR_Y - 38, 32, 5); // Pot rim
        // Lush green leaves
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(plantX + 14, FLOOR_Y - 48, 14, 0, Math.PI * 2);
        ctx.arc(plantX + 6, FLOOR_Y - 56, 10, 0, Math.PI * 2);
        ctx.arc(plantX + 22, FLOOR_Y - 58, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Notice Boards with Pinned Notes (from image_888bdcca.png)
      for (const nbX of [280, 960]) {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(nbX, 115, 80, 55);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(nbX + 4, 119, 72, 47);
        // Sticky notes
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(nbX + 8, 124, 18, 18);
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(nbX + 32, 126, 18, 16);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(nbX + 54, 128, 16, 20);
      }

      // --- SECTOR 2: DESPACHO DE YAGO (x: 1520 - 3080) ---
      // Executive mahogany wood-paneled walls with brass moldings
      ctx.fillStyle = '#451a03';
      ctx.fillRect(1520, 44, 1560, FLOOR_Y - 44);
      // Vertical wood paneling slats
      for (let px = 1520; px < 3080; px += 36) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 4, 44, 28, FLOOR_Y - 44 - 24);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(px + 6, 50, 24, FLOOR_Y - 44 - 36);
      }
      // Executive baseboard & crown molding
      ctx.fillStyle = '#291003';
      ctx.fillRect(1520, FLOOR_Y - 24, 1560, 24);
      ctx.fillStyle = '#ffd500';
      ctx.fillRect(1520, FLOOR_Y - 26, 1560, 2); // Brass floor line
      ctx.fillRect(1520, 44, 1560, 3); // Brass crown line

      // Large Strategy Whiteboard on Wheels (from image_888bdcca.png)
      const wbX = 1840;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(wbX - 10, 110, 170, 95);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wbX - 6, 114, 162, 87);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.strokeRect(wbX - 10, 110, 170, 95);
      // Whiteboard graphs & KPIs
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('ESTRATEGIA Q4 FNAC', wbX + 8, 130);
      // Bar chart
      ctx.fillStyle = '#10b981';
      ctx.fillRect(wbX + 15, 175, 14, 20);
      ctx.fillRect(wbX + 35, 160, 14, 35);
      ctx.fillRect(wbX + 55, 150, 14, 45);
      ctx.fillRect(wbX + 75, 140, 14, 55);
      // Red line trend
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wbX + 22, 175);
      ctx.lineTo(wbX + 42, 160);
      ctx.lineTo(wbX + 62, 150);
      ctx.lineTo(wbX + 82, 140);
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('OBJETIVO 16:45', wbX + 96, 155);

      // Framed Diplomas & Golden Awards on the wall
      for (const dipX of [2120, 2500, 2760]) {
        ctx.fillStyle = '#ffd500';
        ctx.fillRect(dipX, 105, 55, 42);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(dipX + 4, 109, 47, 34);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(dipX + 10, 116, 35, 4);
        ctx.fillRect(dipX + 10, 124, 28, 3);
        ctx.fillRect(dipX + 10, 131, 32, 3);
      }

      // Friendly Yago NPC sitting/standing at his desk (Cheering Esteban!)
      const yagoX = 1630;
      // Executive high-back leather chair
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.roundRect(yagoX - 10, FLOOR_Y - 140, 44, 60, 6);
      ctx.fill();
      // Yago avatar sprite art
      // Body & suit
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(yagoX, FLOOR_Y - 110, 24, 30);
      // Blue tie & shirt
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(yagoX + 8, FLOOR_Y - 110, 8, 14);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(yagoX + 10, FLOOR_Y - 106, 4, 10);
      // Head & hair
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(yagoX + 12, FLOOR_Y - 118, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.arc(yagoX + 12, FLOOR_Y - 122, 11, Math.PI, Math.PI * 2);
      ctx.fill();
      // Eyes & smile
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(yagoX + 9, FLOOR_Y - 119, 2, 2);
      ctx.fillRect(yagoX + 15, FLOOR_Y - 119, 2, 2);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(yagoX + 12, FLOOR_Y - 114, 3, 0, Math.PI);
      ctx.stroke();
      // Thumbs up arm
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(yagoX + 24, FLOOR_Y - 106, 12, 5);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(yagoX + 34, FLOOR_Y - 112, 6, 8); // Thumbs up!

      // Yago's friendly speech bubble
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(yagoX - 35, FLOOR_Y - 170, 110, 24, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffd500';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('¡Grande Esteban! 👋', yagoX + 20, FLOOR_Y - 154);

      // --- SECTOR 3: DATA CENTER Y SERVIDORES (x: 3080 - 4550) ---
      // High-tech dark server hall walls with server racks & blinking LEDs
      ctx.fillStyle = '#090d16';
      ctx.fillRect(3080, 44, 1470, FLOOR_Y - 44);
      // Wall grid seams
      for (let sx = 3080; sx < 4550; sx += 60) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, 44, 60, FLOOR_Y - 44);
      }
      // Server Racks against the wall
      for (const rackX of [3120, 3350, 3600, 3850, 4100, 4320]) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rackX, 100, 52, FLOOR_Y - 100);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(rackX, 100, 52, FLOOR_Y - 100);

        // Blinking LEDs across server units
        for (let unitY = 110; unitY < FLOOR_Y - 20; unitY += 18) {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(rackX + 4, unitY, 44, 14);
          // Green / cyan / amber blinking LEDs
          const led1 = (s.frame + unitY) % 30 < 15 ? '#10b981' : '#047857';
          const led2 = (s.frame + unitY * 2) % 40 < 20 ? '#38bdf8' : '#0369a1';
          const led3 = (s.frame + unitY * 3) % 24 < 12 ? '#f59e0b' : '#78350f';
          ctx.fillStyle = led1;
          ctx.fillRect(rackX + 8, unitY + 5, 4, 4);
          ctx.fillStyle = led2;
          ctx.fillRect(rackX + 16, unitY + 5, 4, 4);
          ctx.fillStyle = led3;
          ctx.fillRect(rackX + 24, unitY + 5, 4, 4);
        }
      }

      // Overhead Cable Trays with multicolored fiber cables
      ctx.fillStyle = '#475569';
      ctx.fillRect(3080, 60, 1470, 8);
      // Cable lines
      ctx.strokeStyle = '#ea580c'; // Orange fiber
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(3080, 62);
      ctx.lineTo(4550, 62);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8'; // Blue network
      ctx.beginPath();
      ctx.moveTo(3080, 65);
      ctx.lineTo(4550, 65);
      ctx.stroke();
      ctx.strokeStyle = '#facc15'; // Yellow power
      ctx.beginPath();
      ctx.moveTo(3080, 67);
      ctx.lineTo(4550, 67);
      ctx.stroke();

      // --- SECTOR 4: EL COMEDOR Y CAFETERÍA (x: 4550 - 6120) ---
      // Subway kitchen tiles with blue accent border
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(4550, 44, 1570, FLOOR_Y - 44);
      // Subway tile grid
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      for (let ty = 60; ty < FLOOR_Y; ty += 20) {
        ctx.beginPath();
        ctx.moveTo(4550, ty);
        ctx.lineTo(6120, ty);
        ctx.stroke();
      }
      for (let tx = 4550; tx < 6120; tx += 40) {
        ctx.beginPath();
        ctx.moveTo(tx, 60);
        ctx.lineTo(tx, FLOOR_Y);
        ctx.stroke();
      }
      // Decorative blue accent kitchen stripe
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(4550, 130, 1570, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(4550, 138, 1570, 3);

      // Large Coffee Island & Counter with animated steam puffs
      const cofX = 4720;
      ctx.fillStyle = '#334155';
      ctx.fillRect(cofX, FLOOR_Y - 80, 70, 60);
      // Espresso machine
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cofX + 12, FLOOR_Y - 120, 46, 40);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cofX + 16, FLOOR_Y - 110, 8, 8); // Red power button
      // Rising steam
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      const steamY = (s.frame * 1.5) % 30;
      ctx.beginPath();
      ctx.arc(cofX + 28, FLOOR_Y - 130 - steamY, 4 + steamY * 0.2, 0, Math.PI * 2);
      ctx.arc(cofX + 42, FLOOR_Y - 135 - steamY, 3 + steamY * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Cardboard Pizza Box Stack on Breakroom counter (from image_888bdcca.png!)
      const pzX = 4820;
      ctx.fillStyle = '#d97706';
      ctx.fillRect(pzX, FLOOR_Y - 26, 36, 8);
      ctx.fillRect(pzX + 2, FLOOR_Y - 34, 34, 8);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1;
      ctx.strokeRect(pzX, FLOOR_Y - 26, 36, 8);
      ctx.strokeRect(pzX + 2, FLOOR_Y - 34, 34, 8);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 6px sans-serif';
      ctx.fillText('PIZZA', pzX + 8, FLOOR_Y - 29);

      // Cute Office Mascot Dog (from image_888bdcca.png!)
      const dogX = 4615;
      // Body
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.roundRect(dogX, FLOOR_Y - 22, 22, 14, 4);
      ctx.fill();
      // White patch on chest
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dogX + 10, FLOOR_Y - 18, 8, 10);
      // Head
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(dogX + 22, FLOOR_Y - 24, 8, 0, Math.PI * 2);
      ctx.fill();
      // Floppy ear
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(dogX + 18, FLOOR_Y - 24, 3, 6, Math.PI / 6, 0, Math.PI * 2);
      ctx.fill();
      // Eyes & cute nose
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dogX + 24, FLOOR_Y - 26, 2, 2);
      ctx.fillRect(dogX + 27, FLOOR_Y - 23, 2, 2);
      // Red collar
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(dogX + 17, FLOOR_Y - 18, 5, 3);
      // Animated wagging tail
      const tailAngle = Math.sin(s.frame * 0.25) * 5;
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dogX, FLOOR_Y - 16);
      ctx.lineTo(dogX - 7, FLOOR_Y - 24 + tailAngle);
      ctx.stroke();

      // Snack Vending Machine (Glowing)
      const vendX = 5020;
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(vendX, FLOOR_Y - 170, 60, 150);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(vendX + 8, FLOOR_Y - 158, 44, 85);
      // Snack items inside vending
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(vendX + 12, FLOOR_Y - 145, 10, 6);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(vendX + 26, FLOOR_Y - 145, 10, 6);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(vendX + 12, FLOOR_Y - 125, 10, 6);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(vendX + 26, FLOOR_Y - 125, 10, 6);

      // Community Tupper Bulletin Board
      const commX = 5400;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(commX, 105, 90, 65);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(commX + 4, 109, 82, 57);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 7px sans-serif';
      ctx.fillText('MENÚ DEL DÍA', commX + 10, 122);
      ctx.fillText('🥪 Tuppers en nevera', commX + 10, 134);
      ctx.fillText('☕ Café recién hecho', commX + 10, 146);
      ctx.fillText('🎉 ¡Fiesta Esteban!', commX + 10, 158);

      // --- SECTOR 5: SALIDA 16:45 (x: 6120 - 7600) ---
      // Sleek modern reception hall & Exit glass doors
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(6120, 44, 1480, FLOOR_Y - 44);
      ctx.fillStyle = '#334155';
      ctx.fillRect(6120, FLOOR_Y - 30, 1480, 30);

      // Giant Digital Clock Displaying 16:45:00
      const digClkX = 6480;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(digClkX, 100, 160, 50);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(digClkX, 100, 160, 50);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('16:45:00', digClkX + 80, 135);

      // Farewell banner hanging from ceiling
      const banX = 6800;
      ctx.fillStyle = '#ffd500';
      ctx.fillRect(banX, 90, 240, 45);
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.strokeRect(banX, 90, 240, 45);
      ctx.fillStyle = '#000000';
      ctx.font = 'black 12px sans-serif';
      ctx.fillText('¡GRACIAS POR TODO, ESTEBAN!', banX + 120, 118);

      // Grand Glass Exit Door at x: 7240
      const exitX = 7240;
      // Outside sunny sky beaming through glass
      const outsideGrad = ctx.createLinearGradient(exitX, 100, exitX, FLOOR_Y);
      outsideGrad.addColorStop(0, '#fef08a');
      outsideGrad.addColorStop(1, '#67e8f9');
      ctx.fillStyle = outsideGrad;
      ctx.fillRect(exitX, 120, 100, FLOOR_Y - 120);

      // Metal door frame
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 6;
      ctx.strokeRect(exitX, 120, 100, FLOOR_Y - 120);
      // Green Emergency Exit Sign
      ctx.fillStyle = '#059669';
      ctx.fillRect(exitX - 10, 85, 120, 28);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'black 12px sans-serif';
      ctx.fillText('SALIDA 16:45', exitX + 50, 104);

      // Red carpet in front of exit
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(exitX - 120, FLOOR_Y - 4, 150, 6);
      ctx.fillStyle = '#ffd500';
      ctx.fillRect(exitX - 120, FLOOR_Y - 5, 150, 1);
      } else {
        // --- BESPOKE 16-BIT/32-BIT PIXEL-ART SIDE-SCROLLER BACKGROUNDS ---
        ctx.imageSmoothingEnabled = false;

        const drawSectorBackdrop = (
          imgKey: string,
          startX: number,
          endX: number,
          fallbackColor: string,
          veilAlpha: number,
          stretchFinal = false
        ) => {
          const bgHeight = FLOOR_Y - 44;
          const sectorWidth = endX - startX;
          ctx.fillStyle = fallbackColor;
          ctx.fillRect(startX, 44, sectorWidth, bgHeight);

          const img = bgImagesRef.current[imgKey];
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(startX, 44, sectorWidth, bgHeight);
            ctx.clip();

            if (stretchFinal) {
              const panelW = Math.round(sectorWidth / 2);
              ctx.drawImage(img, startX, 44, panelW, bgHeight);
              ctx.drawImage(img, startX + panelW, 44, sectorWidth - panelW, bgHeight);
            } else {
              const tileW = Math.round((img.naturalWidth / img.naturalHeight) * bgHeight);
              for (let tx = startX; tx < endX; tx += tileW) {
                ctx.drawImage(img, tx, 44, tileW + 1, bgHeight);
              }
            }
            ctx.restore();
          }

          // Subtle desaturation veil so high-contrast foreground platforms pop instantly
          ctx.fillStyle = `rgba(24, 24, 27, ${veilAlpha})`;
          ctx.fillRect(startX, 44, sectorWidth, bgHeight);

          // Crisp architectural divider between zones
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(endX - 5, 44, 10, bgHeight);
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(endX - 1.5, 44, 3, bgHeight);
        };

        // 1. Oficina General (Mañana 09:00)
        drawSectorBackdrop('morningOffice', 0, 1520, '#E4E4E7', 0.14);
        // 2. Despacho de Yago (Mamparas de cristal + vinilos amarillos + cartel YAGO)
        drawSectorBackdrop('yagoOffice', 1520, 3080, '#D4D4D8', 0.15);
        // 3. Oficina General Ala Norte (12:30)
        drawSectorBackdrop('morningOffice', 3080, 4550, '#E4E4E7', 0.16);
        // 4. Comedor / Office (14:00)
        drawSectorBackdrop('diningRoom', 4550, 6120, '#E4E4E7', 0.13);
        // 5. Ascensor (-1) y Garaje Subterráneo con coche listo junto a la rampa de salida
        drawSectorBackdrop('garageExit', 6120, 7600, '#27272A', 0.08, true);

        // Clean goal indicator at the exit car (x: 7240)
        const goalX = 7240;
        ctx.fillStyle = '#18181B';
        ctx.fillRect(goalX - 10, 82, 124, 30);
        ctx.strokeStyle = '#FFCC00';
        ctx.lineWidth = 2;
        ctx.strokeRect(goalX - 10, 82, 124, 30);
        ctx.fillStyle = '#FFCC00';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SALIDA 16:45', goalX + 52, 102);
        ctx.textAlign = 'left';
      }

      // ============================================
      // B. INDUSTRIAL TOP CEILING GIRDER & VENTS
      // ============================================
      ctx.fillStyle = '#2b2d38';
      ctx.fillRect(0, 0, LEVEL_WIDTH, 44);
      ctx.fillStyle = '#1c1c24';
      ctx.fillRect(0, 40, LEVEL_WIDTH, 4);

      // Air Vent Grills [ ||||||| ] along ceiling (identical to image_a5e0ef67.png!)
      for (let vx = 30; vx < LEVEL_WIDTH; vx += 150) {
        ctx.fillStyle = '#3d4150';
        ctx.fillRect(vx, 8, 80, 24);
        ctx.strokeStyle = '#1a1b24';
        ctx.lineWidth = 2;
        ctx.strokeRect(vx, 8, 80, 24);
        // Slats
        for (let sx = vx + 6; sx < vx + 74; sx += 6) {
          ctx.fillStyle = '#1a1b24';
          ctx.fillRect(sx, 12, 3, 16);
        }
      }

      // ============================================
      // C. FLOOR PATTERNS, SUB-FLOOR CONDUIT & PIT GAPS
      // Pits have high-contrast caution stripes, safety cones, and dark abyss!
      // ============================================
      const FLOOR_GAPS = [
        { start: 1350, end: 1520 },
        { start: 2920, end: 3080 },
        { start: 4460, end: 4600 },
        { start: 6020, end: 6160 },
      ];

      const isInGap = (x: number) => {
        return FLOOR_GAPS.some((g) => x >= g.start - 6 && x <= g.end + 6);
      };

      // 1. Solid foreground walking floor with crisp #18181B outline & highlighted top surface
      for (const plat of s.platforms) {
        if (plat.y === FLOOR_Y) {
          const isGarage = plat.x >= 6120;
          const isDining = plat.x >= 4550 && plat.x < 6120;
          const isYago = plat.x >= 1520 && plat.x < 3080;

          // Base structural floor body (neutral concrete/steel/graphite palette)
          ctx.fillStyle = isGarage ? '#27272A' : isYago ? '#3F3F46' : '#52525B';
          ctx.fillRect(plat.x, plat.y, plat.w, 18);

          // Crisp pixel tile seams
          for (let px = plat.x; px < plat.x + plat.w; px += 24) {
            ctx.fillStyle = isGarage
              ? Math.floor(px / 24) % 2 === 0
                ? '#3F3F46'
                : '#27272A'
              : isDining
              ? Math.floor(px / 24) % 2 === 0
                ? '#D4D4D8'
                : '#8A8A93'
              : Math.floor(px / 24) % 2 === 0
              ? '#71717A'
              : '#52525B';
            ctx.fillRect(px + 1, plat.y + 4, 22, 13);
          }

          // Top clearly highlighted walkable surface lip (#FFCC00 corporate accent / crisp off-white)
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(plat.x, plat.y + 1, plat.w, 3);
          ctx.fillStyle = '#18181B';
          ctx.fillRect(plat.x, plat.y, plat.w, 1.5);
          ctx.fillRect(plat.x, plat.y + 17, plat.w, 1.5);
        }
      }

      // 2. Sub-floor Girder with pixel conduits & square status LEDs (EXCEPT where there is a pit!)
      for (let fx = 0; fx < LEVEL_WIDTH; fx += 120) {
        if (isInGap(fx) || isInGap(fx + 110)) continue;

        ctx.fillStyle = '#18181B';
        ctx.fillRect(fx, FLOOR_Y + 18, 120, VIEW_HEIGHT - (FLOOR_Y + 18));

        ctx.fillStyle = '#27272A';
        ctx.fillRect(fx + 2, FLOOR_Y + 22, 112, 36);
        ctx.fillStyle = '#3F3F46';
        ctx.fillRect(fx + 4, FLOOR_Y + 24, 108, 4);
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 2;
        ctx.strokeRect(fx + 2, FLOOR_Y + 22, 112, 36);

        // Pixel rivets
        ctx.fillStyle = '#71717A';
        ctx.fillRect(fx + 6, FLOOR_Y + 26, 2, 2);
        ctx.fillRect(fx + 106, FLOOR_Y + 26, 2, 2);
        ctx.fillRect(fx + 6, FLOOR_Y + 52, 2, 2);
        ctx.fillRect(fx + 106, FLOOR_Y + 52, 2, 2);

        // Horizontal pixel conduits
        ctx.fillStyle = '#0284C7';
        ctx.fillRect(fx + 4, FLOOR_Y + 32, 108, 2);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(fx + 4, FLOOR_Y + 42, 108, 2);

        // Square blinking pixel circuit LEDs
        const isBlink = (s.frame + fx) % 24 < 12;
        ctx.fillStyle = '#09090B';
        ctx.fillRect(fx + 26, FLOOR_Y + 47, 8, 8);
        ctx.fillStyle = isBlink ? '#22C55E' : '#166534';
        ctx.fillRect(fx + 28, FLOOR_Y + 49, 4, 4);

        ctx.fillStyle = '#09090B';
        ctx.fillRect(fx + 40, FLOOR_Y + 47, 8, 8);
        ctx.fillStyle = !isBlink ? '#EF4444' : '#7F1D1D';
        ctx.fillRect(fx + 42, FLOOR_Y + 49, 4, 4);
      }

      // 3. PIT GAPS RENDERING: CRISP 16-BIT PIXEL ART DANGER ZONES
      const drawPixelCone = (cx: number, baseY: number, compact = false) => {
        const x = Math.round(cx);
        const y = Math.round(baseY);
        if (compact) {
          ctx.fillStyle = '#18181B';
          ctx.fillRect(x - 7, y - 3, 14, 3);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(x - 5, y - 6, 10, 3);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x - 4, y - 9, 8, 3);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(x - 3, y - 12, 6, 3);
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(x - 2, y - 15, 4, 3);
        } else {
          ctx.fillStyle = '#18181B';
          ctx.fillRect(x - 9, y - 3, 18, 3);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(x - 7, y - 7, 14, 4);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(x - 5, y - 11, 10, 4);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(x - 4, y - 15, 8, 4);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(x - 3, y - 18, 6, 3);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(x - 2, y - 21, 4, 3);
        }
      };

      for (const gap of FLOOR_GAPS) {
        const gapW = gap.end - gap.start;

        // Banded 16-bit dark pit abyss (no blurry gradients)
        ctx.fillStyle = '#09090B';
        ctx.fillRect(gap.start, FLOOR_Y, gapW, 24);
        ctx.fillStyle = '#050507';
        ctx.fillRect(gap.start, FLOOR_Y + 24, gapW, 28);
        ctx.fillStyle = '#000000';
        ctx.fillRect(gap.start, FLOOR_Y + 52, gapW, VIEW_HEIGHT - (FLOOR_Y + 52));

        // Broken concrete vertical pixel edges
        ctx.fillStyle = '#3F3F46';
        ctx.fillRect(gap.start - 4, FLOOR_Y + 18, 4, VIEW_HEIGHT - (FLOOR_Y + 18));
        ctx.fillRect(gap.end, FLOOR_Y + 18, 4, VIEW_HEIGHT - (FLOOR_Y + 18));
        ctx.fillStyle = '#18181B';
        ctx.fillRect(gap.start - 6, FLOOR_Y + 18, 2, VIEW_HEIGHT - (FLOOR_Y + 18));
        ctx.fillRect(gap.end + 4, FLOOR_Y + 18, 2, VIEW_HEIGHT - (FLOOR_Y + 18));

        // LEFT & RIGHT LIPS: Pixel Black & #FFCC00 Hazard Caution Blocks
        for (let hx = gap.start - 32; hx < gap.start; hx += 8) {
          ctx.fillStyle = Math.floor(hx / 8) % 2 === 0 ? '#FFCC00' : '#18181B';
          ctx.fillRect(hx, FLOOR_Y + 2, 8, 14);
        }
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(gap.start - 32, FLOOR_Y, 32, 2);

        for (let hx = gap.end; hx < gap.end + 32; hx += 8) {
          ctx.fillStyle = Math.floor(hx / 8) % 2 === 0 ? '#FFCC00' : '#18181B';
          ctx.fillRect(hx, FLOOR_Y + 2, 8, 14);
        }
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(gap.end, FLOOR_Y, 32, 2);

        // Pixel-art safety cones on both lips
        drawPixelCone(gap.start - 16, FLOOR_Y);
        drawPixelCone(gap.end + 16, FLOOR_Y);

        // Stepped pixel dangling cables inside pit
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(gap.start + 6, FLOOR_Y + 18, 2, 14);
        ctx.fillRect(gap.start + 8, FLOOR_Y + 32, 2, 16);
        ctx.fillRect(gap.start + 10, FLOOR_Y + 48, 2, 12);

        ctx.fillStyle = '#0284C7';
        ctx.fillRect(gap.end - 8, FLOOR_Y + 18, 2, 14);
        ctx.fillRect(gap.end - 10, FLOOR_Y + 32, 2, 14);
        ctx.fillRect(gap.end - 12, FLOOR_Y + 46, 2, 12);

        // Pixel electric sparks popping in the abyss
        if ((s.frame + gap.start) % 20 < 10) {
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(gap.start + 8, FLOOR_Y + 60, 6, 2);
          ctx.fillRect(gap.start + 10, FLOOR_Y + 58, 2, 6);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(gap.start + 6, FLOOR_Y + 62, 2, 2);
          ctx.fillRect(gap.start + 14, FLOOR_Y + 58, 2, 2);
        }
      }

      // ============================================
      // D. DRAW PLATFORMS & OBSTACLES (16-BIT/32-BIT PIXEL ART)
      // Cohesive neutral office grays (#F2F2F2, #D4D4D8, #8A8A93, #3F3F46, #18181B)
      // with sharp #18181B outlines & bright #FFCC00 walkable top surface lip!
      // ============================================
      for (const plat of s.platforms) {
        if (plat.y === FLOOR_Y) continue;

        const px = Math.round(plat.x);
        const py = Math.round(plat.y);
        const pw = Math.round(plat.w);
        const ph = Math.round(plat.h);

        // Crisp pixel drop-shadow
        ctx.fillStyle = 'rgba(24, 24, 27, 0.45)';
        ctx.fillRect(px + 4, py + 4, pw, ph);

        if (plat.type === 'bounce_chair') {
          const cx = px + Math.round(pw / 2);
          // Pixel base & wheels
          ctx.fillStyle = '#18181B';
          ctx.fillRect(cx - 12, py + ph - 4, 24, 4);
          ctx.fillStyle = '#8A8A93';
          ctx.fillRect(cx - 10, py + ph - 2, 4, 2);
          ctx.fillRect(cx + 6, py + ph - 2, 4, 2);

          // Pixel coiled steel spring (zigzag blocks)
          ctx.fillStyle = '#18181B';
          ctx.fillRect(cx - 6, py + 14, 12, ph - 18);
          for (let sy = py + 15; sy < py + ph - 5; sy += 4) {
            ctx.fillStyle = (sy / 4) % 2 === 0 ? '#D4D4D8' : '#8A8A93';
            ctx.fillRect(cx - 5, sy, 10, 2);
          }

          // Pixel bouncy ergonomic cushion with #FFCC00 pad
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py + 2, pw, 14);
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(px + 2, py + 6, pw - 4, 8);
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(px + 2, py + 3, pw - 4, 4);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(px + 4, py + 3, pw - 8, 2);

          // Animated pixel up-chevron above chair
          const bounceOff = (Math.floor(s.frame / 8) % 2) * 2;
          ctx.fillStyle = '#18181B';
          ctx.fillRect(cx - 5, py - 8 - bounceOff, 10, 6);
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(cx - 1, py - 9 - bounceOff, 2, 2);
          ctx.fillRect(cx - 3, py - 7 - bounceOff, 6, 2);
          ctx.fillRect(cx - 5, py - 5 - bounceOff, 2, 2);
          ctx.fillRect(cx + 3, py - 5 - bounceOff, 2, 2);
        } else if (plat.type === 'moving_plat') {
          const isVert = plat.vy !== undefined;
          // Heavy steel rail chassis
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#27272A';
          ctx.fillRect(px + 6, py + 6, pw - 12, ph - 8);

          // Yellow & graphite hazard corner bolts
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(px + 2, py + 2, pw - 4, 3);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(px + 4, py + 2, pw - 8, 1);

          // Pixel rivets along sides
          ctx.fillStyle = '#D4D4D8';
          ctx.fillRect(px + 4, py + 7, 2, 2);
          ctx.fillRect(px + pw - 6, py + 7, 2, 2);

          // Crisp pixel directional indicator in center
          const midX = px + Math.round(pw / 2);
          const midY = py + 8;
          ctx.fillStyle = '#FFCC00';
          if (isVert) {
            if ((plat.vy ?? 0) >= 0) {
              ctx.fillRect(midX - 3, midY - 1, 6, 2);
              ctx.fillRect(midX - 1, midY + 1, 2, 2);
            } else {
              ctx.fillRect(midX - 1, midY - 1, 2, 2);
              ctx.fillRect(midX - 3, midY + 1, 6, 2);
            }
          } else {
            if ((plat.vx ?? 0) >= 0) {
              ctx.fillRect(midX - 3, midY, 4, 2);
              ctx.fillRect(midX + 1, midY - 1, 2, 4);
            } else {
              ctx.fillRect(midX - 1, midY, 4, 2);
              ctx.fillRect(midX - 3, midY - 1, 2, 4);
            }
          }

          // Pixel thruster flame ticks underneath
          const thrustTick = Math.floor(s.frame / 5) % 2 === 0;
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(px + 6, py + ph, 8, thrustTick ? 4 : 2);
          ctx.fillRect(px + pw - 14, py + ph, 8, thrustTick ? 4 : 2);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(px + 8, py + ph, 4, 2);
          ctx.fillRect(px + pw - 12, py + ph, 4, 2);
        } else if (plat.type === 'tall_obstacle') {
          // Pixel industrial filing cabinet / server rack / office fridge
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          // Metallic vertical highlight on left edge
          ctx.fillStyle = '#71717A';
          ctx.fillRect(px + 2, py + 5, 4, ph - 7);
          ctx.fillStyle = '#27272A';
          ctx.fillRect(px + pw - 6, py + 5, 4, ph - 7);

          // Draw crisp pixel cabinet drawers + metallic handles + yellow label tags
          for (let dy = py + 12; dy < py + ph - 16; dy += 26) {
            ctx.fillStyle = '#18181B';
            ctx.fillRect(px + 6, dy, pw - 12, 22);
            ctx.fillStyle = '#52525B';
            ctx.fillRect(px + 8, dy + 2, pw - 16, 18);
            ctx.fillStyle = '#8A8A93';
            ctx.fillRect(px + 8, dy + 2, pw - 16, 2);
            // Label holder & silver pull handle
            ctx.fillStyle = '#FFCC00';
            ctx.fillRect(px + Math.round(pw / 2) - 5, dy + 6, 10, 4);
            ctx.fillStyle = '#D4D4D8';
            ctx.fillRect(px + Math.round(pw / 2) - 7, dy + 13, 14, 3);
            ctx.fillStyle = '#18181B';
            ctx.fillRect(px + Math.round(pw / 2) - 5, dy + 15, 10, 1);
          }
        } else if (plat.type === 'pipe_duct') {
          // Pixel brushed-steel overhead ventilation duct with riveted seams
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#8A8A93';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#D4D4D8';
          ctx.fillRect(px + 2, py + 4, pw - 4, 3);
          ctx.fillStyle = '#52525B';
          ctx.fillRect(px + 2, py + ph - 4, pw - 4, 2);

          // Vertical steel flanges & bolts every 28px
          for (let sx = px + 24; sx < px + pw - 8; sx += 28) {
            ctx.fillStyle = '#18181B';
            ctx.fillRect(sx, py, 2, ph);
            ctx.fillStyle = '#D4D4D8';
            ctx.fillRect(sx - 2, py + 6, 2, 2);
            ctx.fillRect(sx + 2, py + 6, 2, 2);
          }
        } else if (plat.type === 'yago_desk') {
          // Executive dark graphite & walnut pixel desk with yellow nameplate
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#27272A';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#52525B';
          ctx.fillRect(px + 4, py + 6, pw - 8, 2);
          // Pixel nameplate + desk legs
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(px + Math.round(pw / 2) - 20, py + 8, 40, 5);
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px + Math.round(pw / 2) - 16, py + 10, 32, 1);
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px + 6, py + ph, 6, 12);
          ctx.fillRect(px + pw - 12, py + ph, 6, 12);
          ctx.fillStyle = '#52525B';
          ctx.fillRect(px + 8, py + ph, 2, 10);
          ctx.fillRect(px + pw - 10, py + ph, 2, 10);
        } else if (plat.type === 'dining_table') {
          // Clean crisp pixel office canteen table (#F2F2F2 / #D4D4D8 + steel apron)
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#D4D4D8';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(px + 2, py + 4, pw - 4, 4);
          ctx.fillStyle = '#8A8A93';
          ctx.fillRect(px + 2, py + ph - 5, pw - 4, 3);
          // Table steel legs
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px + 8, py + ph, 4, 10);
          ctx.fillRect(px + pw - 12, py + ph, 4, 10);
        } else if (plat.type === 'vending') {
          // Pixel vending counter top with lit snack window dots
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(px + 4, py + 7, pw - 8, 6);
          for (let vx = px + 10; vx < px + pw - 14; vx += 14) {
            ctx.fillStyle = '#F2F2F2';
            ctx.fillRect(vx, py + 8, 8, 4);
          }
        } else if (plat.type === 'shelf') {
          // Pixel steel office shelf with crisp pixel-art books sitting on top
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#52525B';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#8A8A93';
          ctx.fillRect(px + 4, py + 6, pw - 8, 2);

          // Small pixel brackets underneath
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px + 8, py + ph, 6, 8);
          ctx.fillRect(px + pw - 14, py + ph, 6, 8);

          // Decorative pixel book spines lined along back edge (non-solid visual flavor)
          const bookColors = ['#3F3F46', '#71717A', '#FFCC00', '#52525B', '#D4D4D8'];
          for (let bx = 10; bx < pw - 20; bx += 14) {
            const bh = 8 + ((bx * 3) % 5);
            ctx.fillStyle = '#18181B';
            ctx.fillRect(px + bx, py - bh, 10, bh);
            ctx.fillStyle = bookColors[(bx / 14) % bookColors.length];
            ctx.fillRect(px + bx + 2, py - bh + 2, 6, bh - 2);
          }
        } else if (plat.type === 'cabinet') {
          // Pixel server/storage cabinet platform with indicator lights
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#27272A';
          ctx.fillRect(px + 6, py + 7, pw - 12, ph - 10);
          // Blinking server pixel LEDs
          for (let lx = px + 10; lx < px + pw - 12; lx += 12) {
            const ledOn = ((s.frame >> 3) + lx) % 3 !== 0;
            ctx.fillStyle = ledOn ? '#FFCC00' : '#71717A';
            ctx.fillRect(lx, py + 9, 4, 2);
          }
        } else {
          // Standard pixel office desk / lobby platform
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
          ctx.fillStyle = '#71717A';
          ctx.fillRect(px + 4, py + 7, pw - 8, 2);
          // Desk legs
          ctx.fillStyle = '#18181B';
          ctx.fillRect(px + 6, py + ph, 4, 10);
          ctx.fillRect(px + pw - 10, py + ph, 4, 10);
        }

        // Universal 16-bit gameplay readability cue:
        // Crisp 2px #18181B outline + bright #FFCC00 walkable top edge + 1px off-white sheen
        if (plat.type !== 'bounce_chair') {
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(px + 2, py + 2, pw - 4, 3);
          ctx.fillStyle = '#FEF9C3';
          ctx.fillRect(px + 2, py + 2, pw - 4, 1);
          ctx.strokeStyle = '#18181B';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
        }
      }

      // ============================================
      // E. DRAW COLLECTIBLES: 100% BESPOKE 16-BIT PIXEL ART SPRITES
      // Zero OS font emojis on canvas — every item is hand-plotted on a 2px pixel grid!
      // ============================================
      const drawPixelCollectibleSprite = (idx: number, cx: number, cy: number) => {
        const ox = Math.round(cx);
        const oy = Math.round(cy);
        const P = 2; // 2px pixel unit
        const pxRect = (gx: number, gy: number, gw: number, gh: number, color: string) => {
          ctx.fillStyle = color;
          ctx.fillRect(ox + gx * P, oy + gy * P, gw * P, gh * P);
        };

        if (idx === 0) {
          // 0. Ana: Pixel iPhone (dark chassis, blue lit screen, yellow alert dot)
          pxRect(-5, -8, 10, 16, '#18181B');
          pxRect(-4, -7, 8, 14, '#3F3F46');
          pxRect(-3, -5, 6, 10, '#38BDF8');
          pxRect(-2, -4, 2, 3, '#E0F2FE'); // screen glare
          pxRect(1, -4, 2, 2, '#FFCC00'); // notification badge
          pxRect(-1, -6, 2, 1, '#18181B'); // earpiece
          pxRect(-2, 6, 4, 1, '#D4D4D8'); // home bar
        } else if (idx === 1) {
          // 1. Susana: Pixel Golden Square Glasses
          pxRect(-8, -4, 7, 7, '#18181B');
          pxRect(1, -4, 7, 7, '#18181B');
          pxRect(-1, -2, 2, 2, '#18181B'); // bridge outline
          pxRect(-7, -3, 5, 5, '#FFCC00');
          pxRect(2, -3, 5, 5, '#FFCC00');
          pxRect(-1, -2, 2, 1, '#FFCC00'); // gold bridge
          pxRect(-6, -2, 3, 3, '#BAE6FD'); // left lens
          pxRect(3, -2, 3, 3, '#BAE6FD'); // right lens
          pxRect(-6, -2, 1, 1, '#FFFFFF'); // glint
          pxRect(3, -2, 1, 1, '#FFFFFF'); // glint
        } else if (idx === 2) {
          // 2. Laura: Pixel DSLR Camera (crisp dark body, viewfinder prism, shutter button, stepped glass lens)
          // Top viewfinder hump + shutter button
          pxRect(-3, -7, 6, 3, '#18181B');
          pxRect(-2, -6, 4, 2, '#3F3F46');
          pxRect(4, -6, 2, 2, '#FFCC00'); // yellow shutter button
          // Main camera body
          pxRect(-8, -4, 16, 11, '#18181B');
          pxRect(-7, -3, 14, 9, '#27272A');
          pxRect(-7, -3, 14, 2, '#52525B'); // top metallic rim
          // Right ergonomic grip + flash glint
          pxRect(-6, -2, 2, 2, '#F2F2F2');
          pxRect(4, -1, 2, 6, '#3F3F46');
          // Stepped pixel camera lens barrel
          pxRect(-3, -2, 6, 7, '#18181B');
          pxRect(-4, -1, 8, 5, '#18181B');
          pxRect(-3, -1, 6, 5, '#52525B');
          pxRect(-2, 0, 4, 3, '#09090B');
          pxRect(-2, 0, 2, 2, '#38BDF8'); // blue optical glass reflection
          pxRect(-2, 0, 1, 1, '#FFFFFF'); // sharp lens specular
        } else if (idx === 3) {
          // 3. María: Pixel Hardcover Book with #FFCC00 Bookmark Ribbon!
          // Outer dark #18181B outline
          pxRect(-7, -8, 14, 15, '#18181B');
          // Spine (deep cobalt)
          pxRect(-6, -7, 3, 13, '#1E3A8A');
          pxRect(-6, -5, 3, 1, '#FFCC00'); // gold spine band
          pxRect(-6, 3, 3, 1, '#FFCC00'); // gold spine band
          // Front cover (rich royal blue)
          pxRect(-3, -7, 9, 11, '#2563EB');
          pxRect(-2, -6, 7, 1, '#60A5FA'); // top highlight
          // Cover emblem plate
          pxRect(-1, -4, 5, 4, '#FFCC00');
          pxRect(0, -3, 3, 2, '#1E3A8A');
          // Crisp off-white page block along bottom edge
          pxRect(-3, 4, 9, 2, '#F2F2F2');
          pxRect(-3, 5, 9, 1, '#D4D4D8');
          // Dangling yellow bookmark ribbon protruding below pages!
          pxRect(1, 5, 2, 4, '#FFCC00');
          pxRect(1, 9, 1, 1, '#CA8A04');
          pxRect(2, 9, 1, 1, '#18181B');
        } else if (idx === 4) {
          // 4. Belén: Pixel Studio Headphones
          pxRect(-6, -8, 12, 2, '#18181B');
          pxRect(-7, -6, 2, 5, '#18181B');
          pxRect(5, -6, 2, 5, '#18181B');
          pxRect(-5, -7, 10, 2, '#FFCC00'); // yellow studio headband
          pxRect(-6, -5, 2, 4, '#D4D4D8'); // sliders
          pxRect(4, -5, 2, 4, '#D4D4D8');
          // Left & right earcups
          pxRect(-8, -2, 4, 8, '#18181B');
          pxRect(4, -2, 4, 8, '#18181B');
          pxRect(-7, -1, 2, 6, '#3F3F46');
          pxRect(5, -1, 2, 6, '#3F3F46');
          pxRect(-7, 1, 1, 2, '#FFCC00');
          pxRect(6, 1, 1, 2, '#FFCC00');
        } else {
          // 5. Henry: Pixel Open Laptop
          // Screen lid
          pxRect(-7, -8, 14, 9, '#18181B');
          pxRect(-6, -7, 12, 7, '#3F3F46');
          pxRect(-5, -6, 10, 5, '#09090B');
          // Pixel code lines on screen
          pxRect(-4, -5, 4, 1, '#4ADE80');
          pxRect(-4, -3, 7, 1, '#FFCC00');
          pxRect(-4, -2, 5, 1, '#38BDF8');
          // Keyboard base
          pxRect(-9, 1, 18, 5, '#18181B');
          pxRect(-8, 2, 16, 3, '#8A8A93');
          pxRect(-6, 3, 12, 1, '#D4D4D8');
        }
      };

      const drawPixelCornerBrackets = (cx: number, cy: number, half: number, color: string) => {
        const x = Math.round(cx);
        const y = Math.round(cy);
        ctx.fillStyle = color;
        // Top-left
        ctx.fillRect(x - half, y - half, 6, 2);
        ctx.fillRect(x - half, y - half, 2, 6);
        // Top-right
        ctx.fillRect(x + half - 6, y - half, 6, 2);
        ctx.fillRect(x + half - 2, y - half, 2, 6);
        // Bottom-left
        ctx.fillRect(x - half, y + half - 2, 6, 2);
        ctx.fillRect(x - half, y + half - 6, 2, 6);
        // Bottom-right
        ctx.fillRect(x + half - 6, y + half - 2, 6, 2);
        ctx.fillRect(x + half - 2, y + half - 6, 2, 6);
      };

      for (const item of s.collectibles) {
        if (!item.collected) {
          const bob = Math.round(Math.sin(s.frame * 0.1 + item.id) * 4);
          const ix = Math.round(item.x);
          const iy = Math.round(item.y + bob);
          ctx.textAlign = 'center';

          if (item.type === 'team_object' && item.objectIdx !== undefined) {
            const objData = TEAM_OBJECTS[item.objectIdx];

            // Animated 16-bit pixel corner frame pulsing cleanly
            const bracketHalf = 18 + (Math.floor(s.frame / 10) % 2) * 2;
            drawPixelCornerBrackets(ix, iy - 6, bracketHalf, '#FFCC00');

            // Subtle dark pixel backing plate so item pops over every background
            ctx.fillStyle = 'rgba(24, 24, 27, 0.72)';
            ctx.fillRect(ix - 14, iy - 20, 28, 28);

            // Crisp custom 16-bit pixel-art team item
            drawPixelCollectibleSprite(item.objectIdx, ix, iy - 6);

            // Crisp rectangular pixel nametag (no roundRect!)
            ctx.fillStyle = '#18181B';
            ctx.fillRect(ix - 38, iy - 42, 76, 16);
            ctx.strokeStyle = '#FFCC00';
            ctx.lineWidth = 2;
            ctx.strokeRect(ix - 38, iy - 42, 76, 16);

            ctx.fillStyle = '#FFCC00';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(objData.owner.toUpperCase(), ix, iy - 30);
          } else if (item.type === 'coffee') {
            // Pixel emerald corner markers
            const healHalf = 14 + (Math.floor(s.frame / 12) % 2) * 2;
            drawPixelCornerBrackets(ix, iy - 6, healHalf, '#4ADE80');

            // Animated pixel coffee steam squares
            const steamShift = (Math.floor(s.frame / 8) % 3) * 2;
            ctx.fillStyle = '#F2F2F2';
            ctx.fillRect(ix - 4, iy - 18 - steamShift, 2, 4);
            ctx.fillRect(ix + 2, iy - 20 - ((steamShift + 2) % 6), 2, 4);

            // Pixel Ceramic Coffee Mug (2px grid)
            ctx.fillStyle = '#18181B';
            ctx.fillRect(ix - 8, iy - 12, 14, 14);
            ctx.fillRect(ix + 6, iy - 10, 4, 8); // handle outer
            ctx.fillStyle = '#F2F2F2';
            ctx.fillRect(ix - 6, iy - 10, 10, 10);
            ctx.fillStyle = '#D4D4D8';
            ctx.fillRect(ix + 2, iy - 10, 2, 10); // right shadow
            ctx.fillStyle = '#FFCC00';
            ctx.fillRect(ix - 6, iy - 6, 10, 3); // corporate yellow stripe
            ctx.fillStyle = '#78350F';
            ctx.fillRect(ix - 6, iy - 10, 10, 2); // hot coffee surface
            ctx.fillStyle = '#F2F2F2';
            ctx.fillRect(ix + 6, iy - 8, 2, 4); // handle hole highlight

            // Sharp pixel +35 VIDA badge
            ctx.fillStyle = '#052E16';
            ctx.fillRect(ix - 26, iy - 36, 52, 13);
            ctx.strokeStyle = '#4ADE80';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(ix - 26, iy - 36, 52, 13);
            ctx.fillStyle = '#4ADE80';
            ctx.font = 'bold 8px monospace';
            ctx.fillText('+35 VIDA', ix, iy - 26);
          } else {
            // Pixel Fnac Yellow Price Tag
            ctx.fillStyle = '#18181B';
            ctx.fillRect(ix - 14, iy - 14, 28, 18);
            ctx.fillStyle = '#FFCC00';
            ctx.fillRect(ix - 12, iy - 12, 24, 14);
            ctx.fillStyle = '#18181B';
            ctx.fillRect(ix - 10, iy - 10, 3, 3); // tag hole
            ctx.font = 'bold 8px monospace';
            ctx.fillText('fnac', ix + 2, iy - 2);

            // Sharp pixel +20 VIDA badge
            ctx.fillStyle = '#082F49';
            ctx.fillRect(ix - 26, iy - 32, 52, 13);
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(ix - 26, iy - 32, 52, 13);
            ctx.fillStyle = '#38BDF8';
            ctx.font = 'bold 8px monospace';
            ctx.fillText('+20 VIDA', ix, iy - 22);
          }
        }
      }

      // ============================================
      // F. DRAW HAZARDS (100% COHESIVE 16-BIT PIXEL ART — NO TEXT TITLES!)
      // Crisp dark #18181B outlines, red/yellow warning cues, zero blurry arcs/ellipses
      // ============================================
      for (const h of s.hazards) {
        ctx.save();
        const hx = Math.round(h.x);
        const hy = Math.round(h.y);
        const hw = Math.round(h.w);
        const hh = Math.round(h.h);

        if (h.type === 'teams') {
          const pulse = Math.round(Math.sin(s.frame * 0.18) * 3);
          const bx = hx - 3;
          const by = hy + pulse - 1;
          const bw = hw + 6;
          const bh = hh + 2;

          // Expanding stepped pixel warning brackets (replaces smooth arc ring)
          const step = Math.floor(s.frame / 6) % 4;
          const pad = 4 + step * 3;
          if (step < 3) {
            ctx.fillStyle = step === 0 ? '#EF4444' : '#F87171';
            // Top-left & bottom-right pixel wave brackets
            ctx.fillRect(bx - pad, by - pad, 8, 2);
            ctx.fillRect(bx - pad, by - pad, 2, 8);
            ctx.fillRect(bx + bw + pad - 8, by + bh + pad - 2, 8, 2);
            ctx.fillRect(bx + bw + pad - 2, by + bh + pad - 8, 2, 8);
          }

          // Stepped 16-bit Pixel Chat Bubble Body (clipped corners via pixel rectangles)
          const borderCol = s.frame % 14 < 7 ? '#EF4444' : '#18181B';
          ctx.fillStyle = borderCol;
          ctx.fillRect(bx + 2, by, bw - 4, bh);
          ctx.fillRect(bx, by + 2, bw, bh - 4);
          // Stepped pixel speech pointer tail on bottom-left
          ctx.fillRect(bx + 8, by + bh, 10, 4);
          ctx.fillRect(bx + 6, by + bh + 4, 6, 4);

          // Inner Teams Indigo pixel fill + top highlight
          ctx.fillStyle = '#4F46E5';
          ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
          ctx.fillStyle = '#6366F1';
          ctx.fillRect(bx + 4, by + 2, bw - 8, 3);
          ctx.fillStyle = '#3730A3';
          ctx.fillRect(bx + 2, by + bh - 6, bw - 4, 4);
          ctx.fillRect(bx + 8, by + bh - 2, 8, 4);
          ctx.fillRect(bx + 8, by + bh + 2, 4, 2);

          // Square pixel Teams "T" avatar badge on left
          ctx.fillStyle = '#18181B';
          ctx.fillRect(bx + 6, by + 6, 16, 16);
          ctx.fillStyle = '#312E81';
          ctx.fillRect(bx + 8, by + 8, 12, 12);
          // Pixel "T" letter
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bx + 10, by + 10, 8, 2);
          ctx.fillRect(bx + 13, by + 12, 2, 6);

          // Simulated chat message pixel bar + 3 animated pixel typing squares
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bx + 26, by + 8, bw - 36, 4);
          const dotStep = Math.floor(s.frame / 7) % 3;
          ctx.fillStyle = dotStep === 0 ? '#FFCC00' : '#C7D2FE';
          ctx.fillRect(bx + 26, by + 16, 4, 4);
          ctx.fillStyle = dotStep === 1 ? '#FFCC00' : '#C7D2FE';
          ctx.fillRect(bx + 34, by + 16, 4, 4);
          ctx.fillStyle = dotStep === 2 ? '#FFCC00' : '#C7D2FE';
          ctx.fillRect(bx + 42, by + 16, 4, 4);

          // Square pixel red alert "!" badge on top-right
          ctx.fillStyle = '#18181B';
          ctx.fillRect(bx + bw - 9, by - 5, 12, 12);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(bx + bw - 7, by - 3, 8, 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bx + bw - 4, by - 2, 2, 4);
          ctx.fillRect(bx + bw - 4, by + 3, 2, 1);
        } else if (h.type === 'falling_lamp') {
          if (h.fallState === 'idle' || h.fallState === 'shaking') {
            // Pixel chain links from ceiling girder (y = 44) down to lamp
            for (let cy = 44; cy < hy; cy += 6) {
              ctx.fillStyle = (cy / 6) % 2 === 0 ? '#71717A' : '#3F3F46';
              ctx.fillRect(hx + 8, cy, 2, 4);
              ctx.fillRect(hx + hw - 10, cy, 2, 4);
            }

            // Pixel fluorescent fixture housing
            ctx.fillStyle = h.fallState === 'shaking' ? '#EF4444' : '#18181B';
            ctx.fillRect(hx, hy, hw, hh);
            ctx.fillStyle = '#3F3F46';
            ctx.fillRect(hx + 2, hy + 2, hw - 4, hh - 4);

            // Pixel fluorescent tubes
            const flicker = h.fallState === 'shaking' && s.frame % 6 < 3;
            ctx.fillStyle = flicker ? '#71717A' : '#F2F2F2';
            ctx.fillRect(hx + 4, hy + 4, hw - 8, 3);
            ctx.fillRect(hx + 4, hy + 9, hw - 8, 3);

            // Snapping yellow pixel sparks & stepped red floor warning strip when shaking
            if (h.fallState === 'shaking') {
              ctx.fillStyle = '#FFCC00';
              ctx.fillRect(hx + hw - 10, hy - 4, 4, 2);
              ctx.fillRect(hx + hw - 6, hy - 8, 2, 4);
              ctx.fillRect(hx + hw - 14, hy - 10, 4, 2);
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(hx + hw - 8, hy - 6, 2, 2);

              // Stepped pixel danger marker on floor below
              ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
              ctx.fillRect(hx + 4, FLOOR_Y - 4, hw - 8, 4);
              ctx.fillStyle = '#EF4444';
              ctx.fillRect(hx + 10, FLOOR_Y - 6, hw - 20, 2);
            }
          } else if (h.fallState === 'falling') {
            // Pixel speed-line vertical streaks
            ctx.fillStyle = 'rgba(242, 242, 242, 0.4)';
            ctx.fillRect(hx + 4, hy - 16, 4, 14);
            ctx.fillRect(hx + hw - 8, hy - 16, 4, 14);
            ctx.fillRect(hx + Math.round(hw / 2) - 2, hy - 22, 4, 20);

            // Falling pixel lamp
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(hx, hy, hw, hh);
            ctx.fillStyle = '#3F3F46';
            ctx.fillRect(hx + 2, hy + 2, hw - 4, hh - 4);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(hx + 4, hy + 4, hw - 8, hh - 8);

            // Growing stepped pixel floor danger marker
            const progress = Math.min(1, (hy - 44) / (FLOOR_Y - 44));
            const markW = Math.round(hw * (0.5 + progress * 0.5));
            const markX = hx + Math.round((hw - markW) / 2);
            ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
            ctx.fillRect(markX, FLOOR_Y - 5, markW, 5);
          } else if (h.fallState === 'broken') {
            // Shattered pixel metal casing & crisp glass pixel cubes
            ctx.fillStyle = '#18181B';
            ctx.fillRect(hx + 4, FLOOR_Y - 8, hw - 8, 8);
            ctx.fillStyle = '#52525B';
            ctx.fillRect(hx + 6, FLOOR_Y - 6, hw - 12, 4);
            ctx.fillStyle = '#F2F2F2';
            ctx.fillRect(hx, FLOOR_Y - 4, 4, 4);
            ctx.fillRect(hx + 12, FLOOR_Y - 6, 4, 4);
            ctx.fillRect(hx + 24, FLOOR_Y - 4, 6, 2);
            ctx.fillRect(hx + 38, FLOOR_Y - 6, 4, 4);
            ctx.fillRect(hx + 48, FLOOR_Y - 4, 4, 4);
          }
        } else if (h.type === 'printer_station') {
          // Crisp 16-bit Pixel Art Rogue Office Printer
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx, hy + 2, hw, hh - 2);
          // Lower body
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(hx + 2, hy + 14, hw - 4, hh - 16);
          ctx.fillStyle = '#52525B';
          ctx.fillRect(hx + 4, hy + 16, hw - 8, 4);
          // Upper light-gray scanner deck
          ctx.fillStyle = '#D4D4D8';
          ctx.fillRect(hx + 2, hy + 4, hw - 4, 10);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(hx + 4, hy + 4, hw - 8, 3);

          // Paper stack sticking out of top rear tray
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx + 12, hy - 4, 18, 8);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(hx + 14, hy - 2, 14, 6);

          // Output chute on left with #FFCC00 / #18181B caution pixels
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx - 4, hy + 12, 8, 8);
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(hx - 2, hy + 14, 4, 2);

          // Flashing square red pixel LED
          const beaconOn = s.frame % 12 < 6;
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx + hw - 12, hy + 6, 8, 8);
          ctx.fillStyle = beaconOn ? '#EF4444' : '#7F1D1D';
          ctx.fillRect(hx + hw - 10, hy + 8, 4, 4);

          // Subtle pixel red warning corners
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(hx - 2, hy, 6, 2);
          ctx.fillRect(hx - 2, hy, 2, 6);
          ctx.fillRect(hx + hw - 4, hy, 6, 2);
          ctx.fillRect(hx + hw, hy, 2, 6);
        } else if (h.type === 'paper_projectile') {
          // Crisp Pixel Flying A4 Sheet (no blurred rotation anti-aliasing)
          const py = hy + Math.round(Math.sin(s.frame * 0.35 + h.id) * 2);
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx, py, hw, hh);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(hx + 2, py + 2, hw - 4, hh - 4);
          // Folded dog-ear corner
          ctx.fillStyle = '#D4D4D8';
          ctx.fillRect(hx + hw - 6, py + 2, 4, 4);
          // Printed pixel text bars
          ctx.fillStyle = '#3F3F46';
          ctx.fillRect(hx + 4, py + 4, hw - 10, 2);
          ctx.fillRect(hx + 4, py + 8, hw - 8, 2);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(hx + 4, py + 12, 6, 2);

          // Stepped red pixel speed trail behind flying sheet
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(hx + hw + 2, py + 4, 6, 2);
          ctx.fillRect(hx + hw + 4, py + 10, 10, 2);
          ctx.fillStyle = '#FFCC00';
          ctx.fillRect(hx + hw + 10, py + 4, 4, 2);
        } else if (h.type === 'water_puddle' || h.type === 'coffee_spill' || h.type === 'soup_spill') {
          // Stepped 16-bit Pixel Liquid Puddle (zero ctx.ellipse!)
          const baseCol =
            h.type === 'water_puddle'
              ? '#0284C7'
              : h.type === 'soup_spill'
              ? '#B45309'
              : '#451A03';
          const midCol =
            h.type === 'water_puddle'
              ? '#38BDF8'
              : h.type === 'soup_spill'
              ? '#D97706'
              : '#78350F';
          const glintCol = h.type === 'water_puddle' ? '#E0F2FE' : '#FDE68A';

          const py = hy + hh;
          // Dark outline bottom layer
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx - 2, py - 6, hw + 4, 6);
          ctx.fillRect(hx + 4, py - 8, hw - 8, 2);
          // Main pixel liquid fill
          ctx.fillStyle = baseCol;
          ctx.fillRect(hx, py - 5, hw, 4);
          ctx.fillStyle = midCol;
          ctx.fillRect(hx + 4, py - 7, hw - 8, 4);
          ctx.fillRect(hx + 10, py - 9, hw - 20, 2);

          // Animated pixel specular shimmer
          const shimmerOffset = (Math.floor(s.frame / 10) % 2) * 4;
          ctx.fillStyle = glintCol;
          ctx.fillRect(hx + 10 + shimmerOffset, py - 7, 8, 2);
          ctx.fillRect(hx + hw - 22 - shimmerOffset, py - 5, 6, 2);

          // Compact pixel-art caution cone standing beside puddle
          drawPixelCone(hx + 8, py, true);
        } else if (h.type === 'urgent_briefs') {
          // Crisp 16-bit Pixel Stack of Urgent Red Folders
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx, hy + 2, hw, hh - 2);
          // Bottom & top folder layers
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(hx + 2, hy + 14, hw - 4, hh - 16);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(hx + 4, hy + 4, hw - 8, 12);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(hx + 4, hy + 4, hw - 8, 3);

          // Crisp off-white pixel pages popping out the top
          ctx.fillStyle = '#18181B';
          ctx.fillRect(hx + 6, hy - 4, hw - 12, 8);
          ctx.fillStyle = '#F2F2F2';
          ctx.fillRect(hx + 8, hy - 2, hw - 16, 6);
          ctx.fillStyle = '#D4D4D8';
          ctx.fillRect(hx + 8, hy + 1, hw - 16, 2);

          // Crisp #FFCC00 & #18181B pixel hazard tape across front
          for (let bx = hx + 2; bx < hx + hw - 2; bx += 6) {
            ctx.fillStyle = Math.floor((bx - hx) / 6) % 2 === 0 ? '#FFCC00' : '#18181B';
            ctx.fillRect(bx, hy + 18, 6, 6);
          }

          // Pixel red warning corner brackets
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(hx - 2, hy, 6, 2);
          ctx.fillRect(hx - 2, hy, 2, 6);
          ctx.fillRect(hx + hw - 4, hy, 6, 2);
          ctx.fillRect(hx + hw, hy, 2, 6);
        }

        ctx.restore();
      }

      // ============================================
      // G. DRAW GSAP ARCADE PIXEL DUST PUFFS, PARTICLES & POPUPS
      // ============================================
      // 1. Arcade Dust Landing Clouds (Stepped pixel-art puff clusters animated via GSAP)
      for (const d of s.arcadeDust) {
        if (d.alpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, d.alpha));

        const curR = Math.max(2, Math.round(d.r * d.scale));
        const dx = Math.round(d.x);
        const dy = Math.round(d.y);

        // Stepped pixel cross-cluster outline
        ctx.fillStyle = d.outlineColor;
        ctx.fillRect(dx - curR, dy - curR + 2, curR * 2, Math.max(2, curR * 2 - 4));
        ctx.fillRect(dx - curR + 2, dy - curR, Math.max(2, curR * 2 - 4), curR * 2);

        // Inner pixel puff fill
        ctx.fillStyle = d.color;
        ctx.fillRect(dx - curR + 2, dy - curR + 2, Math.max(2, curR * 2 - 4), Math.max(2, curR * 2 - 4));

        // Crisp 2x2 white pixel highlight
        if (curR >= 4) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(dx - curR + 3, dy - curR + 3, 2, 2);
        }

        ctx.restore();
      }

      // 2. Crisp Pixel Debris Squares
      for (const p of s.particles) {
        const size = Math.max(2, Math.round(p.r * 2));
        ctx.fillStyle = p.color || `rgba(168, 162, 158, ${p.alpha})`;
        ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
      }

      for (const pop of s.popups) {
        ctx.fillStyle = '#18181B';
        ctx.globalAlpha = Math.max(0, pop.alpha);
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
        ctx.globalAlpha = 1;
      }

      // ============================================
      // H. DRAW ESTEBAN SPRITE
      // ============================================
      ctx.save();
      ctx.translate(Math.round(s.playerX), Math.round(s.playerY));

      let spriteKey = 'walkEast';

      if (s.isVictory) {
        spriteKey = 'jumpSouth';
      } else if (s.isDucking) {
        spriteKey = s.facing === 'left' ? 'duckWest' : 'duckEast';
      } else if (!s.isGrounded) {
        if (s.facing === 'left') {
          spriteKey = s.vy < 0 ? 'jumpWest' : 'jumpDescWest';
        } else {
          spriteKey = s.vy < 0 ? 'jumpEast' : 'jumpDescEast';
        }
      } else {
        spriteKey = s.facing === 'left' ? 'walkWest' : 'walkEast';
      }

      const spriteImg = imagesRef.current[spriteKey];
      const spriteLoaded = spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0;

      // Stepped pixel ground shadow
      const shadowY = s.isDucking ? 25 : 42;
      ctx.fillStyle = 'rgba(24, 24, 27, 0.35)';
      ctx.fillRect(6, shadowY, 22, 4);
      ctx.fillRect(10, shadowY - 1, 14, 6);

      // Blinking invulnerability effect when recovering from damage
      if (s.invulnerableTimer > 0 && Math.floor(s.frame / 4) % 2 === 0) {
        ctx.globalAlpha = 0.35;
      }

      if (spriteLoaded) {
        ctx.imageSmoothingEnabled = false;

        const isWalking = s.isGrounded && !s.isDucking && Math.abs(s.vx) > 0.1;
        const bob = isWalking ? Math.sin(s.frame * 0.45) * 2 : 0;

        if (s.isDucking) {
          ctx.drawImage(spriteImg, 0, -DUCK_DIFF, 44, 44);
        } else {
          ctx.drawImage(spriteImg, 0, bob, 44, 44);
        }
      } else {
        ctx.fillStyle = '#ffd500';
        ctx.fillRect(4, 4, 26, s.isDucking ? 24 : 40);
      }

      ctx.globalAlpha = 1;

      // Overhead Mini Arcade Life Bar (real-time feedback when damaged or sipping coffee)
      if (s.isPlaying && !s.isVictory && !s.isGameOver) {
        const barW = 36;
        const barH = 5;
        const barX = 17 - barW / 2;
        const barY = s.isDucking ? -10 : -15;

        // Container
        ctx.fillStyle = 'rgba(10, 10, 10, 0.85)';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
        ctx.strokeStyle = '#262626';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX - 1, barY - 1, barW + 2, barH + 2);

        // Life Fill
        const fillW = Math.max(0, (s.health / 100) * barW);
        ctx.fillStyle = s.health > 50 ? '#22c55e' : s.health > 25 ? '#eab308' : '#ef4444';
        ctx.fillRect(barX, barY, fillW, barH);
      }

      ctx.restore();
      ctx.restore(); // End camera transform

      // Damage screen flash overlay
      if (s.damageFlashTimer > 0) {
        s.damageFlashTimer--;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isTropicalMode, buildLevel]);

  return (
    <div className="w-full select-none border border-[#111111] bg-[#111111]">
      {/* Game Top HUD */}
      <div
        ref={headerBarRef}
        className="w-full bg-[#111111] text-[#FFFFFF] px-4 py-3.5 sm:px-6 border-b border-[#2A2A2A] flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <img
            src={SPRITES.walkEast}
            alt="Esteban pixel art"
            className="w-10 h-10 object-contain pixelated bg-[#1F1F1F] p-1 border border-[#2A2A2A]"
          />
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#FFFFFF] leading-tight">
              La Gran Escapada: Hora 16:45
            </h3>
            <p className="text-xs text-[#A3A3A3] mt-0.5">
              Zona actual:{' '}
              <strong ref={zoneBadgeRef} className="text-[#FFFFFF] font-semibold">
                {currentZoneName}
              </strong>
            </p>
          </div>
        </div>

        {/* HUD Metrics */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          {/* Clock */}
          <div
            ref={timeBadgeRef}
            className="px-3 py-1.5 bg-[#1C1C1C] border border-[#2A2A2A] font-mono-tabular text-xs text-[#FFCC00] font-semibold"
          >
            {currentTimeFormatted}
          </div>

          {/* Health Bar */}
          <div
            ref={healthBarRef}
            className="px-3 py-1.5 bg-[#1C1C1C] border border-[#2A2A2A] flex items-center gap-2.5"
            title={`Vida: ${health}%`}
          >
            <span className="font-mono-tabular text-[11px] font-semibold text-[#D4D4D4] uppercase">
              Vida
            </span>
            <div className="w-24 sm:w-32 h-3 bg-[#0A0A0A] border border-[#333333] overflow-hidden relative">
              <div
                className={`h-full transition-all duration-200 ${
                  health > 50 ? 'bg-[#22C55E]' : health > 25 ? 'bg-[#FFCC00]' : 'bg-[#EF4444]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, health))}%` }}
              />
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#FFFFFF] min-w-[34px] text-right">
              {health}%
            </span>
          </div>

          {/* Objects Counter */}
          <div
            ref={objectsBadgeRef}
            className="px-3 py-1.5 bg-[#FFCC00] text-[#111111] font-mono-tabular font-semibold text-xs whitespace-nowrap shrink-0"
          >
            {objectsCollected.length} / 6 objetos
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 text-sm font-semibold text-[#D4D4D4] hover:text-[#FFFFFF] border border-[#2A2A2A] cursor-pointer"
              title="Cerrar juego"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>

      {/* Game Canvas Viewport */}
      <div className="relative w-full bg-[#1e293b] overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full h-[420px] sm:h-[460px] md:h-[500px] block cursor-pointer pixelated"
          onClick={doJump}
        />

        {/* Start Overlay */}
        {!isPlaying && !isVictory && !isGameOver && (
          <div
            ref={startModalRef}
            onClick={startGame}
            className="absolute inset-0 bg-[#111111]/88 flex flex-col items-center justify-center p-6 text-center cursor-pointer"
          >
            <img
              src={SPRITES.jumpEast}
              alt="Esteban saltando"
              className="w-16 h-16 object-contain pixelated mb-4"
            />

            <h3 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FFFFFF] tracking-tight mb-3">
              La Gran Escapada: Hora 16:45
            </h3>

            <p className="text-[#E5E5E5] text-sm sm:text-base max-w-xl leading-relaxed mb-6">
              Cruza la oficina desde las 07:45 hasta la puerta de salida de las 16:45. Esquiva charcos y avisos de Teams, recarga tu barra de vida tomando café y reúne los seis objetos del equipo por el camino.
            </p>

            <button
              ref={startBtnRef}
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 bg-[#FFCC00] hover:bg-[#FFFFFF] text-[#111111] font-display text-lg font-extrabold tracking-tight transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Empezar partida
            </button>

            <p className="text-[#A3A3A3] text-xs font-mono-tabular mt-4">
              Flechas o WASD para correr / Espacio para saltar / Abajo o S para agacharse
            </p>
          </div>
        )}

        {/* Victory Screen */}
        {isVictory && (
          <div
            ref={victoryModalRef}
            className="absolute inset-0 bg-[#111111]/94 flex flex-col items-center justify-center p-6 text-center text-[#FFFFFF]"
          >
            <h3 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FFCC00] tracking-tight mb-3">
              Objetivo cumplido: 16:45 en punto
            </h3>

            <p className="text-sm sm:text-base text-[#E5E5E5] max-w-lg mb-6 leading-relaxed">
              Has cruzado la puerta de salida tras atravesar todos los despachos, el comedor y el centro de datos con la jornada completada.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-6 text-sm font-mono-tabular max-w-md w-full">
              <div className="bg-[#1C1C1C] px-4 py-3 border border-[#2A2A2A]">
                <span className="text-[#A3A3A3] text-xs block">Objetos</span>
                <span className="text-xl font-bold text-[#FFCC00]">{objectsCollected.length} / 6</span>
              </div>
              <div className="bg-[#1C1C1C] px-4 py-3 border border-[#2A2A2A]">
                <span className="text-[#A3A3A3] text-xs block">Vida final</span>
                <span className="text-xl font-bold text-[#FFFFFF]">{health}%</span>
              </div>
              <div className="bg-[#1C1C1C] px-4 py-3 border border-[#2A2A2A]">
                <span className="text-[#A3A3A3] text-xs block">Puntos</span>
                <span className="text-xl font-bold text-[#FFFFFF]">{score}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 bg-[#FFCC00] hover:bg-[#FFFFFF] text-[#111111] font-display text-lg font-extrabold tracking-tight transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Jugar de nuevo
            </button>
          </div>
        )}

        {/* Game Over Screen */}
        {isGameOver && (
          <div
            ref={gameOverModalRef}
            className="absolute inset-0 bg-[#111111]/92 flex flex-col items-center justify-center p-6 text-center text-[#FFFFFF]"
          >
            <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFCC00] tracking-tight mb-3">
              Te atraparon antes de las 16:45
            </h3>

            {crashQuote && (
              <p className="text-sm text-[#E5E5E5] max-w-md bg-[#1C1C1C] border border-[#2A2A2A] p-3.5 mb-4">
                {crashQuote}
              </p>
            )}

            <p className="text-xs text-[#A3A3A3] max-w-sm mb-6">
              Recuerda recoger cafés y objetos del equipo por el camino para recargar tu barra de vida.
            </p>

            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 bg-[#FFCC00] hover:bg-[#FFFFFF] text-[#111111] font-display text-lg font-extrabold tracking-tight transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Reintentar desde las 07:45
            </button>
          </div>
        )}
      </div>

      {/* Bottom Inventory & Touch Controls */}
      <div className="w-full bg-[#111111] text-[#FFFFFF] px-4 py-3.5 sm:px-6 border-t border-[#2A2A2A] flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[#A3A3A3] font-mono-tabular text-[11px] uppercase mr-1">
            Objetos:
          </span>
          {TEAM_OBJECTS.map((obj, idx) => {
            const collected = objectsCollected.includes(idx);
            return (
              <div
                key={obj.id}
                title={`${obj.name}: ${obj.desc}`}
                className={`px-2.5 py-1.5 flex items-center gap-1.5 border transition-colors ${
                  collected
                    ? 'bg-[#FFCC00] border-[#FFCC00] text-[#111111] font-semibold'
                    : 'bg-[#1C1C1C] border-[#2A2A2A] text-[#737373]'
                }`}
              >
                <span className="text-sm">{obj.icon}</span>
                <span className="text-[11px] hidden sm:inline">{obj.owner}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            className="px-3.5 h-11 bg-[#1C1C1C] hover:bg-[#2A2A2A] active:bg-[#FFCC00] active:text-[#111111] text-[#FFFFFF] font-semibold text-xs border border-[#333333] cursor-pointer"
            aria-label="Correr a la izquierda"
          >
            Izq
          </button>

          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            className="px-3.5 h-11 bg-[#1C1C1C] hover:bg-[#2A2A2A] active:bg-[#FFCC00] active:text-[#111111] text-[#FFFFFF] font-semibold text-xs border border-[#333333] cursor-pointer"
            aria-label="Correr a la derecha"
          >
            Der
          </button>

          <button
            type="button"
            onPointerDown={startDuck}
            onPointerUp={stopDuck}
            onPointerLeave={stopDuck}
            className={`px-3.5 h-11 font-semibold text-xs border cursor-pointer transition-colors ${
              isDucking
                ? 'bg-[#FFCC00] border-[#FFCC00] text-[#111111]'
                : 'bg-[#1C1C1C] border-[#333333] text-[#FFFFFF] hover:bg-[#2A2A2A]'
            }`}
          >
            Agacharse
          </button>

          <button
            type="button"
            onPointerDown={doJump}
            className="px-5 h-11 bg-[#FFCC00] hover:bg-[#FFFFFF] text-[#111111] font-bold text-xs cursor-pointer transition-colors"
          >
            Saltar
          </button>
        </div>
      </div>
    </div>
  );
};
