// ═══════════════════════════════════════════════════════════════
// NEBULA v2 · SCREENS
// ═══════════════════════════════════════════════════════════════

import { state, setText, setHTML, toast } from '../utils';
import { tm, isEN, setLang as i18nSetLang, getLang } from '../i18n';
import { getBtcDailyAnalysis } from '../market';
import { fetchCandlesWithSource } from '../sources/candles';
import { P } from '../config';
import { renderPro } from './oracle';
import { renderFavorites } from './scanner';
import { mobileSyncPortfolio } from '../trading';
import { renderOracleDashboard } from './oracle';
import { cancelDemoOrder, resetDemo } from '../demo';
import { openBtcOutlook, closeBtcOutlook, applyBtcGlow } from './btc-outlook';
import { calcRsiSimple, calcAtr, calcAdx } from '../indicators';
import { runBacktest } from '../backtest/engine';

// ═══ ВКЛАДКИ ГЛАВНОГО ЭКРАНА (СВАЙП) ═══
export function switchHomeTab(tab: 'main' | 'fav'): void {
  const mainContent = document.getElementById('home-main-content');
  const favContent = document.getElementById('home-fav-content');

  if (!mainContent || !favContent) return;

  if (tab === 'main') {
    mainContent.classList.remove('hidden');
    favContent.classList.add('hidden');
  } else {
    mainContent.classList.add('hidden');
    favContent.classList.remove('hidden');
    import('./scanner').then(m => m.renderFavorites());
  }
}

// ═══ ВКЛАДКИ ═══
export function switchTab(tab: string): void {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const sc = document.getElementById('screen-' + (tab === 'fav' ? 'home' : tab));
  if (sc) sc.classList.add('active');

  document.querySelectorAll<HTMLElement>('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });

  if (tab === 'fav') {
    switchHomeTab('fav'); // Просто открываем Избранное
    return;
  } else {
    switchHomeTab('main'); // Если ушли с Избранного, возвращаем График
  }

  if (tab === 'scanner' && !state.scannerRunning) {
    (window as any).runScanner?.();
  }
  if (tab === 'portfolio') mobileSyncPortfolio(true);
  if (tab === 'oracle') renderOracleDashboard();
  if (tab === 'risk') {
    import('./risk').then(m => m.renderRiskCenter()).catch(() => { /* silent */ });
  }

  if (state.chart && tab === 'home') {
    setTimeout(() => {
      const c = document.getElementById('chart-container');
      if (c && c.clientWidth) {
        state.chart.resize(c.clientWidth, c.clientHeight || 240);
      }
    }, 80);
  }
}

// ═══ ЯЗЫК ═══
export function setLanguage(lang: 'ru' | 'en'): void {
  i18nSetLang(lang);
  document.documentElement.lang = lang;

  document.getElementById('lang-ru')?.classList.toggle('active', lang === 'ru');
  document.getElementById('lang-en')?.classList.toggle('active', lang === 'en');

  applyStaticTranslations();

  if (state.lastAdv) renderPro(state.lastAdv);
  if (state.currentTicker) {
    (window as any).mobileAnalyze?.();
  }

const activeScreen = document.querySelector('.screen.active')?.id;
  const favEl = document.getElementById('home-fav-content');
  if (activeScreen === 'screen-home' && favEl && !favEl.classList.contains('hidden')) {
    renderFavorites();
  }
  if (activeScreen === 'screen-oracle') renderOracleDashboard();
  if (activeScreen === 'screen-risk') import('./risk').then(m => m.renderRiskCenter()).catch(() => { /* silent */ });

  if (document.getElementById('sheet-overlay')?.classList.contains('open')) {
    const title = document.getElementById('sheet-title')?.textContent;
    if (title === '⚙️ Настройки' || title === '⚙️ Settings') {
      (window as any).openSettings?.();
    }
  }
  if (document.getElementById('diag-overlay')?.classList.contains('open')) {
    import('./diagnostics').then(m => m.runFullDiagnostics());
  }

  if (state.isDemoMode) {
    renderDemoPlan();
  }

  toast(lang === 'en' ? 'Language: English' : 'Язык: Русский', 'success', 1500);
}

export function applyStaticTranslations(): void {
  const map: Record<string, string> = {
    // ─── ВКЛАДКИ ГЛАВНОГО ЭКРАНА (График / Избранное) ───
    'lbl-tab-chart': 'fav_tab_chart',
    'lbl-tab-favorites': 'fav_tab_favorites',

    'nav-hub': 'nav_hub',
    'nav-home': 'dashboard', 'nav-pro': 'analytics', 'nav-scanner': 'scanner',
    'nav-fav': 'favorites', 'nav-oracle': 'oracle', 'nav-portfolio': 'portfolio',
    'nav-risk': 'nav_risk',
    'radar-hub': 'nav_hub', 'radar-market': 'radar_market', 
    'radar-fav': 'favorites', 'radar-risk': 'nav_risk', 
    'radar-portfolio': 'portfolio', 'radar-orders': 'orders', 
    'radar-learning': 'learning', 'dash-network-title': 'dash_network',
    'risk-page-title-text': 'risk',
    
    // ... (остальной код функции оставляешь без изменений)
    'lbl-rebound': 'rebound', 'lbl-drop': 'drop', 'lbl-trend': 'trend',
    'lbl-plan': 'plan', 'lbl-agent': 'agent', 'lbl-xray': 'xray', 'lbl-walls': 'walls',
    'lbl-whale': 'whale', 'lbl-monitor': 'monitor', 'lbl-scan-acc': 'acc',
    'lbl-fav': 'fav_title', 'lbl-port-total': 'port_total', 'lbl-port-pnl': 'port_pnl',
    'lbl-assets': 'assets', 'lbl-port-sync': 'sync', 'lbl-oracle-name': 'oracle_name',
    'lbl-oracle-status': 'oracle_status', 'lbl-oracle-profile': 'oracle_profile',
    'lbl-oracle-stats': 'oracle_stats', 'lbl-oracle-recent': 'oracle_recent',
    
    // ─── FAVORITES CARDS (НОВЫЕ ID) ───
    'lbl-fmh-mcap': 'fav_market_cap',
    'lbl-fmh-cmc20': 'fav_cmc20',
    'lbl-fmh-alt': 'fav_altcoin_index',
       'lbl-fmh-fng': 'fav_fear_greed',
    'lbl-btc-outlook': 'btc_outlook_btn',
    
    'lbl-oracle-analyze': 'oracle_analyze', 'lbl-oracle-edit': 'oracle_edit',
    'lbl-oracle-refresh': 'oracle_refresh', 'lbl-oracle-edit-hint': 'oracle_edit_hint',
    'lbl-oracle-refresh-hint': 'oracle_refresh_hint', 'lbl-free-usdt': 'free_usdt',
    'lbl-assets-count': 'assets_count', 'lbl-in-portfolio': 'in_portfolio',
    'terms-title': 'terms_title', 'about-title': 'about_title',
    'lbl-ai-mode-insight': 'ai_mode_insight', 'lbl-ai-mode-agent': 'ai_mode_agent',
    'lbl-ai-deposit': 'ai_deposit', 'lbl-ai-run': 'ai_run',
    'demo-exit-btn': 'demo_leave', 'demo-reset-btn': 'demo_reset',
    'lbl-demo-free': 'demo_free', 'lbl-demo-invested': 'demo_invested',
    'lbl-demo-pnl': 'demo_pnl', 'lbl-demo-oracle-plan': 'demo_oracle_plan',
    'lbl-demo-virtual-trades': 'demo_virtual_trades',
    'demo-empty-orders': 'demo_no_active', 'demo-empty-oracle': 'demo_enter_coin',
    'oracle-analogs-empty': 'oracle_analogs_empty',
    'lbl-oracle-analogs': 'oracle_analogs_title',
    'diag-title': 'diag_title',
    'lbl-confluence': 'conf_title_short',

    // ABOUT IDS
    'about-what': 'about_what',
    'about-what-desc': 'about_what_desc',
    'about-who': 'about_who',
    'about-who-desc': 'about_who_desc',
    'about-can': 'about_can',
    'about-platforms': 'about_platforms',
    'about-plat-web': 'about_plat_web',
    'about-plat-win': 'about_plat_win',
    'about-plat-and': 'about_plat_and',
    'about-security': 'about_security',
    'about-security-desc': 'about_security_desc',
    'about-tech': 'about_tech',
    'about-version': 'about_version',
    'about-build': 'about_build',
    'about-feedback': 'about_feedback',
    'about-feedback-desc': 'about_feedback_desc',
    'about-warn': 'about_warn'
  };

  const htmlIds = [
    'about-who-desc', 'about-security-desc', 'about-warn',
    'about-plat-web', 'about-plat-win', 'about-plat-and'
  ];

  Object.keys(map).forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (htmlIds.includes(id)) {
        el.innerHTML = tm(map[id]);
      } else {
        el.textContent = tm(map[id]);
      }
    }
  });

  const featuresList = document.getElementById('about-features-list');
  if (featuresList) featuresList.innerHTML = tm('about_features_html');

  const inp = document.getElementById('ticker') as HTMLInputElement | null;
  if (inp) inp.placeholder = isEN() ? 'Ticker' : 'Тикер';

  const aiInp = document.getElementById('ai-cmd-input') as HTMLTextAreaElement | null;
  if (aiInp) {
    aiInp.placeholder = isEN()
      ? 'Buy DASH for 10% of deposit / Grid on BTC 60000-65000, 5 steps'
      : 'Купи DASH на 10% депо / Поставь сетку на BTC 60000-65000 на 5 шагов';
  }

  const hint = document.getElementById('oracle-ticker-hint');
  if (hint) hint.textContent = state.currentTicker;

  const stopBtn = document.querySelector('#monitor-panel button') as HTMLElement | null;
  if (stopBtn) stopBtn.textContent = tm('stop');
}

