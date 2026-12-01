import { esc } from './utils';

export interface AvatarItem {
  id: string;
  nameRu: string;
  nameEn: string;
  badge: string;
  tier: 'standard' | 'pro';
  bgTop: string;
  bgBottom: string;
  accent: string;
  accent2: string;
  shape:
    | 'hodl_hand'
    | 'dip_cart'
    | 'moon_rocket'
    | 'paper_hand'
    | 'fomo_eye'
    | 'rekt_bolt'
    | 'wagmi_thumb'
    | 'gas_pump'
    | 'candle_king'
    | 'chill_glasses'
    | 'gold_whale'
    | 'diamond_gem'
    | 'lambo_car'
    | 'insider_radar'
    | 'leverage_lever'
    | 'shark_fin'
    | 'swan_orb'
    | 'alt_crown'
    | 'cyber_cube'
    | 'nebula_boss';
}

export const STANDARD_AVATARS: AvatarItem[] = [
  { id: 'std_01', nameRu: 'HODL Рука', nameEn: 'HODL Hand', badge: 'HODL', tier: 'standard', bgTop: '#0b1830', bgBottom: '#14294d', accent: '#45e0a8', accent2: '#5ecbff', shape: 'hodl_hand' },
  { id: 'std_02', nameRu: 'Беру на дне', nameEn: 'Buy The Dip', badge: 'DIP', tier: 'standard', bgTop: '#111933', bgBottom: '#1d2852', accent: '#5ecbff', accent2: '#ff6584', shape: 'dip_cart' },
  { id: 'std_03', nameRu: 'На Луну', nameEn: 'To The Moon', badge: 'MOON', tier: 'standard', bgTop: '#0d1630', bgBottom: '#1b2759', accent: '#38bdf8', accent2: '#45e0a8', shape: 'moon_rocket' },
  { id: 'std_04', nameRu: 'Бумажные руки', nameEn: 'Paper Hands', badge: 'PAPER', tier: 'standard', bgTop: '#161b2e', bgBottom: '#262f4d', accent: '#cbd5e1', accent2: '#94a3b8', shape: 'paper_hand' },
  { id: 'std_05', nameRu: 'FOMO Глаз', nameEn: 'FOMO Eye', badge: 'FOMO', tier: 'standard', bgTop: '#0b222c', bgBottom: '#133b4a', accent: '#45e0a8', accent2: '#38bdf8', shape: 'fomo_eye' },
  { id: 'std_06', nameRu: '100x Плечо', nameEn: '100x Rekt', badge: '100X', tier: 'standard', bgTop: '#24101d', bgBottom: '#3d172e', accent: '#ff6584', accent2: '#fbbf24', shape: 'rekt_bolt' },
  { id: 'std_07', nameRu: 'WAGMI', nameEn: 'WAGMI', badge: 'WAGMI', tier: 'standard', bgTop: '#0b1f2c', bgBottom: '#12364a', accent: '#45e0a8', accent2: '#5ecbff', shape: 'wagmi_thumb' },
  { id: 'std_08', nameRu: 'Комиссия газ', nameEn: 'Gas Fee', badge: 'GAS', tier: 'standard', bgTop: '#1f1714', bgBottom: '#38251e', accent: '#fb923c', accent2: '#ff6584', shape: 'gas_pump' },
  { id: 'std_09', nameRu: 'Свеча судьбы', nameEn: 'Fate Candle', badge: 'CANDLE', tier: 'standard', bgTop: '#0c2126', bgBottom: '#14383f', accent: '#45e0a8', accent2: '#a78bfa', shape: 'candle_king' },
  { id: 'std_10', nameRu: 'Чилл в кэше', nameEn: 'Cash Chill', badge: 'CHILL', tier: 'standard', bgTop: '#111629', bgBottom: '#1e2747', accent: '#5ecbff', accent2: '#c084fc', shape: 'chill_glasses' },
];

