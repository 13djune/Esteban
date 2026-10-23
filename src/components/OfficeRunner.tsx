import React, { useRef, useEffect, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  playJumpSound,
  playScoreMilestoneSound,
  playCrashSound,
  playVictorySound,
  playItemCollectSound,
} from '../utils/audio';

interface OfficeRunnerProps {
  isTropicalMode: boolean;
  onClose?: () => void;
}

// User-provided pixel-art character sprites
const SPRITES = {
  // Walking / Ground
  walkEast: '/public/assets/aistudio/east_86a25e47.png',
  walkWest: '/public/assets/aistudio/west_3a338e1b.png',
  standSouth: '/public/assets/aistudio/south_93c77ec9.png',

  // Jumping Sprites (Uploaded in this turn)
  jumpEast: '/public/assets/aistudio/east_29d610a8.png',
  jumpWest: '/public/assets/aistudio/west_36883cf7.png',
  jumpSouth: '/public/assets/aistudio/south_d9b31399.png',
  jumpDescEast: '/public/assets/aistudio/south-east_4d1bc270.png',
  jumpDescWest: '/public/assets/aistudio/south-west_d9710c1f.png',
};

// 5 Iconic Farewell Memories (One for each of the 5 team members)
const MEMORIES = [
  { id: 1, name: 'Café de Álex', icon: '☕', desc: 'Resuelve marrones en tiempo récord' },
  { id: 2, name: 'Brief de Marta', icon: '📄', desc: 'La reina de las urgencias para ayer' },
  { id: 3, name: 'Sonrisa de Lucía', icon: '🌻', desc: 'Top ventas en buen rollo y energía' },
  { id: 4, name: 'Batería de Diego', icon: '🔋', desc: 'Autonomía infinita en reuniones' },
  { id: 5, name: 'Código de Pablo', icon: '💻', desc: 'El solucionador universal de la web' },
];

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'desk' | 'cabinet' | 'shelf' | 'pier' | 'stairs' | 'elevator';
  label?: string;
}

interface Collectible {
  id: number;
  x: number;
  y: number;
  type: 'memory' | 'coffee' | 'tag';
  memoryIdx?: number;
  collected: boolean;
  label: string;
}

interface TeamsHazard {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  minX: number;
  maxX: number;
  vx: number;
  label: string;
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
  const [memoriesCollected, setMemoriesCollected] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [currentTimeFormatted, setCurrentTimeFormatted] = useState('09:00 AM');
  const [checkpointName, setCheckpointName] = useState('Mesa de Merchandising');
  const [crashQuote, setCrashQuote] = useState('');
  const [lives, setLives] = useState(3);