// ═══ АКТИВНАЯ МОНЕТА (Динамическая карточка) ═══
export async function loadActiveCoinCard(): Promise<void> {
  try {
    const tickerInput = document.getElementById('ticker') as HTMLInputElement;
    const ticker = (tickerInput?.value || state.currentTicker || 'BTC').toUpperCase();

    // 1. Загружаем свечи
    const [dailyRes, maxRes] = await Promise.all([
      fetchCandlesWithSource(ticker, '1d'),
      fetchCandlesWithSource(ticker, 'max')
    ]);
    const data = dailyRes.data;
    const maxData = maxRes.data;
    
    if (!data || data.length < 2) return;

    const price = data[data.length - 1].close;
    const prevPrice = data[data.length - 2].close;
    const change = ((price - prevPrice) / prevPrice) * 100;
    const rsi = calcRsiSimple(data.map(c => c.close), 14);

  // 2. Загружаем ПОЛНЫЕ данные с CoinGecko (с кэшем на 24ч)
    let desc = 'Актив на криптовалютном рынке.';
    let links: any = { homepage: [], twitter: '', telegram: '' };
    try {
      const cacheKey = `nebulaCgCache_${ticker}`;
      const cachedRaw = localStorage.getItem(cacheKey);
      const cached = cachedRaw ? JSON.parse(cachedRaw) : null;

      if (cached && (Date.now() - cached.ts) < 86400000) {
        desc = cached.desc;
        links = cached.links;
      } else {
        const searchRes = await fetch(`https://api.coingecko.com/api/v3/search?query=${ticker}`);
        const searchJson = await searchRes.json();

        if (searchJson.coins && searchJson.coins.length > 0) {
          const matchedCoin = searchJson.coins.find((c: any) => c.symbol.toUpperCase() === ticker);
          const coinId = matchedCoin ? matchedCoin.id : searchJson.coins[0].id;

          const coinRes = await fetch(`https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false`);
          const coinJson = await coinRes.json();

          if (coinJson.description && coinJson.description.en) {
            const rawDesc = coinJson.description.en;
            desc = rawDesc.length > 250 ? rawDesc.substring(0, 250) + '...' : rawDesc;
          }
          if (coinJson.links) {
            links = {
              homepage: coinJson.links.homepage?.filter((l: string) => l) || [],
              twitter: coinJson.links.twitter_screen_name ? `https://twitter.com/${coinJson.links.twitter_screen_name}` : '',
              telegram: coinJson.links.telegram_channel_identifier ? `https://t.me/${coinJson.links.telegram_channel_identifier}` : ''
            };
          }
          localStorage.setItem(cacheKey, JSON.stringify({ desc, links, ts: Date.now() }));
        }
      }
    } catch (e) { /* ignore */ }

    // 3. Обновляем DOM
    setText('btc-price', '$' + price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
    
    const titleEl = document.querySelector('.btc-title');
    if (titleEl) titleEl.textContent = ticker;
    
    const subEl = document.querySelector('.btc-sub');
        // Рисуем спарклайн (мини-график)
    try {
      const { data: sparkData } = await fetchCandlesWithSource(ticker, '1h');
      const closesS = sparkData.slice(-24).map((c: any) => c.close);
      const sparkEl = document.getElementById('btc-spark');
      if (sparkEl) {
        if (closesS.length > 1) {
          const mn = Math.min(...closesS);
          const mx = Math.max(...closesS);
          const rng = mx - mn || 1;
          const w = 80, h = 28;
          const pts = closesS.map((v, i) => {
            const x = (i / (closesS.length - 1)) * w;
            const y = h - ((v - mn) / rng) * h;
            return `${x.toFixed(2)},${y.toFixed(2)}`;
          }).join(' L ');
          const stroke = change >= 0 ? '#1DB954' : '#ff6584'; // Наш зеленый/красный
          sparkEl.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="M ${pts}" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        } else {
          sparkEl.innerHTML = '';
        }
      }
    } catch { /* silent */ }
    if (subEl) subEl.textContent = `${ticker}/USDT · DAILY`;

    const ch = document.getElementById('btc-change');
    if (ch) {
      ch.textContent = (change >= 0 ? '+' : '') + change.toFixed(2) + '%';
      ch.style.color = change >= 0 ? 'var(--mint)' : 'var(--coral)';
    }

// Заполняем верхнюю панель (RSI, Отскок 120d, Падение 120d, Тренд)
    const last120 = data.slice(-120);
    const min120 = Math.min(...last120.map(c => c.low));
    const max120 = Math.max(...last120.map(c => c.high));
    const rebound120 = min120 > 0 ? ((price - min120) / min120) * 100 : 0;
    const drop120 = max120 > 0 ? ((max120 - price) / max120) * 100 : 0;

    const r = document.getElementById('btc-rsi');
    if (r) { r.textContent = rsi.toFixed(1); r.style.color = rsi < 35 ? 'var(--mint)' : rsi > 65 ? 'var(--coral)' : 'var(--hi)'; }
    setText('btc-rebound', '+' + rebound120.toFixed(1) + '%');
    setText('btc-drop', '-' + drop120.toFixed(1) + '%');
    const tr = document.getElementById('btc-trend');
    if (tr) { tr.textContent = change >= 0 ? '📈' : '📉'; tr.style.color = change >= 0 ? 'var(--mint)' : 'var(--coral)'; }
    
    setText('btc-advice', desc.split('.')[0] + '.'); // Короткая выжимка для карточки

    // 4. Логотип (без уничтожения <img> при ошибке)
    const logoContainer = document.getElementById('coin-logo-container');
    const logoImg = document.getElementById('coin-logo-img') as HTMLImageElement | null;
    if (logoContainer && logoImg) {
      let fallback = document.getElementById('coin-logo-fallback');
      if (!fallback) {
        fallback = document.createElement('span');
        fallback.id = 'coin-logo-fallback';
        fallback.style.cssText = 'display:none;font-weight:700;font-size:18px;color:#fff;';
        logoContainer.appendChild(fallback);
      }

      const iconUrl = `https://essamamdani.github.io/open-crypto-icons/icons_svg/${ticker.toLowerCase()}.svg`;
      logoImg.onload = () => {
        logoImg.style.display = 'block';
        fallback!.style.display = 'none';
        logoContainer.style.background = 'transparent';
      };
      logoImg.onerror = () => {
        logoImg.style.display = 'none';
        fallback!.textContent = ticker.charAt(0);
        fallback!.style.display = 'inline';
        logoContainer.style.background = 'var(--violet)';
      };
      logoImg.src = iconUrl;
    }

    applyBtcGlow(change);
    
    // Передаем данные в внутренний Outlook
    if (window.innerWidth >= 1024) {
      const outlookBox = document.getElementById('btc-outlook-inline');
      if (outlookBox) {
         import('./btc-outlook').then(m => m.initCoinOutlookInline(ticker, maxData, {
           price, change_24h: change, rsi, desc, links
         }));
      }
    }
  } catch { /* silent */ }
}

// ═══ SHEET ═══
export function openSheet(title: string, bodyHtml: string): void {
  setText('sheet-title', title);
  setHTML('sheet-body', bodyHtml);
  document.getElementById('sheet-overlay')?.classList.add('open');
  document.getElementById('sheet')?.classList.add('open');
}

export function closeSheet(): void {
  document.getElementById('sheet-overlay')?.classList.remove('open');
  document.getElementById('sheet')?.classList.remove('open');
}

// ═══ DEMO MODE ═══
export function enterDemoMode() {
  state.isDemoMode = true;
  document.body.classList.add('in-demo-mode');
  switchTab('home');

  const demoInp = document.getElementById('demo-ticker') as HTMLInputElement | null;
  if (demoInp) {
    demoInp.value = state.currentTicker || 'DASH';
  }

  initDemoAutocomplete();

  import('../demo').then(m => {
    m.startDemoEngine();
  });
}

export function exitDemoMode() {
  state.isDemoMode = false;
  document.body.classList.remove('in-demo-mode');

  const mainInp = document.getElementById('ticker') as HTMLInputElement | null;
  if (mainInp) mainInp.value = state.currentTicker;

  import('../demo').then(m => m.stopDemoEngine());

  switchTab('home');
  toast(isEN() ? 'You have exited demo mode' : 'Вы вышли из демо-режима', 'info');
}

let _demoAutoInit = false;
function initDemoAutocomplete() {
  if (_demoAutoInit) return;

  const input = document.getElementById('demo-ticker') as HTMLInputElement | null;
  const box = document.getElementById('demo-ticker-suggest');
  if (!input || !box) return;

  let debounceT: any;
  input.addEventListener('input', () => {
    if (debounceT) clearTimeout(debounceT);
    debounceT = setTimeout(showSuggest, 150);
  });

  document.addEventListener('click', (e) => {
    if (!box.contains(e.target as Node) && e.target !== input) {
      box.classList.remove('open');
    }
  });

  function showSuggest() {
    const q = (input!.value || '').toUpperCase().trim();
    let items = state.allPairs;
    if (q) items = items.filter(p => p.symbol.startsWith(q));

    if (!items.length && q) {
      box!.classList.remove('open');
      return;
    }

    box!.innerHTML = items.slice(0, 30).map(p => `
      <div class="suggest-item" onclick="document.getElementById('demo-ticker').value='${p.symbol}';document.getElementById('demo-ticker-suggest').classList.remove('open');mobileAnalyze();">
        <span class="si-symbol">${p.symbol}</span>
        <span class="si-vol">$${(p.vol / 1e6).toFixed(1)}M</span>
      </div>`).join('');
    box!.classList.add('open');
  }

  _demoAutoInit = true;
}

export function setDemoAmount(pct: number): void {
  const inp = document.getElementById('demo-entry-amount') as HTMLInputElement | null;
  if (!inp) return;
  const amount = Math.floor(state.demoBalance * (pct / 100));
  inp.value = String(amount > 0 ? amount : 0);
  inp.focus();
  inp.select();
}

export function renderDemoPlan() {
  const box = document.getElementById('demo-oracle-content');
  if (!box) return;

  const prevAmount = (document.getElementById('demo-entry-amount') as HTMLInputElement | null)?.value || '';

  if (!state.lastMarketData || !state.lastMarketData.current_price) {
    box.innerHTML = `<div class="empty-msg">${tm('demo_enter_coin')}</div>`;
    (window as any)._currentDemoPlan = null;
    return;
  }

  const price = state.lastMarketData.current_price;
  const min = state.lastMarketData.min_120;
  const max = state.lastMarketData.max_120;

  const tr = max - price;
  const plan = {
    entry: price, tp1: price + tr * 0.3, tp2: price + tr * 0.6, tp3: max * 0.98, stop: min * 0.92,
  };

  (window as any)._currentDemoPlan = plan;

  const is3Steps = document.getElementById('demo-strat-3')?.classList.contains('active') || false;
  const steps = is3Steps ? 3 : 2;

  let stratHtml = '<div class="demo-strategy-box">';
  stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_entry_market')}</span> <span class="val">${price.toFixed(4)}</span></div>`;

  if (steps === 2) {
    stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_step')} 1 (50%)</span> <span class="val tp">TP1: ${plan.tp1.toFixed(4)}</span></div>`;
    stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_step')} 2 (50%)</span> <span class="val tp">TP2: ${plan.tp2.toFixed(4)}</span></div>`;
  } else {
    stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_step')} 1 (34%)</span> <span class="val tp">TP1: ${plan.tp1.toFixed(4)}</span></div>`;
    stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_step')} 2 (33%)</span> <span class="val tp">TP2: ${plan.tp2.toFixed(4)}</span></div>`;
    stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_step')} 3 (33%)</span> <span class="val tp">TP3: ${plan.tp3.toFixed(4)}</span></div>`;
  }
  stratHtml += `<div class="demo-strat-step"><span class="lbl">${tm('demo_stop_loss')}</span> <span class="val" style="color:var(--coral)">${plan.stop.toFixed(4)}</span></div>`;
  stratHtml += `</div>`;

  const placeholder = `20% ${tm('demo_of_balance')} ($${Math.floor(state.demoBalance * 0.2)})`;

  box.innerHTML = `
    <div class="demo-strat-selector">
      <button class="demo-strat-btn ${!is3Steps ? 'active' : ''}" id="demo-strat-2"
        onclick="document.getElementById('demo-strat-3').classList.remove('active');document.getElementById('demo-strat-2').classList.add('active');renderDemoPlan();">${tm('demo_strat_2')}</button>
      <button class="demo-strat-btn ${is3Steps ? 'active' : ''}" id="demo-strat-3"
        onclick="document.getElementById('demo-strat-2').classList.remove('active');document.getElementById('demo-strat-3').classList.add('active');renderDemoPlan();">${tm('demo_strat_3')}</button>
    </div>

    ${stratHtml}

    <div class="demo-amount-block">
      <div class="demo-amount-lbl">${tm('demo_entry_amount')}</div>
      <div class="demo-amount-row">
        <input type="number" id="demo-entry-amount" class="demo-amount-input"
               value="${prevAmount}" placeholder="${placeholder}"
               min="1" step="1" autocomplete="off">
        <button class="demo-amount-pct" onclick="setDemoAmount(10)">10%</button>
        <button class="demo-amount-pct" onclick="setDemoAmount(25)">25%</button>
        <button class="demo-amount-pct" onclick="setDemoAmount(50)">50%</button>
        <button class="demo-amount-pct" onclick="setDemoAmount(100)">MAX</button>
      </div>
    </div>

    <button class="btn-primary btn-mint" onclick="executeDemoTrade()" style="margin-top:12px;">
      🤖 ${tm('demo_execute')}
    </button>
    <button class="btn-primary" onclick="openBacktestSheet()" style="margin-top:8px;border-color:rgba(94,203,255,.35);color:var(--cyan);">
      🧪 ${isEN() ? 'Backtest on history' : 'Бэктест на истории'}
    </button>
  `;
}

export function initRadarMenu() {
  const trigger = document.getElementById('radar-trigger');
  const overlay = document.getElementById('radar-overlay');
  const items = Array.from(document.querySelectorAll<HTMLElement>('.radar-item'));
  const centerOrb = document.getElementById('radar-center-orb');

  if (!trigger || !overlay || items.length === 0) return;
  if (trigger.dataset.radarInit === '1') return;
  trigger.dataset.radarInit = '1';

  overlay.classList.add('orbital-mode');

  const topItems = items.filter(el => el.dataset.ring === 'top');
  const bottomItems = items.filter(el => el.dataset.ring === 'bottom');
  const ringsList = [
    { id: 'top', items: topItems.length ? topItems : items, pos: 0, vel: 0, snap: null as number | null, lastFocus: 0 },
    { id: 'bottom', items: bottomItems.length ? bottomItems : [], pos: 0, vel: 0, snap: null as number | null, lastFocus: 0 },
  ].filter(r => r.items.length > 0);

  let activeRingIdx = 0;

  if (!overlay.querySelector('.orbital-rings')) {
    const rings = document.createElement('div');
    rings.className = 'orbital-rings';
    rings.innerHTML = `
      <div class="orbital-track-3d orbital-track-top"></div>
      <div class="orbital-track-3d orbital-track-bottom"></div>
    `;
    overlay.prepend(rings);
  }

  let hudTitle = overlay.querySelector('.orbital-hud-title') as HTMLElement | null;
  if (!hudTitle) {
    hudTitle = document.createElement('div');
    hudTitle.className = 'orbital-hud-title';
    overlay.appendChild(hudTitle);
  }

  if (centerOrb && !centerOrb.querySelector('.orb-logo-img')) {
    centerOrb.innerHTML = `
      <img src="titlebar-logo.png" class="orb-logo-img" alt="NEBULA" onerror="this.style.display='none'">
    `;
  }

  let dotsWrap = overlay.querySelector('.orbital-dots') as HTMLElement | null;
  if (!dotsWrap) {
    dotsWrap = document.createElement('div');
    dotsWrap.className = 'orbital-dots';
    dotsWrap.innerHTML = items.map((_, i) => `<span class="orbital-dot" data-idx="${i}"></span>`).join('');
    overlay.appendChild(dotsWrap);
  }
  const dots = Array.from(dotsWrap.querySelectorAll<HTMLElement>('.orbital-dot'));

  let isOpen = false;
  let rafId: number | null = null;
  let isPointerDown = false;
  let startX = 0;
  let lastX = 0;
  let totalDragDist = 0;
  let downTarget: HTMLElement | null = null;

  function normIdx(pos: number, len: number): number {
    return ((Math.round(pos) % len) + len) % len;
  }

  function renderOrbit() {
    const rx = Math.min(window.innerWidth * 0.37, 152);
    const ry = 22;
    const centerYTop = -112;
    const centerYBottom = 96;

    ringsList.forEach((ring, rIdx) => {
      const len = ring.items.length;
      const focused = normIdx(ring.pos, len);
      const baseY = rIdx === 0 ? centerYTop : centerYBottom;

      if (rIdx === activeRingIdx && focused !== ring.lastFocus) {
        ring.lastFocus = focused;
        if (isOpen && navigator.vibrate) navigator.vibrate(8);
      }

      ring.items.forEach((item, i) => {
        let diff = ((i - ring.pos) % len + len) % len;
        if (diff > len / 2) diff -= len;

        const theta = (diff / len) * Math.PI * 2;
        const x = Math.sin(theta) * rx;
        const y = baseY + Math.cos(theta) * ry;
        const depth = (Math.cos(theta) + 1) / 2;

        const scale = 0.56 + Math.pow(depth, 1.1) * 0.62;
        const opacity = depth < 0.16 ? 0 : Math.pow(depth, 1.6);
        const rotateY = Math.sin(theta) * -28;
        const blur = depth > 0.85 ? 0 : (1 - depth) * 2.2;
        const zIndex = (rIdx === activeRingIdx ? 50 : 20) + Math.round(depth * 40);

        item.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) perspective(680px) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        item.style.opacity = opacity.toFixed(3);
        item.style.zIndex = String(zIndex);
        item.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
        item.style.pointerEvents = depth > 0.42 ? 'auto' : 'none';

        const isFocus = rIdx === activeRingIdx && i === focused && Math.abs(diff) < 0.38;
        item.classList.toggle('orbital-focus', isFocus);
      });
    });

    const curRing = ringsList[activeRingIdx];
    const focusedItem = curRing.items[normIdx(curRing.pos, curRing.items.length)];
    if (focusedItem && hudTitle) {
      const ringName = curRing.id === 'top' ? 'АНАЛИЗ · ' : 'ТОРГОВЛЯ · ';
      const labelText = focusedItem.querySelector('.radar-label')?.textContent?.trim() || '';
      const nextText = `${ringName}${labelText}`.trim();
      if (hudTitle.textContent !== nextText) {
        hudTitle.textContent = nextText;
      }
      const iconWrap = focusedItem.querySelector('.radar-icon-wrap') as HTMLElement | null;
      const accentColor = iconWrap?.style.color || 'var(--cyan)';
      hudTitle.style.setProperty('--hud-accent', accentColor);
    }

    const activeGlobalIdx = focusedItem ? items.indexOf(focusedItem) : 0;
    dots.forEach((d, i) => d.classList.toggle('active', i === activeGlobalIdx));
  }

  function tick() {
    if (!isOpen) {
      rafId = null;
      return;
    }

    let needMore = false;

    ringsList.forEach((ring, rIdx) => {
      const draggingThis = isPointerDown && rIdx === activeRingIdx;
      if (!draggingThis) {
        if (Math.abs(ring.vel) > 0.015) {
          ring.pos += ring.vel;
          ring.vel *= 0.91;
          needMore = true;
        } else {
          ring.vel = 0;
          if (ring.snap === null) ring.snap = Math.round(ring.pos);
          const delta = ring.snap - ring.pos;
          if (Math.abs(delta) > 0.004) {
            ring.pos += delta * 0.18;
            needMore = true;
          } else {
            ring.pos = ring.snap;
            ring.snap = null;
          }
        }
      } else {
        needMore = true;
      }
    });

    renderOrbit();
    rafId = needMore ? requestAnimationFrame(tick) : null;
  }

  function ensureAnim() {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  }

  function openOrbit() {
    isOpen = true;
    ringsList.forEach(r => {
      r.vel = 0;
      r.snap = Math.round(r.pos);
    });
    overlay!.classList.add('open');
    centerOrb?.classList.add('visible');
    renderOrbit();
    ensureAnim();
    if (navigator.vibrate) navigator.vibrate(18);
  }

  function closeOrbit() {
    isOpen = false;
    isPointerDown = false;
    ringsList.forEach(r => {
      r.vel = 0;
      r.snap = null;
    });
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    overlay!.classList.remove('open');
    centerOrb?.classList.remove('visible');
  }

  function activateItem(item: HTMLElement) {
    const action = item.getAttribute('data-action');
    const value = item.getAttribute('data-value');
    if (navigator.vibrate) navigator.vibrate([12, 24, 18]);
    closeOrbit();

    setTimeout(() => {
      if (action === 'tab' && value) {
        switchTab(value);
      } else if (action === 'func' && value) {
        const fn = (window as any)[value];
        if (typeof fn === 'function') fn();
      }
    }, 90);
  }

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOpen) closeOrbit();
    else openOrbit();
  });

  centerOrb?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeOrbit();
  });

  overlay.addEventListener('pointerdown', (e) => {
    if (!isOpen) return;
    if (ringsList.length > 1) {
      activeRingIdx = e.clientY >= window.innerHeight * 0.46 ? 1 : 0;
    }
    const curRing = ringsList[activeRingIdx];
    isPointerDown = true;
    startX = e.clientX;
    lastX = e.clientX;
    totalDragDist = 0;
    curRing.vel = 0;
    curRing.snap = null;
    downTarget = e.target as HTMLElement;
    ensureAnim();
  });

  overlay.addEventListener('pointermove', (e) => {
    if (!isPointerDown || !isOpen) return;
    const curRing = ringsList[activeRingIdx];
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    totalDragDist += Math.abs(dx);

    const step = dx / 105;
    curRing.pos -= step;
    curRing.vel = -step * 0.85;
    renderOrbit();
  });

  const finishPointer = (e: PointerEvent) => {
    if (!isPointerDown) return;
    isPointerDown = false;
    const curRing = ringsList[activeRingIdx];

    const wasTap = totalDragDist < 10 && Math.abs(e.clientX - startX) < 10;
    if (wasTap) {
      const clickedItem = downTarget?.closest('.radar-item') as HTMLElement | null;
      const clickedOrb = downTarget?.closest('#radar-center-orb');

      if (clickedOrb) {
        closeOrbit();
        return;
      }

      if (clickedItem) {
        const rIdx = clickedItem.dataset.ring === 'bottom' && ringsList.length > 1 ? 1 : 0;
        activeRingIdx = rIdx;
        const targetRing = ringsList[rIdx];
        const idx = targetRing.items.indexOf(clickedItem);
        const focused = normIdx(targetRing.pos, targetRing.items.length);
        if (idx === focused) {
          activateItem(clickedItem);
        } else if (idx >= 0) {
          const len = targetRing.items.length;
          let diff = ((idx - targetRing.pos) % len + len) % len;
          if (diff > len / 2) diff -= len;
          targetRing.vel = 0;
          targetRing.snap = targetRing.pos + diff;
          ensureAnim();
          if (navigator.vibrate) navigator.vibrate(10);
        }
        return;
      }

      closeOrbit();
      return;
    }

    curRing.snap = null;
    ensureAnim();
  };

  overlay.addEventListener('pointerup', finishPointer);
  overlay.addEventListener('pointercancel', finishPointer);

  overlay.addEventListener('wheel', (e) => {
    if (!isOpen) return;
    e.preventDefault();
    if (ringsList.length > 1) {
      activeRingIdx = e.clientY >= window.innerHeight * 0.46 ? 1 : 0;
    }
    const curRing = ringsList[activeRingIdx];
    const dir = e.deltaY > 0 || e.deltaX > 0 ? 1 : -1;
    curRing.vel = 0;
    curRing.snap = Math.round((curRing.snap ?? curRing.pos) + dir);
    ensureAnim();
  }, { passive: false });