export const PRO_AVATARS: AvatarItem[] = [
  { id: 'pro_01', nameRu: 'Золотой Кит', nameEn: 'Gold Whale', badge: 'WHALE', tier: 'pro', bgTop: '#1c1507', bgBottom: '#3b2b0c', accent: '#fbbf24', accent2: '#f59e0b', shape: 'gold_whale' },
  { id: 'pro_02', nameRu: 'Алмаз PRO', nameEn: 'Diamond PRO', badge: 'DIAMOND', tier: 'pro', bgTop: '#131936', bgBottom: '#242e63', accent: '#67e8f9', accent2: '#c084fc', shape: 'diamond_gem' },
  { id: 'pro_03', nameRu: 'Lambo Soon', nameEn: 'Lambo Soon', badge: 'LAMBO', tier: 'pro', bgTop: '#1d1408', bgBottom: '#3d280e', accent: '#facc15', accent2: '#fb7185', shape: 'lambo_car' },
  { id: 'pro_04', nameRu: 'Радар инсайда', nameEn: 'Alpha Radar', badge: 'ALPHA', tier: 'pro', bgTop: '#18122b', bgBottom: '#2e1f52', accent: '#c084fc', accent2: '#fbbf24', shape: 'insider_radar' },
  { id: 'pro_05', nameRu: 'Рычаг профи', nameEn: 'Pro Leverage', badge: 'PRO X', tier: 'pro', bgTop: '#1f1609', bgBottom: '#3d2a0f', accent: '#fbbf24', accent2: '#45e0a8', shape: 'leverage_lever' },
  { id: 'pro_06', nameRu: 'Акула стопов', nameEn: 'Stop Shark', badge: 'SHARK', tier: 'pro', bgTop: '#171229', bgBottom: '#2b1f4d', accent: '#a78bfa', accent2: '#38bdf8', shape: 'shark_fin' },
  { id: 'pro_07', nameRu: 'Чёрный лебедь', nameEn: 'Black Swan', badge: 'SWAN', tier: 'pro', bgTop: '#14121d', bgBottom: '#29243b', accent: '#f59e0b', accent2: '#e879f9', shape: 'swan_orb' },
  { id: 'pro_08', nameRu: 'Король альтов', nameEn: 'Alt King', badge: 'KING', tier: 'pro', bgTop: '#211808', bgBottom: '#422f0d', accent: '#fde047', accent2: '#c084fc', shape: 'alt_crown' },
  { id: 'pro_09', nameRu: '3D Блок-майнер', nameEn: '3D Block Miner', badge: 'BLOCK', tier: 'pro', bgTop: '#121a33', bgBottom: '#223161', accent: '#fbbf24', accent2: '#38bdf8', shape: 'cyber_cube' },
  { id: 'pro_10', nameRu: 'NEBULA Босс', nameEn: 'NEBULA Boss', badge: 'BOSS', tier: 'pro', bgTop: '#1c122e', bgBottom: '#361f59', accent: '#fbbf24', accent2: '#45e0a8', shape: 'nebula_boss' },
];

export const ALL_AVATARS: AvatarItem[] = [...STANDARD_AVATARS, ...PRO_AVATARS];