  // Cached Image elements
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    Object.entries(SPRITES).forEach(([k, src]) => {
      const img = new Image();
      img.src = src;
      imagesRef.current[k] = img;
    });
  }, []);

  // Level Definition (2500px wide platformer world)
  const LEVEL_WIDTH = 2600;
  const VIEW_WIDTH = 800;
  const VIEW_HEIGHT = 280;
  const FLOOR_Y = 225;

  // Key tracking state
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
    facing: 'right' as 'left' | 'right',
    cameraX: 0,
    lastCheckpointX: 60,
    lastCheckpointY: FLOOR_Y - 44,
    checkpointLabel: 'Mesa de Merchandising',
    collectedMemories: [] as number[],
    score: 0,
    lives: 3,
    frame: 0,
    isPlaying: false,
    isVictory: false,
    isGameOver: false,
    particles: [] as { x: number; y: number; r: number; alpha: number; vx: number; vy: number; color?: string }[],
    popups: [] as { x: number; y: number; text: string; color: string; alpha: number }[],
    platforms: [] as Platform[],
    collectibles: [] as Collectible[],
    hazards: [] as TeamsHazard[],
  });

  // Initialize level geometry
  const buildLevel = useCallback(() => {
    const plats: Platform[] = [
      // Ground sectors with small breaks
      { x: 0, y: FLOOR_Y, w: 680, h: 55, type: isTropicalMode ? 'pier' : 'desk', label: 'Zona 1: Mesa y Oficinas' },
      { x: 740, y: FLOOR_Y, w: 720, h: 55, type: isTropicalMode ? 'pier' : 'desk', label: 'Zona 2: Pasillo de Archivos' },
      { x: 1520, y: FLOOR_Y, w: 600, h: 55, type: isTropicalMode ? 'pier' : 'desk', label: 'Zona 3: Sala de Servidores' },
      { x: 2180, y: FLOOR_Y, w: 420, h: 55, type: isTropicalMode ? 'pier' : 'desk', label: 'Zona 4: Salida 17:00' },

      // --- ZONA 1: DESKS & OFFICES (x: 100 - 680) ---
      { x: 160, y: FLOOR_Y - 48, w: 140, h: 14, type: 'desk', label: 'Mesa de Campañas' },
      { x: 340, y: FLOOR_Y - 78, w: 130, h: 14, type: 'shelf', label: 'Estantería de LEGO y Libros' },
      { x: 500, y: FLOOR_Y - 52, w: 150, h: 14, type: 'desk', label: 'Mesa de Marta' },

      // --- ZONA 2: ARCHIVES & CABINETS (x: 740 - 1460) ---
      { x: 780, y: FLOOR_Y - 48, w: 120, h: 14, type: 'cabinet', label: 'Archivador 2022' },
      { x: 940, y: FLOOR_Y - 92, w: 140, h: 14, type: 'shelf', label: 'Carpeta de Banners' },
      { x: 1120, y: FLOOR_Y - 50, w: 130, h: 14, type: 'desk', label: 'Mesa de Lucía' },
      { x: 1280, y: FLOOR_Y - 98, w: 160, h: 14, type: 'shelf', label: 'Estantería de Trofeos' },

      // --- ZONA 3: SERVERS & TECH (x: 1520 - 2120) ---
      { x: 1560, y: FLOOR_Y - 55, w: 130, h: 14, type: 'cabinet', label: 'Servidor Fnac.es' },
      { x: 1730, y: FLOOR_Y - 100, w: 140, h: 14, type: 'shelf', label: 'Repisa de Diego' },
      { x: 1910, y: FLOOR_Y - 60, w: 150, h: 14, type: 'desk', label: 'Mesa de Pablo' },

      // --- ZONA 4: FINAL ASCENT TO 17:00 EXIT (x: 2180 - 2600) ---
      { x: 2240, y: FLOOR_Y - 48, w: 110, h: 14, type: 'stairs', label: 'Escalón de Fichar' },
      { x: 2380, y: FLOOR_Y - 85, w: 160, h: 16, type: 'elevator', label: 'Plataforma de Salida 17:00' },
    ];

    // Collectibles: The 5 Memories + Coffee & Tags
    const items: Collectible[] = [
      { id: 1, x: 220, y: FLOOR_Y - 76, type: 'memory', memoryIdx: 0, collected: false, label: 'Café de Álex' },
      { id: 2, x: 400, y: FLOOR_Y - 106, type: 'coffee', collected: false, label: 'Café Espresso' },
      { id: 3, x: 570, y: FLOOR_Y - 80, type: 'memory', memoryIdx: 1, collected: false, label: 'Brief de Marta' },
      { id: 4, x: 840, y: FLOOR_Y - 76, type: 'tag', collected: false, label: 'Etiqueta Fnac' },
      { id: 5, x: 1010, y: FLOOR_Y - 120, type: 'memory', memoryIdx: 2, collected: false, label: 'Sonrisa de Lucía' },
      { id: 6, x: 1350, y: FLOOR_Y - 126, type: 'memory', memoryIdx: 3, collected: false, label: 'Batería de Diego' },
      { id: 7, x: 1620, y: FLOOR_Y - 83, type: 'coffee', collected: false, label: 'Café de Matagalpa' },
      { id: 8, x: 1980, y: FLOOR_Y - 88, type: 'memory', memoryIdx: 4, collected: false, label: 'Código de Pablo' },
      { id: 9, x: 2290, y: FLOOR_Y - 76, type: 'tag', collected: false, label: 'Etiqueta Dorada 17:00' },
    ];

    // Microsoft Teams Hazards (Moving horizontally)
    const hazards: TeamsHazard[] = [
      {
        id: 1,
        x: 440,
        y: FLOOR_Y - 32,
        w: 38,
        h: 24,
        minX: 420,
        maxX: 520,
        vx: 1.2,
        label: 'Teams: ¿Tienes 2 min?',
      },
      {
        id: 2,
        x: 1190,
        y: FLOOR_Y - 32,
        w: 42,
        h: 24,
        minX: 1160,
        maxX: 1260,
        vx: 1.5,
        label: 'Llamada de Teams urgente',
      },
      {
        id: 3,
        x: 1790,
        y: FLOOR_Y - 32,
        w: 42,
        h: 24,
        minX: 1760,
        maxX: 1880,
        vx: 1.8,
        label: 'Reunión de última hora',
      },
    ];

    return { plats, items, hazards };
  }, [isTropicalMode]);

  // Jump Action
  const doJump = useCallback(() => {
    const s = gameStateRef.current;
    if (!s.isPlaying) {
      startGame();
      return;
    }
    if (s.isVictory || s.isGameOver) {
      startGame();
      return;
    }

    if (s.isGrounded) {
      s.vy = -12.2;
      s.isGrounded = false;
      playJumpSound();

      // Takeoff particles
      for (let i = 0; i < 5; i++) {
        s.particles.push({
          x: s.playerX + 18,
          y: s.playerY + 40,
          r: 2 + Math.random() * 2.5,
          alpha: 0.8,
          vx: (Math.random() - 0.5) * 2,
          vy: -Math.random() * 1.5,
        });
      }
    }
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        keysRef.current.left = true;
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        keysRef.current.right = true;
      } else if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        e.preventDefault();
        keysRef.current.jump = true;
        doJump();
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        keysRef.current.down = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        keysRef.current.left = false;
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        keysRef.current.right = false;
      } else if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        keysRef.current.jump = false;
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        keysRef.current.down = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [doJump]);

  const startGame = () => {
    const { plats, items, hazards } = buildLevel();
    const s = gameStateRef.current;
    s.playerX = 60;
    s.playerY = FLOOR_Y - 44;
    s.vx = 0;
    s.vy = 0;
    s.isGrounded = true;
    s.facing = 'right';
    s.cameraX = 0;
    s.lastCheckpointX = 60;
    s.lastCheckpointY = FLOOR_Y - 44;
    s.checkpointLabel = 'Mesa de Merchandising (09:00 AM)';
    s.collectedMemories = [];
    s.score = 0;
    s.lives = 3;
    s.frame = 0;
    s.isPlaying = true;
    s.isVictory = false;
    s.isGameOver = false;
    s.particles = [];
    s.popups = [];
    s.platforms = plats;
    s.collectibles = items;
    s.hazards = hazards;

    setIsPlaying(true);
    setIsVictory(false);
    setIsGameOver(false);
    setMemoriesCollected([]);
    setScore(0);
    setLives(3);
    setCheckpointName('Mesa de Merchandising');
    setCrashQuote('');
    setCurrentTimeFormatted('09:00 AM');
  };

  // Respawn at last checkpoint
  const respawnAtCheckpoint = (quote: string) => {
    const s = gameStateRef.current;
    s.lives--;
    setLives(s.lives);
    playCrashSound();

    if (s.lives <= 0) {
      s.isGameOver = true;
      setIsGameOver(true);
      setCrashQuote(quote || 'Te atraparon los marrones acumulados. ¡Reinténtalo!');
    } else {
      s.playerX = s.lastCheckpointX;
      s.playerY = s.lastCheckpointY;
      s.vx = 0;
      s.vy = 0;
      s.popups.push({
        x: s.playerX + 20,
        y: s.playerY - 15,
        text: '¡Checkpoint!',
        color: '#ffd500',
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

        // Horizontal Acceleration & Friction
        const ACCEL = 0.85;
        const MAX_SPEED = 5.2;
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

        // Apply Horizontal Movement
        s.playerX += s.vx;
        s.playerX = Math.max(10, Math.min(LEVEL_WIDTH - 50, s.playerX));

        // Gravity & Vertical Movement
        const GRAVITY = 0.68;
        s.vy += GRAVITY;
        s.playerY += s.vy;

        // Platform Collision Detection
        const pW = 34;
        const pH = 44;
        const pLeft = s.playerX + 6;
        const pRight = s.playerX + pW - 6;
        const pFeet = s.playerY + pH;
        const prevFeet = pFeet - s.vy;

        let grounded = false;

        for (const plat of s.platforms) {
          const overlapsX = pRight > plat.x && pLeft < plat.x + plat.w;
          if (overlapsX) {
            // Landing on top surface of platform
            if (prevFeet <= plat.y + 6 && pFeet >= plat.y && s.vy >= 0) {
              s.playerY = plat.y - pH;
              s.vy = 0;
              grounded = true;

              // Checkpoint update
              if (plat.label && plat.x > s.lastCheckpointX + 250) {
                s.lastCheckpointX = plat.x + 30;
                s.lastCheckpointY = plat.y - pH;
                s.checkpointLabel = plat.label;
                setCheckpointName(plat.label);
              }
              break;
            }
          }
        }

        s.isGrounded = grounded;

        // Fall into gap below floor
        if (s.playerY > VIEW_HEIGHT + 40) {
          respawnAtCheckpoint('¡Te caíste del pasillo entre reuniones!');
        }

        // Move Hazards (Microsoft Teams)
        for (const h of s.hazards) {
          h.x += h.vx;
          if (h.x > h.maxX || h.x < h.minX) {
            h.vx = -h.vx;
          }

          // Hazard collision
          const collides =
            pRight > h.x &&
            pLeft < h.x + h.w &&
            pFeet > h.y &&
            s.playerY < h.y + h.h;

          if (collides) {
            respawnAtCheckpoint(`¡Una notificación de Microsoft Teams te atrapó!`);
            break;
          }
        }

        // Collectibles check
        for (const item of s.collectibles) {
          if (!item.collected) {
            const dist = Math.hypot(s.playerX + 17 - item.x, s.playerY + 22 - item.y);
            if (dist < 26) {
              item.collected = true;
              playItemCollectSound();

              if (item.type === 'memory' && item.memoryIdx !== undefined) {
                s.collectedMemories.push(item.memoryIdx);
                setMemoriesCollected([...s.collectedMemories]);
                s.score += 100;
                s.popups.push({
                  x: item.x,
                  y: item.y - 12,
                  text: `★ ${item.label}`,
                  color: '#ffd500',
                  alpha: 1,
                });
              } else {
                s.score += 25;
                s.popups.push({
                  x: item.x,
                  y: item.y - 12,
                  text: `+25`,
                  color: '#38bdf8',
                  alpha: 1,
                });
              }
              setScore(s.score);
            }
          }
        }

        // Camera Follows Esteban
        const targetCamX = s.playerX - VIEW_WIDTH * 0.38;
        s.cameraX += (targetCamX - s.cameraX) * 0.1;
        s.cameraX = Math.max(0, Math.min(LEVEL_WIDTH - VIEW_WIDTH, s.cameraX));

        // Time Progression based on distance towards 17:00 Exit Door
        const progress = Math.min(1, s.playerX / (LEVEL_WIDTH - 200));
        const totalMinutes = 9 * 60 + Math.floor(progress * 8 * 60);
        const hr = Math.floor(totalMinutes / 60);
        const mn = totalMinutes % 60;
        const formattedTime = totalMinutes >= 17 * 60
          ? '17:00 PM ¡HORA DE SALIR!'
          : `${String(hr).padStart(2, '0')}:${String(mn).padStart(2, '0')} ${hr < 12 ? 'AM' : 'PM'}`;
        setCurrentTimeFormatted(formattedTime);

        // Check Victory at Exit Door (x >= 2420)
        if (s.playerX >= 2420 && !s.isVictory) {
          s.isVictory = true;
          setIsVictory(true);
          playVictorySound();
          confetti({
            particleCount: 120,
            spread: 90,
            origin: { y: 0.6 },
            colors: ['#ffd500', '#10b981', '#3b82f6', '#ffffff'],
          });
        }

        // Update dust/particles
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.04;
          if (p.alpha <= 0) s.particles.splice(i, 1);
        }

        // Update popups
        for (let i = s.popups.length - 1; i >= 0; i--) {
          const pop = s.popups[i];
          pop.y -= 0.8;
          pop.alpha -= 0.025;
          if (pop.alpha <= 0) s.popups.splice(i, 1);
        }
      }

      // ============================================
      // 2. RENDER THE PLATFORMER WORLD
      // ============================================
      ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

      // Parallax Background
      if (isTropicalMode) {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
        bgGrad.addColorStop(0, '#0284c7');
        bgGrad.addColorStop(0.6, '#38bdf8');
        bgGrad.addColorStop(1, '#fde047');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

        // Momotombo Volcano Silhouette
        ctx.fillStyle = '#0369a1';
        ctx.beginPath();
        const vX = 350 - s.cameraX * 0.15;
        ctx.moveTo(vX - 160, FLOOR_Y);
        ctx.lineTo(vX, FLOOR_Y - 110);
        ctx.lineTo(vX + 160, FLOOR_Y);
        ctx.fill();
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
        bgGrad.addColorStop(0, '#111827');
        bgGrad.addColorStop(0.7, '#1f2937');
        bgGrad.addColorStop(1, '#374151');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

        // Office Background Windows & Lights in Parallax
        ctx.fillStyle = '#0f172a';
        for (let wx = 0; wx < LEVEL_WIDTH; wx += 240) {
          const winX = wx - s.cameraX * 0.25;
          if (winX > -150 && winX < VIEW_WIDTH + 150) {
            ctx.fillRect(winX, 35, 110, 80);
            ctx.strokeStyle = '#4b5563';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(winX, 35, 110, 80);
          }
        }
      }

      // Apply Camera Transform
      ctx.save();
      ctx.translate(-Math.floor(s.cameraX), 0);

      // --- DRAW PLATFORMS ---
      for (const plat of s.platforms) {
        if (plat.type === 'pier') {
          // Tropical Boardwalk Pier
          ctx.fillStyle = '#b45309';
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(plat.x, plat.y, plat.w, 4);
          for (let st = 15; st < plat.w; st += 35) {
            ctx.fillRect(plat.x + st, plat.y + 4, 6, VIEW_HEIGHT - plat.y);
          }
        } else if (plat.type === 'shelf') {
          // Floating Office Bookshelf
          ctx.fillStyle = '#475569';
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          ctx.fillStyle = '#ffd500';
          ctx.fillRect(plat.x, plat.y, plat.w, 3);

          // Books on shelf
          const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7'];
          for (let bx = 8; bx < plat.w - 18; bx += 14) {
            ctx.fillStyle = colors[(bx * 3) % colors.length];
            ctx.fillRect(plat.x + bx, plat.y - 11, 10, 11);
          }
        } else if (plat.type === 'cabinet') {
          // Metal Filing Cabinet
          ctx.fillStyle = '#334155';
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(plat.x, plat.y, plat.w, 3);
          // Handles
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(plat.x + plat.w / 2 - 8, plat.y + 6, 16, 2);
        } else if (plat.type === 'elevator') {
          // Final Exit Platform
          ctx.fillStyle = '#065f46';
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(plat.x, plat.y, plat.w, 4);
        } else {
          // Modern Office Desk
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(plat.x, plat.y, plat.w, 6);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(plat.x, plat.y + 6, plat.w, plat.h - 6);

          // Legs
          ctx.fillStyle = '#475569';
          ctx.fillRect(plat.x + 8, plat.y + plat.h, 5, VIEW_HEIGHT - (plat.y + plat.h));
          ctx.fillRect(plat.x + plat.w - 13, plat.y + plat.h, 5, VIEW_HEIGHT - (plat.y + plat.h));

          // Desktop Monitor
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(plat.x + 20, plat.y - 18, 26, 16);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.strokeRect(plat.x + 21, plat.y - 17, 24, 14);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(plat.x + 31, plat.y - 2, 4, 2);
        }
      }

      // --- DRAW 17:00 PM EXIT GOAL DOOR (at x = 2440) ---
      const doorX = 2440;
      ctx.fillStyle = '#047857';
      ctx.fillRect(doorX, FLOOR_Y - 95, 50, 95);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.strokeRect(doorX, FLOOR_Y - 95, 50, 95);

      // Sign above door
      ctx.fillStyle = '#10b981';
      ctx.fillRect(doorX - 10, FLOOR_Y - 114, 70, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'black 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SALIDA 17:00 PM', doorX + 25, FLOOR_Y - 101);

      // Door window & brass knob
      ctx.fillStyle = s.isVictory ? '#fef08a' : '#065f46';
      ctx.fillRect(doorX + 8, FLOOR_Y - 80, 34, 45);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(doorX + 40, FLOOR_Y - 42, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // --- DRAW COLLECTIBLES ---
      for (const item of s.collectibles) {
        if (!item.collected) {
          const bob = Math.sin(s.frame * 0.1 + item.id) * 3;
          ctx.textAlign = 'center';

          if (item.type === 'memory') {
            ctx.font = '22px sans-serif';
            ctx.fillText(MEMORIES[item.memoryIdx || 0].icon, item.x, item.y + bob);

            // Glow ring around team memory
            ctx.strokeStyle = 'rgba(255, 213, 0, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(item.x, item.y + bob - 6, 14, 0, Math.PI * 2);
            ctx.stroke();
          } else if (item.type === 'coffee') {
            ctx.font = '18px sans-serif';
            ctx.fillText('☕', item.x, item.y + bob);
          } else {
            // Fnac Tag
            ctx.fillStyle = '#ffd500';
            ctx.fillRect(item.x - 10, item.y + bob - 10, 20, 14);
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 8px sans-serif';
            ctx.fillText('fnac', item.x, item.y + bob);
          }
        }
      }

      // --- DRAW TEAMS HAZARDS ---
      for (const h of s.hazards) {
        // Teams Purple Badge
        ctx.fillStyle = '#464eb8';
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.w, h.h, 5);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'black 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TEAMS', h.x + h.w / 2, h.y + 11);
        ctx.font = '6px sans-serif';
        ctx.fillStyle = '#ffd500';
        ctx.fillText('¿2 min?', h.x + h.w / 2, h.y + 19);
      }

      // --- DRAW PARTICLES ---
      for (const p of s.particles) {
        ctx.fillStyle = p.color || `rgba(168, 162, 158, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- DRAW FLOATING POPUPS ---
      for (const pop of s.popups) {
        ctx.fillStyle = pop.color;
        ctx.globalAlpha = Math.max(0, pop.alpha);
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.globalAlpha = 1;
      }

      // --- DRAW ESTEBAN WITH USER'S PIXEL-ART SPRITES ---
      ctx.save();
      ctx.translate(s.playerX, s.playerY);

      // Select proper sprite
      let spriteKey = 'walkEast';

      if (s.isVictory) {
        spriteKey = 'jumpSouth'; // Victory celebration pose
      } else if (!s.isGrounded) {
        // Jumping in air
        if (s.facing === 'left') {
          spriteKey = s.vy < 0 ? 'jumpWest' : 'jumpDescWest';
        } else {
          spriteKey = s.vy < 0 ? 'jumpEast' : 'jumpDescEast';
        }
      } else {
        // On ground
        if (Math.abs(s.vx) > 0.1) {
          spriteKey = s.facing === 'left' ? 'walkWest' : 'walkEast';
        } else {
          spriteKey = s.facing === 'left' ? 'walkWest' : 'walkEast';
        }
      }

      const spriteImg = imagesRef.current[spriteKey];
      const spriteLoaded = spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0;

      // Cast shadow
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(17, 44, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (spriteLoaded) {
        ctx.imageSmoothingEnabled = false; // Retro pixel art preservation

        // Walking bounce
        const isWalking = s.isGrounded && Math.abs(s.vx) > 0.1;
        const bob = isWalking ? Math.sin(s.frame * 0.45) * 2 : 0;

        ctx.drawImage(spriteImg, 0, bob, 44, 44);
      } else {
        // Fallback procedural box
        ctx.fillStyle = '#ffd500';
        ctx.fillRect(4, 4, 26, 40);
      }

      ctx.restore();

      // Restore camera transform
      ctx.restore();

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isTropicalMode, buildLevel]);

  return (
    <div className="flex flex-col items-center justify-center p-4 max-w-4xl mx-auto w-full select-none">
      {/* Game Window Card Header */}
      <div className="w-full bg-[#191919] text-[#f7f5ef] p-4 rounded-t-2xl border-b-4 border-yellow-400 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <img
            src={SPRITES.walkEast}
            alt="Esteban Pixel Art"
            className="w-10 h-10 object-contain pixelated bg-neutral-800 p-1 rounded-lg border border-neutral-700"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-['Barlow_Condensed'] text-2xl md:text-3xl font-black tracking-tight text-white uppercase m-0 leading-tight">
                {isTropicalMode ? 'Fuga a Nicaragua: Salida 17:00 🇳🇮' : 'Fuga de la Oficina: Objetivo 17:00 PM'}
              </h3>
              <span className="text-[10px] uppercase font-bold bg-yellow-400 text-black px-2 py-0.5 rounded">
                Plataformas 2D
              </span>
            </div>
            <p className="text-xs text-yellow-300 font-medium m-0">
              Controla a Esteban con las flechas o botones. ¡Recolecta los 5 recuerdos de Fnac y llega a la puerta de salida a las 17:00!
            </p>
          </div>
        </div>

        {/* HUD Info */}
        <div className="flex items-center gap-3">
          {/* Work Clock */}
          <div className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 font-mono text-xs text-yellow-400 font-black shadow flex items-center gap-1.5">
            <span>⏰</span>
            <span>{currentTimeFormatted}</span>
          </div>

          {/* Lives */}
          <div className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 font-mono text-xs text-red-400 font-bold flex items-center gap-1">
            <span>❤️</span>
            <span>x{lives}</span>
          </div>

          {/* Team Memories Badge */}
          <div className="px-3 py-1.5 rounded-lg bg-yellow-400 text-black font-mono font-black text-xs shadow flex items-center gap-1">
            <span>🏆</span>
            <span>{memoriesCollected.length} / 5 Recuerdos</span>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer text-lg font-bold"
              title="Cerrar juego"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Canvas Area Container */}
      <div className="relative w-full bg-neutral-900 border-x-4 border-neutral-800 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          className="w-full h-[280px] block cursor-pointer"
          onClick={doJump}
        />

        {/* Start Overlay */}
        {!isPlaying && !isVictory && !isGameOver && (
          <div
            onClick={startGame}
            className="absolute inset-0 bg-black/65 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all hover:bg-black/55"
          >
            <div className="flex items-center gap-4 mb-3">
              <img
                src={SPRITES.jumpEast}
                alt="Esteban Saltando"
                className="w-16 h-16 object-contain pixelated animate-bounce"
              />
            </div>

            <h3 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black text-white tracking-wide uppercase drop-shadow mb-1">
              {isTropicalMode ? '¡RUMBO A NICARAGUA!' : 'LA GRAN ESCAPADA DE FNAC'}
            </h3>

            <p className="text-yellow-400 text-sm font-bold mb-4 max-w-lg">
              Camina libremente, salta sobre las mesas de la oficina, esquiva las alertas de Microsoft Teams y reúne los 5 recuerdos de tus 5 compañeros de equipo antes de llegar a la Puerta de Salida de las 17:00 PM.
            </p>

            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3 bg-yellow-400 hover:bg-yellow-300 text-black font-['Barlow_Condensed'] text-2xl font-black uppercase tracking-wider rounded-none shadow-xl transform active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>¡EMPEZAR PARTIDA!</span>
              <span>🎮</span>
            </button>

            <p className="text-neutral-300 text-xs mt-3">
              Usa <strong>FLECHAS / WASD</strong> para caminar y <strong>ESPACIO</strong> para saltar.
            </p>
          </div>
        )}

        {/* Victory Screen */}
        {isVictory && (
          <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fadeIn text-white">
            <span className="text-5xl mb-2 animate-bounce">🎉</span>
            <h3 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black text-yellow-400 uppercase tracking-tight mb-2">
              ¡OBJETIVO CUMPLIDO: 17:00 PM!
            </h3>

            <p className="text-sm text-emerald-200 max-w-md mb-4 font-medium">
              ¡Esteban ha cruzado la puerta de salida a tiempo! 4 años de grandes campañas, 5 compañeros inolvidables y un carrito lleno de recuerdos.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-5 text-sm font-mono">
              <div className="bg-neutral-900/80 px-4 py-2 rounded-lg border border-emerald-500/40">
                <span className="text-neutral-400 text-xs block">Recuerdos del equipo</span>
                <span className="text-xl font-bold text-yellow-400">{memoriesCollected.length} / 5</span>
              </div>
              <div className="bg-neutral-900/80 px-4 py-2 rounded-lg border border-emerald-500/40">
                <span className="text-neutral-400 text-xs block">Puntos</span>
                <span className="text-xl font-bold text-white">{score}</span>
              </div>
              <div className="bg-neutral-900/80 px-4 py-2 rounded-lg border border-emerald-500/40">
                <span className="text-neutral-400 text-xs block">Hora Oficial</span>
                <span className="text-xl font-bold text-emerald-400">17:00 PM EN PUNTO</span>
              </div>
            </div>

            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3 bg-yellow-400 hover:bg-yellow-300 text-black font-['Barlow_Condensed'] text-2xl font-black uppercase tracking-wider rounded-none shadow-xl transform active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>JUGAR DE NUEVO</span>
              <span>🔄</span>
            </button>
          </div>
        )}

        {/* Game Over Screen */}
        {isGameOver && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
            <span className="text-4xl mb-1">😵‍💫</span>
            <h3 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black text-red-500 uppercase tracking-tight mb-2">
              ¡ATRAPADO EN LA OFICINA!
            </h3>

            {crashQuote && (
              <p className="text-xs text-neutral-300 max-w-md bg-neutral-800/90 border border-neutral-700 p-2.5 rounded-lg mb-4 italic">
                {crashQuote}
              </p>
            )}

            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3 bg-yellow-400 hover:bg-yellow-300 text-black font-['Barlow_Condensed'] text-2xl font-black uppercase tracking-wider rounded-none shadow-xl transform active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>REINTENTAR DESDE EL PRINCIPIO</span>
              <span>🔄</span>
            </button>
          </div>
        )}
      </div>

      {/* Control Bar & Touch Controls (Responsive for mobile & desktop) */}
      <div className="w-full bg-[#191919] text-[#e5e4dd] p-4 rounded-b-2xl border-t-2 border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        {/* Left Section: Memories Preview */}
        <div className="flex items-center gap-2">
          <span className="text-neutral-400 font-bold uppercase text-[10px]">Los 5 de Fnac:</span>
          <div className="flex items-center gap-1.5">
            {MEMORIES.map((m, idx) => {
              const collected = memoriesCollected.includes(idx);
              return (
                <span
                  key={m.id}
                  title={`${m.name}: ${m.desc}`}
                  className={`w-7 h-7 rounded flex items-center justify-center text-sm border transition-all ${
                    collected
                      ? 'bg-yellow-400 border-yellow-300 text-black scale-105 shadow'
                      : 'bg-neutral-800 border-neutral-700 text-neutral-600 opacity-40'
                  }`}
                >
                  {m.icon}
                </span>
              );
            })}
          </div>
        </div>

        {/* Checkpoint indicator */}
        <div className="hidden sm:flex items-center gap-1.5 text-neutral-400 text-xs">
          <span>🚩 Checkpoint:</span>
          <span className="font-bold text-white">{checkpointName}</span>
        </div>

        {/* On-Screen Mobile D-Pad & Jump Controls */}
        <div className="flex items-center gap-2">
          {/* Left Arrow */}
          <button
            type="button"
            onPointerDown={() => { keysRef.current.left = true; }}
            onPointerUp={() => { keysRef.current.left = false; }}
            onPointerLeave={() => { keysRef.current.left = false; }}
            className="w-12 h-11 bg-neutral-800 hover:bg-neutral-700 active:bg-yellow-400 active:text-black text-white font-bold text-lg rounded border border-neutral-600 flex items-center justify-center cursor-pointer shadow active:scale-95 transition-transform"
            aria-label="Izquierda"
          >
            ◀
          </button>

          {/* Right Arrow */}
          <button
            type="button"
            onPointerDown={() => { keysRef.current.right = true; }}
            onPointerUp={() => { keysRef.current.right = false; }}
            onPointerLeave={() => { keysRef.current.right = false; }}
            className="w-12 h-11 bg-neutral-800 hover:bg-neutral-700 active:bg-yellow-400 active:text-black text-white font-bold text-lg rounded border border-neutral-600 flex items-center justify-center cursor-pointer shadow active:scale-95 transition-transform"
            aria-label="Derecha"
          >
            ▶
          </button>

          {/* Jump Button */}
          <button
            type="button"
            onPointerDown={doJump}
            className="px-6 h-11 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-wider rounded shadow active:scale-95 cursor-pointer flex items-center gap-2 text-sm ml-2"
          >
            <span>⬆️</span>
            <span>SALTAR</span>
          </button>
        </div>
      </div>
    </div>
  );
};