window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) {
      if (isOpen) closeOrbit();
      return;
    }
    if (isOpen) renderOrbit();
  });
}

// ═══ МИНИ-БЭКТЕСТЕР (ШТОРКА) ═══
export function openBacktestSheet(): void {
  const en = isEN();
  const ticker = (state.currentTicker || 'DASH').toUpperCase();

  const html = `
    <div style="font-size:11.5px;color:var(--mut);margin-bottom:12px;line-height:1.5;">
      ${en
        ? `Historical simulation for <b style="color:var(--hi)">${ticker}</b> using real exchange fees & slippage (TradingCosts).`
        : `Прогон стратегии по истории <b style="color:var(--hi)">${ticker}</b> с учётом комиссий и проскальзывания (TradingCosts).`}
    </div>

    <div class="form-grid-2">
      <div class="form-row">
        <label class="form-lbl">${en ? 'Timeframe' : 'Таймфрейм'}</label>
        <select class="form-input" id="bt-tf">
          <option value="1h">1h (300 bars)</option>
          <option value="1d" selected>1d (300 bars)</option>
        </select>
      </div>
      <div class="form-row">
        <label class="form-lbl">${en ? 'Entry RSI <=' : 'Вход RSI <='}</label>
        <input class="form-input" type="number" id="bt-rsi" value="35" min="15" max="65">
      </div>
    </div>

    <div class="form-grid-2">
      <div class="form-row">
        <label class="form-lbl">Take Profit (%)</label>
        <input class="form-input" type="number" id="bt-tp" value="10" min="1" max="100" step="0.5">
      </div>
      <div class="form-row">
        <label class="form-lbl">Stop Loss (%)</label>
        <input class="form-input" type="number" id="bt-sl" value="5" min="1" max="50" step="0.5">
      </div>
    </div>

    <button class="btn-primary btn-mint" onclick="runBacktestUI()" style="margin-bottom:12px;">
      ▶ ${en ? 'Run Backtest' : 'Запустить бэктест'}
    </button>

    <div id="bt-results"></div>
  `;

  openSheet(`🧪 ${en ? 'Backtest' : 'Бэктест'} · ${ticker}`, html);
  void runBacktestUI();
}