const dataUrlCache = new Map<string, string>();

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function draw3DCoin(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, primary: string, secondary: string): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;

  // Боковая 3D-кромка монеты
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(cx, cy + 4, r, 0, Math.PI * 2);
  ctx.fill();

  // Лицевая грань с 3D-градиентом
  const grad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.22, primary);
  grad.addColorStop(1, secondary);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Внутреннее кольцо
  ctx.strokeStyle = 'rgba(255,255,255,.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Знак монеты
  ctx.fillStyle = '#070b14';
  ctx.font = `900 ${Math.round(r * 0.9)}px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('₿', cx, cy + 1);
  ctx.restore();
}

function draw3DShape(ctx: CanvasRenderingContext2D, item: AvatarItem, size: number): void {
  const cx = size * 0.5;
  const cy = size * 0.46;
  const s = size / 128;

  ctx.save();
  ctx.scale(s, s);

  // Объёмный фон
  const bg = ctx.createLinearGradient(0, 0, 128, 128);
  bg.addColorStop(0, item.bgTop);
  bg.addColorStop(1, item.bgBottom);
  roundedRectPath(ctx, 4, 4, 120, 120, 28);
  ctx.fillStyle = bg;
  ctx.fill();

  // Внутренняя 3D-подсветка
  const glow = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy, 62);
  glow.addColorStop(0, `${item.accent}44`);
  glow.addColorStop(0.65, `${item.accent2}18`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(4, 4, 120, 120);

  // Рамка
  roundedRectPath(ctx, 5, 5, 118, 118, 27);
  ctx.strokeStyle = item.tier === 'pro' ? 'rgba(251,191,36,.65)' : `${item.accent}66`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.shadowColor = 'rgba(0,0,0,.6)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;

  switch (item.shape) {
    case 'hodl_hand': {
      // Объёмная свеча + 3D-кулак
      roundedRectPath(ctx, 74, 24, 20, 48, 6);
      ctx.fillStyle = item.accent;
      ctx.fill();
      roundedRectPath(ctx, 32, 46, 46, 38, 14);
      const g = ctx.createLinearGradient(32, 46, 78, 84);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, item.accent2);
      g.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = g;
      ctx.fill();
      break;
    }
    case 'dip_cart': {
      // Падающая красная свеча + 3D-корзина
      roundedRectPath(ctx, 54, 20, 18, 30, 5);
      ctx.fillStyle = item.accent2;
      ctx.fill();
      roundedRectPath(ctx, 30, 54, 68, 30, 10);
      ctx.fillStyle = item.accent;
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(44, 92, 6, 0, Math.PI * 2);
      ctx.arc(82, 92, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'moon_rocket': {
      // 3D-ракета + лунный диск
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(92, 32, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(58, 62);
      ctx.rotate(-0.65);
      roundedRectPath(ctx, -12, -26, 24, 48, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.fillStyle = item.accent2;
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-22, 22);
      ctx.lineTo(-10, 20);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12, 8);
      ctx.lineTo(22, 22);
      ctx.lineTo(10, 20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'paper_hand': {
      // 3D-лист бумаги со сгибом и монетой
      roundedRectPath(ctx, 34, 28, 46, 58, 8);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(64, 28);
      ctx.lineTo(80, 44);
      ctx.lineTo(64, 44);
      ctx.closePath();
      ctx.fill();
      draw3DCoin(ctx, 84, 74, 15, '#fde047', '#d97706');
      break;
    }
    case 'fomo_eye': {
      // Объёмный 3D-глаз
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(64, 58, 34, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      const iris = ctx.createRadialGradient(58, 52, 3, 64, 58, 15);
      iris.addColorStop(0, '#ffffff');
      iris.addColorStop(0.4, item.accent);
      iris.addColorStop(1, '#0f766e');
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.arc(64, 58, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#050811';
      ctx.beginPath();
      ctx.arc(64, 58, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'rekt_bolt': {
      // Объёмная молния 100x
      ctx.fillStyle = item.accent2;
      ctx.beginPath();
      ctx.moveTo(70, 22);
      ctx.lineTo(42, 62);
      ctx.lineTo(62, 62);
      ctx.lineTo(54, 94);
      ctx.lineTo(86, 52);
      ctx.lineTo(66, 52);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'wagmi_thumb': {
      // 3D палец вверх
      roundedRectPath(ctx, 36, 52, 22, 34, 6);
      ctx.fillStyle = item.accent2;
      ctx.fill();
      roundedRectPath(ctx, 56, 26, 20, 60, 10);
      ctx.fillStyle = item.accent;
      ctx.fill();
      break;
    }
    case 'gas_pump': {
      // 3D-колонка газа / топлива
      roundedRectPath(ctx, 40, 28, 42, 62, 10);
      ctx.fillStyle = item.accent;
      ctx.fill();
      roundedRectPath(ctx, 48, 38, 26, 18, 5);
      ctx.fillStyle = '#0b1120';
      ctx.fill();
      ctx.strokeStyle = item.accent2;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(82, 42);
      ctx.quadraticCurveTo(96, 48, 92, 76);
      ctx.stroke();
      break;
    }
    case 'candle_king': {
      // Толстая 3D-свеча в короне
      ctx.strokeStyle = item.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(64, 22);
      ctx.lineTo(64, 34);
      ctx.moveTo(64, 82);
      ctx.lineTo(64, 96);
      ctx.stroke();
      roundedRectPath(ctx, 48, 34, 32, 48, 7);
      ctx.fillStyle = item.accent;
      ctx.fill();
      break;
    }
    case 'chill_glasses': {
      // Объёмные неоновые очки
      roundedRectPath(ctx, 26, 42, 32, 24, 7);
      ctx.fillStyle = '#090d16';
      ctx.fill();
      ctx.strokeStyle = item.accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      roundedRectPath(ctx, 70, 42, 32, 24, 7);
      ctx.fillStyle = '#090d16';
      ctx.fill();
      ctx.strokeStyle = item.accent2;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(58, 50);
      ctx.lineTo(70, 50);
      ctx.stroke();
      break;
    }
    case 'gold_whale': {
      // Объёмный 3D-кит
      const wg = ctx.createLinearGradient(24, 32, 102, 86);
      wg.addColorStop(0, '#fef08a');
      wg.addColorStop(0.5, '#f59e0b');
      wg.addColorStop(1, '#b45309');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.ellipse(58, 60, 34, 22, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(88, 56);
      ctx.lineTo(106, 42);
      ctx.lineTo(102, 60);
      ctx.lineTo(108, 74);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(42, 56, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'diamond_gem': {
      // 3D-алмаз
      ctx.fillStyle = item.accent;
      ctx.beginPath();
      ctx.moveTo(64, 24);
      ctx.lineTo(96, 48);
      ctx.lineTo(64, 94);
      ctx.lineTo(32, 48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath();
      ctx.moveTo(64, 24);
      ctx.lineTo(78, 48);
      ctx.lineTo(64, 94);
      ctx.lineTo(50, 48);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'lambo_car': {
      // 3D-силуэт спорткара
      ctx.fillStyle = item.accent;
      ctx.beginPath();
      ctx.moveTo(24, 74);
      ctx.lineTo(36, 54);
      ctx.lineTo(66, 50);
      ctx.lineTo(102, 62);
      ctx.lineTo(104, 76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(42, 76, 10, 0, Math.PI * 2);
      ctx.arc(86, 76, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'insider_radar': {
      // Радар + монета
      ctx.strokeStyle = item.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(64, 58, 28, 0, Math.PI * 2);
      ctx.arc(64, 58, 16, 0, Math.PI * 2);
      ctx.stroke();
      draw3DCoin(ctx, 64, 58, 10, item.accent2, '#d97706');
      break;
    }
    case 'leverage_lever': {
      // 3D-рычаг
      roundedRectPath(ctx, 56, 56, 16, 34, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.strokeStyle = item.accent;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(64, 62);
      ctx.lineTo(88, 28);
      ctx.stroke();
      ctx.fillStyle = item.accent2;
      ctx.beginPath();
      ctx.arc(88, 28, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'shark_fin': {
      // 3D-плавник
      ctx.fillStyle = item.accent;
      ctx.beginPath();
      ctx.moveTo(34, 82);
      ctx.quadraticCurveTo(54, 42, 74, 24);
      ctx.quadraticCurveTo(82, 54, 92, 82);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'swan_orb': {
      // 3D-сфера с золотым кольцом
      const orb = ctx.createRadialGradient(54, 48, 4, 64, 58, 26);
      orb.addColorStop(0, '#475569');
      orb.addColorStop(1, '#090d16');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(64, 58, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = item.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(64, 58, 34, 11, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'alt_crown': {
      // Золотая 3D-корона
      ctx.fillStyle = item.accent;
      ctx.beginPath();
      ctx.moveTo(30, 78);
      ctx.lineTo(36, 36);
      ctx.lineTo(54, 56);
      ctx.lineTo(64, 30);
      ctx.lineTo(74, 56);
      ctx.lineTo(92, 36);
      ctx.lineTo(98, 78);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'cyber_cube': {
      // Объёмный 3D-куб
      ctx.fillStyle = item.accent;
      ctx.beginPath();
      ctx.moveTo(64, 24);
      ctx.lineTo(92, 40);
      ctx.lineTo(64, 56);
      ctx.lineTo(36, 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = item.accent2;
      ctx.beginPath();
      ctx.moveTo(36, 40);
      ctx.lineTo(64, 56);
      ctx.lineTo(64, 88);
      ctx.lineTo(36, 72);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(64, 56);
      ctx.lineTo(92, 40);
      ctx.lineTo(92, 72);
      ctx.lineTo(64, 88);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'nebula_boss':
    default: {
      draw3DCoin(ctx, 64, 56, 25, item.accent, item.accent2);
      break;
    }
  }

  // Нижняя 3D-плашка с мем-тегом
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  roundedRectPath(ctx, 24, 96, 80, 20, 8);
  ctx.fillStyle = 'rgba(5, 8, 17, 0.85)';
  ctx.fill();
  ctx.strokeStyle = item.tier === 'pro' ? 'rgba(251,191,36,.55)' : 'rgba(255,255,255,.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = item.tier === 'pro' ? '#fde047' : '#e2e8f0';
  ctx.font = `800 10px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.badge, 64, 106.5);

  ctx.restore();
}

export function getAvatarDataUrl(avatarId?: string | null, size = 128): string {
  const item = getAvatarById(avatarId);
  const key = `${item.id}_${size}`;
  const cached = dataUrlCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  draw3DCoin; // keep helper referenced
  draw3DCoin;
  draw3DShape(ctx, item, size);
  const url = canvas.toDataURL('image/png');
  dataUrlCache.set(key, url);
  return url;
}

export function getAvatarById(avatarId?: string | null): AvatarItem {
  const normalized = (avatarId || '').trim();
  return ALL_AVATARS.find((a) => a.id === normalized) || STANDARD_AVATARS[0];
}

export function renderAvatarBadgeHtml(avatarId?: string | null, sizePx = 36): string {
  const item = getAvatarById(avatarId);
  const src = getAvatarDataUrl(item.id, 128);
  return `<img src="${src}" alt="${esc(item.nameRu)}" title="${esc(item.nameRu)}" style="width:${sizePx}px;height:${sizePx}px;border-radius:10px;object-fit:cover;display:block;flex-shrink:0;">`;
}