export async function runBacktestUI(): Promise<void> {
  const box = document.getElementById('bt-results');
  if (!box) return;

  const en = isEN();
  const ticker = (state.currentTicker || 'DASH').toUpperCase();
  const tf = ((document.getElementById('bt-tf') as HTMLSelectElement | null)?.value || '1d') as '1h' | '1d';
  const rsiBuyBelow = parseFloat((document.getElementById('bt-rsi') as HTMLInputElement | null)?.value || '35');
  const takeProfitPct = parseFloat((document.getElementById('bt-tp') as HTMLInputElement | null)?.value || '10');
  const stopLossPct = parseFloat((document.getElementById('bt-sl') as HTMLInputElement | null)?.value || '5');

  box.innerHTML = `<div class="empty-msg" style="padding:16px 0;">⏳ ${en ? 'Loading candles...' : 'Загружаю свечи...'}</div>`;

  try {
    const { data, source } = await fetchCandlesWithSource(ticker, tf);
    const res = runBacktest(data, { rsiBuyBelow, takeProfitPct, stopLossPct });

    // SVG-график кривой капитала (Equity Curve)
    let curveSvg = '';
    if (res.equityCurve.length > 1) {
      const w = 320, h = 76, pad = 4;
      const mn = Math.min(...res.equityCurve);
      const mx = Math.max(...res.equityCurve);
      const rng = mx - mn || 1;
      const pts = res.equityCurve.map((v, i) => {
        const x = pad + (i / (res.equityCurve.length - 1)) * (w - pad * 2);
        const y = h - pad - ((v - mn) / rng) * (h - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' L ');
      const stroke = res.totalReturnPct >= 0 ? '#45e0a8' : '#ff6584';
      curveSvg = `
        <div style="background:rgba(0,0,0,.35);border:1px solid var(--border);border-radius:10px;padding:8px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--mut);margin-bottom:4px;">
            <span>Equity Curve (${res.candlesCount} bars · ${source})</span>
            <span style="color:${stroke}">$${res.finalCapital.toFixed(0)}</span>
          </div>
          <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:76px;display:block;">
            <path d="M ${pts}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>`;
    }

    const retColor = res.totalReturnPct >= 0 ? 'var(--mint)' : 'var(--coral)';
    const bhColor = res.buyAndHoldPct >= 0 ? 'var(--mint)' : 'var(--coral)';

    const tradesHtml = res.trades.length === 0
      ? `<div class="empty-msg" style="padding:10px 0;">${en ? 'No signals for these settings. Try raising RSI.' : 'Сделок не найдено. Попробуй поднять порог RSI.'}</div>`
      : res.trades.slice(-8).reverse().map(t => {
          const d = new Date(t.entryTime * 1000).toLocaleDateString();
          const c = t.pnlUsdt >= 0 ? 'var(--mint)' : 'var(--coral)';
          const tag = t.reason === 'TP' ? '✅ TP' : t.reason === 'SL' ? '🛑 SL' : '⏳ END';
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px dashed rgba(255,255,255,.06);font-family:'JetBrains Mono',monospace;font-size:11px;">
              <span style="color:var(--mut)">${d} · ${tag}</span>
              <span style="color:${c};font-weight:700">${t.pnlUsdt >= 0 ? '+' : ''}$${t.pnlUsdt.toFixed(1)} (${t.pnlPct >= 0 ? '+' : ''}${t.pnlPct.toFixed(1)}%)</span>
            </div>`;
        }).join('');

    box.innerHTML = `
      ${curveSvg}
      <div class="oracle-stats-grid" style="margin-bottom:12px;">
        <div class="oracle-stat-cell">
          <div class="oracle-stat-lbl">${en ? 'Net Return' : 'Доходность'}</div>
          <div class="oracle-stat-val" style="color:${retColor}">${res.totalReturnPct >= 0 ? '+' : ''}${res.totalReturnPct.toFixed(1)}%</div>
        </div>
        <div class="oracle-stat-cell">
          <div class="oracle-stat-lbl">Buy & Hold</div>
          <div class="oracle-stat-val" style="color:${bhColor}">${res.buyAndHoldPct >= 0 ? '+' : ''}${res.buyAndHoldPct.toFixed(1)}%</div>
        </div>
        <div class="oracle-stat-cell">
          <div class="oracle-stat-lbl">Win Rate</div>
          <div class="oracle-stat-val cyan">${res.winRate.toFixed(0)}%</div>
        </div>
        <div class="oracle-stat-cell">
          <div class="oracle-stat-lbl">Profit Factor</div>
          <div class="oracle-stat-val amber">${res.profitFactor.toFixed(2)}</div>
        </div>
        <div class="oracle-stat-cell">
          <div class="oracle-stat-lbl">Max DD</div>
          <div class="oracle-stat-val" style="color:var(--coral)">-${res.maxDrawdownPct.toFixed(1)}%</div>
        </div>
        <div class="oracle-stat-cell">
          <div class="oracle-stat-lbl">${en ? 'Trades / Fees' : 'Сделки / Ком.'}</div>
          <div class="oracle-stat-val" style="font-size:13px;">${res.trades.length} / $${res.totalFeesUsdt.toFixed(0)}</div>
        </div>
      </div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">
        ${en ? 'Recent trades' : 'Последние сделки'}
      </div>
      ${tradesHtml}
    `;
  } catch (e: any) {
    box.innerHTML = `<div class="empty-msg" style="color:var(--coral)">${tm('error')}: ${e?.message || e}</div>`;
  }
}

export const loadBTC = loadActiveCoinCard;

if (typeof window !== 'undefined') {
  Object.assign(window as any, {
    switchTab,
    switchHomeTab,
    setLanguage,
    applyStaticTranslations,
    loadActiveCoinCard,
    loadBTC,
    openSheet,
    closeSheet,
    enterDemoMode,
    exitDemoMode,
    renderDemoPlan,
    setDemoAmount,
    cancelDemoOrder,
    resetDemo,
    initRadarMenu,
    openBtcOutlook,
    closeBtcOutlook,
    openBacktestSheet,
    runBacktestUI,
  });

  setTimeout(initRadarMenu, 500);
}

// ═══ КРИПТО-НОВОСТИ (COINSTATS API + RSS + КАРТИНКИ + ССЫЛКИ) ═══
interface CryptoNewsItem {
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url: string;
  image?: string;
}

const COINSTATS_KEY_STORAGE = 'nebula_coinstats_api_key';
const COINSTATS_NEWS_CACHE_KEY = 'nebula_coinstats_news_cache_v1';

const FALLBACK_CRYPTO_NEWS: CryptoNewsItem[] = [
  {
    title: 'Ликвидность по крупным парам смещается к ключевым зонам поддержки и сопротивления',
    summary: 'Участники рынка отслеживают плотность лимитных заявок в стакане и динамику открытого интереса перед очередным импульсом.',
    source: 'NEBULA Feed',
    publishedAt: 'Сегодня',
    url: 'https://cointelegraph.com',
  },
  {
    title: 'Альткоины реагируют на изменение индекса доминирования BTC и потоки на споте',
    summary: 'При удержании ключевых уровней по биткоину часть капитала перераспределяется в ликвидные альткоины с повышенной волатильностью.',
    source: 'NEBULA Feed',
    publishedAt: 'Сегодня',
    url: 'https://coindesk.com',
  },
];

let _cryptoNewsList: CryptoNewsItem[] = [...FALLBACK_CRYPTO_NEWS];
let _cryptoNewsIdx = 0;
let _mobileToastTimer: any = null;
let _newsCycleTimer: any = null;
let _newsInitialized = false;

function getCoinStatsApiKey(): string {
  try {
    return (localStorage.getItem(COINSTATS_KEY_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function saveCoinStatsApiKey(): void {
  const input = document.getElementById('nebula-coinstats-key-input') as HTMLInputElement | null;
  const val = (input?.value || '').trim();
  try {
    if (val) {
      localStorage.setItem(COINSTATS_KEY_STORAGE, val);
      localStorage.removeItem(COINSTATS_NEWS_CACHE_KEY);
      toast('Ключ CoinStats сохранён', 'success', 1800);
    } else {
      localStorage.removeItem(COINSTATS_KEY_STORAGE);
      localStorage.removeItem(COINSTATS_NEWS_CACHE_KEY);
      toast('Ключ CoinStats очищен', 'info', 1800);
    }
  } catch { /* silent */ }

  void fetchFreeCryptoNews(true);
}

function parseRssXml(xmlText: string, fallbackSource: string): CryptoNewsItem[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'text/xml');
  const items = Array.from(doc.querySelectorAll('item, entry'));
  const parsed: CryptoNewsItem[] = [];

  for (const el of items.slice(0, 12)) {
    const title = el.querySelector('title')?.textContent?.trim() || '';
    const descRaw =
      el.querySelector('description')?.textContent ||
      el.querySelector('summary')?.textContent ||
      el.querySelector('content')?.textContent ||
      '';
    const summary = descRaw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const linkEl = el.querySelector('link');
    const url =
      linkEl?.textContent?.trim() ||
      linkEl?.getAttribute('href')?.trim() ||
      'https://cointelegraph.com';

    const enclosureUrl = el.querySelector('enclosure')?.getAttribute('url')?.trim();
    const mediaContentUrl = el.querySelector('content')?.getAttribute('url')?.trim();
    const imgMatch = descRaw.match(/<img[^>]+src=["']([^"']+)["']/i);
    const image = enclosureUrl || mediaContentUrl || imgMatch?.[1] || '';

    const pubRaw =
      el.querySelector('pubDate')?.textContent?.trim() ||
      el.querySelector('published')?.textContent?.trim() ||
      el.querySelector('updated')?.textContent?.trim() ||
      '';
    const dateObj = pubRaw ? new Date(pubRaw) : null;
    const publishedAt =
      dateObj && !Number.isNaN(dateObj.getTime())
        ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'Свежее';

    if (title) {
      parsed.push({
        title,
        summary: summary || 'Нажмите, чтобы открыть источник новости.',
        source: fallbackSource,
        publishedAt,
        url,
        image: /^https?:\/\//i.test(image) ? image : undefined,
      });
    }
  }

  return parsed;
}

const NEWS_TRANSLATE_CACHE_KEY = 'nebula_news_ru_cache_v1';

async function translateToRussian(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return '';
  // Если в тексте уже есть кириллица и почти нет латиницы — не трогаем
  const cyrCount = (clean.match(/[а-яё]/gi) || []).length;
  const latCount = (clean.match(/[a-z]/gi) || []).length;
  if (cyrCount > latCount) return clean;

  try {
    const cacheRaw = localStorage.getItem(NEWS_TRANSLATE_CACHE_KEY);
    const cacheObj = cacheRaw ? JSON.parse(cacheRaw) : {};
    if (typeof cacheObj[clean] === 'string' && cacheObj[clean]) {
      return cacheObj[clean];
    }

    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=${encodeURIComponent(clean)}`;
    const resp = await fetch(url);
    if (!resp.ok) return clean;
    const data = await resp.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((part: any) => part?.[0] || '').join('').trim()
      : '';

    if (translated) {
      cacheObj[clean] = translated;
      const keys = Object.keys(cacheObj);
      if (keys.length > 150) {
        keys.slice(0, keys.length - 150).forEach(k => delete cacheObj[k]);
      }
      localStorage.setItem(NEWS_TRANSLATE_CACHE_KEY, JSON.stringify(cacheObj));
      return translated;
    }
  } catch { /* silent */ }

  return clean;
}

async function localizeNewsItems(items: CryptoNewsItem[]): Promise<CryptoNewsItem[]> {
  if (isEN()) return items;
  const localized = await Promise.all(
    items.map(async (item) => {
      const trTitle = await translateToRussian(item.title);
      const rawSummary = item.summary === 'Нажмите, чтобы открыть полный текст на сайте источника.'
        ? ''
        : item.summary;
      const trSummary = rawSummary ? await translateToRussian(rawSummary) : '';
      return {
        ...item,
        title: trTitle || item.title,
        summary: trSummary || 'Нажмите «Открыть источник», чтобы прочитать полную публикацию на сайте издания.',
      };
    }),
  );
  return localized;
}

async function fetchCoinStatsNews(apiKey: string): Promise<CryptoNewsItem[]> {
  const resp = await fetch('https://openapiv1.coinstats.app/news?limit=20', {
    headers: {
      'X-API-KEY': apiKey,
      accept: 'application/json',
    },
  });
  if (!resp.ok) return [];
  const json = await resp.json();
  const rawList = Array.isArray(json?.result) ? json.result : Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];

  return rawList
    .map((n: any): CryptoNewsItem | null => {
      const title = String(n?.title || '').trim();
      if (!title) return null;
      const ts = typeof n?.feedDate === 'number' ? n.feedDate * (n.feedDate < 1e12 ? 1000 : 1) : Date.parse(n?.feedDate || n?.publishedAt || '');
      const publishedAt =
        ts && !Number.isNaN(ts)
          ? new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : 'Свежее';
      const imgUrl = String(n?.imgURL || n?.image || n?.thumb || '').trim();

      return {
        title,
        summary: String(n?.description || n?.summary || '').trim(),
        source: String(n?.source || 'CoinStats').trim(),
        publishedAt,
        url: String(n?.link || n?.url || 'https://coinstats.app').trim(),
        image: /^https?:\/\//i.test(imgUrl) ? imgUrl : undefined,
      };
    })
    .filter((x: CryptoNewsItem | null): x is CryptoNewsItem => x !== null);
}

export async function fetchFreeCryptoNews(force = false): Promise<void> {
  if (!force) {
    try {
      const cachedRaw = localStorage.getItem(COINSTATS_NEWS_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Array.isArray(cached.items) && cached.items.length && Date.now() - cached.ts < 5 * 60 * 1000) {
          _cryptoNewsList = cached.items;
          _cryptoNewsIdx = 0;
          updateNewsWidgets();
          return;
        }
      }
    } catch { /* silent */ }
  }

  const collected: CryptoNewsItem[] = [];
  const apiKey = getCoinStatsApiKey();

  if (apiKey) {
    try {
      const csItems = await fetchCoinStatsNews(apiKey);
      if (csItems.length) {
        collected.push(...csItems);
      }
    } catch { /* fallback to RSS */ }
  }

  if (collected.length === 0) {
    const feeds = [
      { url: 'https://cointelegraph.com/rss', source: 'Cointelegraph' },
      { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', source: 'CoinDesk' },
    ];

    for (const feed of feeds) {
      try {
        const resp = await fetch(feed.url, { cache: 'no-store' });
        if (!resp.ok) continue;
        const text = await resp.text();
        const items = parseRssXml(text, feed.source);
        if (items.length) {
          collected.push(...items);
        }
      } catch {
        // Источник может быть недоступен или заблокирован CORS — идём дальше
      }
    }
  }

  if (collected.length > 0) {
    const prepared = await localizeNewsItems(collected.slice(0, 20));
    _cryptoNewsList = prepared;
    _cryptoNewsIdx = 0;
    try {
      localStorage.setItem(COINSTATS_NEWS_CACHE_KEY, JSON.stringify({ items: _cryptoNewsList, ts: Date.now() }));
    } catch { /* silent */ }
  } else {
    _cryptoNewsList = await localizeNewsItems([...FALLBACK_CRYPTO_NEWS]);
  }

  updateNewsWidgets();
}

export function openNewsArticleWindow(index?: number): void {
  const idx = typeof index === 'number' ? index : _cryptoNewsIdx;
  const item = _cryptoNewsList[idx] || _cryptoNewsList[0];
  if (!item) return;

  const safeUrl = /^https?:\/\//i.test(item.url) ? item.url : 'https://cointelegraph.com';
  const coverHtml = item.image
    ? `<img src="${item.image}" alt="${item.title.replace(/"/g, '&quot;')}" class="nebula-news-cover" onerror="this.style.display='none'">`
    : `<div style="padding:14px;border-radius:10px;background:var(--skin-surface);border:1px dashed var(--skin-border);font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--mut);text-align:center;">NEBULA MARKET FEED · ${item.source}</div>`;

  const html = `
    <div class="nebula-news-article-box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--mut);">
        <span class="nebula-news-pill">${item.source}</span>
        <span>${item.publishedAt}</span>
      </div>
      ${coverHtml}
      <div style="font-family:'Space Grotesk',sans-serif;font-size:18px;font-weight:700;line-height:1.35;color:#fff;">
        ${item.title}
      </div>
      <div style="font-size:13px;line-height:1.65;color:#e4e4e7;">
        ${item.summary}
      </div>
      <div style="padding:10px 12px;border-radius:8px;background:var(--skin-surface);border:1px solid var(--skin-border);font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--mut);word-break:break-all;">
        Источник: <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);">${safeUrl}</a>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
        <button type="button" class="btn-primary" style="margin-top:0;" onclick="openNewsListWindow()">← Все новости</button>
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-mint" style="text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center;margin-top:0;">
          Открыть ↗
        </a>
      </div>
    </div>
  `;

  openSheet('📰 Крипто-новости', html);
}

export function openNewsListWindow(): void {
  const currentKey = getCoinStatsApiKey();
  const keyPanelHtml = `
    <div style="padding:12px;border-radius:10px;background:var(--skin-bg);border:1px solid var(--skin-border);margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--mut);margin-bottom:8px;">
        <span>COINSTATS API KEY ${currentKey ? '(АКТИВЕН)' : '(НЕ ЗАДАН)'}</span>
        <button type="button" class="nebula-help-pill" style="margin-top:0;" onclick="fetchFreeCryptoNews(true)">↻ Обновить</button>
      </div>
      <div class="nebula-news-key-bar" style="margin-bottom:0;">
        <input type="password" id="nebula-coinstats-key-input" class="nebula-news-key-input" value="${currentKey}" placeholder="Вставь ключ CoinStats API">
        <button type="button" class="btn-primary btn-mint" style="width:auto;margin-top:0;padding:9px 14px;" onclick="saveCoinStatsApiKey()">Сохранить</button>
      </div>
    </div>
  `;

  const listHtml = _cryptoNewsList
    .map(
      (n, i) => `
      <div onclick="openNewsArticleWindow(${i})" class="nebula-news-card">
        ${n.image ? `<img src="${n.image}" alt="" style="width:58px;height:58px;object-fit:cover;border-radius:8px;flex-shrink:0;" onerror="this.style.display='none'">` : `<div style="width:42px;height:42px;border-radius:8px;background:var(--skin-surface);border:1px solid var(--skin-border);display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;color:var(--mint);flex-shrink:0;">#${i + 1}</div>`}
        <div style="min-width:0;flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--mut);margin-bottom:5px;">
            <span style="color:var(--mint);font-weight:700;">${n.source}</span>
            <span>${n.publishedAt}</span>
          </div>
          <div style="font-size:13px;font-weight:600;line-height:1.4;color:#fff;">${n.title}</div>
        </div>
      </div>
    `,
    )
    .join('');

  openSheet('📰 Свежие новости крипторынка', `<div>${keyPanelHtml}${listHtml}</div>`);
}

function showMobileNewsToast(item: CryptoNewsItem, index: number): void {
  if (window.innerWidth >= 1024) return;

  let toastEl = document.getElementById('nebula-mobile-news-toast') as HTMLElement | null;
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'nebula-mobile-news-toast';
    toastEl.className = 'nebula-mobile-news-toast';
    toastEl.innerHTML = `
      <span class="nebula-mobile-news-badge">NEWS</span>
      <div class="nebula-mobile-news-body">
        <div class="nebula-mobile-news-title" id="nebula-mobile-news-title"></div>
        <div class="nebula-mobile-news-meta" id="nebula-mobile-news-meta"></div>
      </div>
    `;
    document.body.appendChild(toastEl);
  }

  const titleEl = document.getElementById('nebula-mobile-news-title');
  const metaEl = document.getElementById('nebula-mobile-news-meta');
  if (titleEl) titleEl.textContent = item.title;
  if (metaEl) metaEl.textContent = `${item.source} · ${item.publishedAt} · Нажми, чтобы открыть`;

  toastEl.onclick = () => {
    toastEl?.classList.remove('visible');
    openNewsArticleWindow(index);
  };

  toastEl.classList.add('visible');
  if (_mobileToastTimer) clearTimeout(_mobileToastTimer);
  _mobileToastTimer = setTimeout(() => {
    toastEl?.classList.remove('visible');
  }, 6500);
}

function updateNewsWidgets(): void {
  const item = _cryptoNewsList[_cryptoNewsIdx] || _cryptoNewsList[0];
  if (!item) return;

  const pcText = document.getElementById('nebula-news-pc-text');
  if (pcText) {
    pcText.textContent = `${item.source}: ${item.title}`;
  }

  showMobileNewsToast(item, _cryptoNewsIdx);
}

export function initCryptoNewsFeed(): void {
  if (_newsInitialized) return;
  _newsInitialized = true;

  const pcBox = document.getElementById('nebula-news-pc');
  if (pcBox) {
    pcBox.addEventListener('click', () => {
      openNewsListWindow();
    });
  }

  updateNewsWidgets();
  void fetchFreeCryptoNews();

  _newsCycleTimer = setInterval(() => {
    if (!_cryptoNewsList.length) return;
    _cryptoNewsIdx = (_cryptoNewsIdx + 1) % _cryptoNewsList.length;
    updateNewsWidgets();
  }, 12000);

  setInterval(() => {
    void fetchFreeCryptoNews();
  }, 5 * 60 * 1000);
}

if (typeof window !== 'undefined') {
  Object.assign(window as any, {
    fetchFreeCryptoNews,
    openNewsArticleWindow,
    openNewsListWindow,
    initCryptoNewsFeed,
    saveCoinStatsApiKey,
  });

  setTimeout(initCryptoNewsFeed, 600);
}