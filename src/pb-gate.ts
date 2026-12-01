import { checkLocalProStatus, getHardwareId } from './pro';

const PB_URL = 'http://147.45.71.123:8090';
export const APP_VERSION = '2.0.60';

const PB_TOKEN_KEY = 'nebula_pb_token';
const PB_USER_KEY = 'nebula_pb_user';
const PRO_TOKEN_KEY = 'nebulaProToken';

function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

async function getPublicIp(): Promise<string> {
  try {
    const r = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return '';
    const d = await r.json();
    return d.ip || '';
  } catch {
    return '';
  }
}

function isProExpiryValid(proExpires: unknown): boolean {
  if (!proExpires) return false;
  const s = String(proExpires).trim().toLowerCase();
  if (!s || s === 'n/a' || s === 'expired' || s === 'false' || s === '0') return false;
  if (s === 'lifetime' || s === 'forever') return true;
  const num = Number(s);
  if (!Number.isNaN(num) && num > 0) {
    return num > Date.now();
  }
  const ts = Date.parse(String(proExpires));
  return !Number.isNaN(ts) && ts > Date.now();
}

function reconcileProWithUserRecord(user: any): void {
  const localPro = checkLocalProStatus();
  const hasExplicitPbFlag = typeof user?.pro_active === 'boolean';
  const pbProActive = !!user?.pro_active && isProExpiryValid(user?.pro_expires);

  // Если в PocketBase PRO явно выключен (pro_active === false) — снимаем и локальный токен
  if (hasExplicitPbFlag && !user.pro_active) {
    if (localPro.active) {
      try {
        localStorage.removeItem(PRO_TOKEN_KEY);
      } catch { /* silent */ }
    }
    if (typeof user?.avatar_id === 'string' && user.avatar_id.startsWith('pro_')) {
      void setPbAvatarId('std_01');
    }
    return;
  }

  // Если в PocketBase был включён pro_active, но срок истёк — гасим в обоих местах
  if (user?.pro_active && !pbProActive) {
    try {
      localStorage.removeItem(PRO_TOKEN_KEY);
    } catch { /* silent */ }
    void syncPbProStatus(false, '');
    return;
  }

  // Если в PocketBase PRO активен — синхронизируем в локальный кэш
  if (!localPro.active && pbProActive) {
    const expStr = String(user.pro_expires).trim().toLowerCase();
    const expiresAt = (expStr === 'lifetime' || expStr === 'forever')
      ? 0
      : (Date.parse(String(user.pro_expires)) || Number(user.pro_expires) || 0);
    try {
      localStorage.setItem(PRO_TOKEN_KEY, JSON.stringify({
        type: expiresAt === 0 ? 'lifetime' : 'synced',
        expires_at: expiresAt,
        hwid: getHardwareId(),
      }));
    } catch { /* silent */ }
  }
}

function showBlockingScreen(title: string, message: string, buttonText?: string, buttonUrl?: string): void {
  const existing = document.getElementById('pb-gate-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'pb-gate-overlay';
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:999999;background:#050811;color:#eef3ff;
    display:flex;align-items:center;justify-content:center;padding:24px;
    font-family:'Inter',sans-serif;text-align:center;
  `;
  overlay.innerHTML = `
    <div style="max-width:420px;width:100%;background:#101a30;border:1px solid rgba(94,203,255,.3);border-radius:16px;padding:28px;">
      <h2 style="margin:0 0 12px;font-size:20px;color:#ff6584;">${title}</h2>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#c4cdde;">${message}</p>
      ${buttonText && buttonUrl ? `<a href="${buttonUrl}" target="_blank" rel="noopener" style="display:inline-block;padding:12px 20px;background:#45e0a8;color:#050811;font-weight:700;border-radius:10px;text-decoration:none;">${buttonText}</a>` : ''}
    </div>
  `;
  document.body.appendChild(overlay);
}

async function checkAppUpdate(): Promise<boolean> {
  try {
    const r = await fetch(`${PB_URL}/api/collections/app_config/records?perPage=1`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) return true;
    const data = await r.json();
    const cfg = data?.items?.[0];
    if (!cfg) return true;

    const minVer = String(cfg.min_version || '1.0.0');
    const latestVer = String(cfg.latest_version || APP_VERSION);
    const force = !!cfg.force_update;
    const url = String(cfg.download_url || 'https://github.com/NEBULA-SAE');
    const notes = String(cfg.release_notes || '');

    if (force && compareSemver(APP_VERSION, minVer) < 0) {
      showBlockingScreen(
        `Требуется обновление до v${latestVer}`,
        `Ваша версия (${APP_VERSION}) устарела. Минимально поддерживаемая версия: ${minVer}.<br><br>${notes}`,
        'Скачать обновление',
        url
      );
      return false;
    }
  } catch (e) {
    console.warn('[pb-gate] update check skipped:', e);
  }
  return true;
}

async function isDeviceBanned(token: string, hwid: string): Promise<{ banned: boolean; reason: string }> {
  try {
    const filter = encodeURIComponent(`device_id="${hwid}" && banned=true`);
    const res = await fetch(`${PB_URL}/api/collections/users/records?filter=${filter}&perPage=1`, {
      headers: { 'Authorization': token },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { banned: false, reason: '' };
    const data = await res.json();
    const bannedRec = data?.items?.[0];
    if (bannedRec) {
      return {
        banned: true,
        reason: String(bannedRec.ban_reason || 'Устройство заблокировано администратором.'),
      };
    }
  } catch { /* silent */ }
  return { banned: false, reason: '' };
}

async function syncUserTelemetry(token: string, userId: string): Promise<{ banned: boolean; reason: string }> {
  const ip = await getPublicIp();
  const hwid = getHardwareId();

  const patchRes = await fetch(`${PB_URL}/api/collections/users/records/${userId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token,
    },
    body: JSON.stringify({
      device_id: hwid,
      last_version: APP_VERSION,
      ...(ip ? { last_ip: ip } : {}),
    }),
    signal: AbortSignal.timeout(6000),
  });

  if (!patchRes.ok) {
    throw new Error('Session expired');
  }
  const user = await patchRes.json();
  localStorage.setItem(PB_USER_KEY, JSON.stringify(user));
  reconcileProWithUserRecord(user);

  if (user.banned) {
    return {
      banned: true,
      reason: String(user.ban_reason || 'Доступ ограничен администратором.'),
    };
  }

  return await isDeviceBanned(token, hwid);
}

function promptAccountAuth(): Promise<void> {
  return new Promise((resolve) => {
    let mode: 'login' | 'register' = 'login';
    const overlay = document.createElement('div');
    overlay.id = 'pb-auth-overlay';
    overlay.style.cssText = `
      position:fixed;inset:0;z-index:999998;background:rgba(5,8,17,.96);color:#eef3ff;
      display:flex;align-items:center;justify-content:center;padding:20px;font-family:'Inter',sans-serif;
    `;

    const render = () => {
      overlay.innerHTML = `
        <div style="max-width:380px;width:100%;background:#101a30;border:1px solid rgba(94,203,255,.3);border-radius:16px;padding:24px;">
          <h3 style="margin:0 0 6px;font-size:18px;">${mode === 'login' ? 'Вход в аккаунт NEBULA' : 'Регистрация в NEBULA'}</h3>
          <p style="margin:0 0 16px;font-size:12px;color:#7a8aa8;">Авторизация на сервере для доступа к терминалу</p>
          <input id="pb-email" type="email" placeholder="Email" style="width:100%;padding:10px;margin-bottom:10px;border-radius:8px;border:1px solid #1f2b45;background:#0a1020;color:#fff;box-sizing:border-box;" />
          <input id="pb-pass" type="password" placeholder="Пароль (минимум 8 символов)" style="width:100%;padding:10px;margin-bottom:12px;border-radius:8px;border:1px solid #1f2b45;background:#0a1020;color:#fff;box-sizing:border-box;" />
          <div id="pb-err" style="color:#ff6584;font-size:12px;margin-bottom:10px;display:none;"></div>
          <button id="pb-submit" style="width:100%;padding:11px;border:none;border-radius:8px;background:#45e0a8;color:#050811;font-weight:700;cursor:pointer;">
            ${mode === 'login' ? 'Войти' : 'Создать аккаунт'}
          </button>
          <div style="margin-top:12px;text-align:center;font-size:12px;color:#5ecbff;cursor:pointer;" id="pb-toggle">
            ${mode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
          </div>
        </div>
      `;

      overlay.querySelector('#pb-toggle')?.addEventListener('click', () => {
        mode = mode === 'login' ? 'register' : 'login';
        render();
      });

      overlay.querySelector('#pb-submit')?.addEventListener('click', async () => {
        const email = (overlay.querySelector('#pb-email') as HTMLInputElement).value.trim();
        const password = (overlay.querySelector('#pb-pass') as HTMLInputElement).value;
        const errEl = overlay.querySelector('#pb-err') as HTMLElement;
        const btn = overlay.querySelector('#pb-submit') as HTMLButtonElement;

        if (!email || password.length < 8) {
          errEl.textContent = 'Введите корректный email и пароль от 8 символов';
          errEl.style.display = 'block';
          return;
        }

        btn.disabled = true;
        errEl.style.display = 'none';

        try {
          if (mode === 'register') {
            const regRes = await fetch(`${PB_URL}/api/collections/users/records`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email,
                password,
                passwordConfirm: password,
                avatar_id: 'std_01',
                pro_active: false,
                pro_expires: '',
                device_id: getHardwareId(),
                last_version: APP_VERSION,
              }),
            });
            const regData = await regRes.json();
            if (!regRes.ok) throw new Error(regData?.message || 'Ошибка регистрации');
          }

          const authRes = await fetch(`${PB_URL}/api/collections/users/auth-with-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identity: email, password }),
          });
          const authData = await authRes.json();
          if (!authRes.ok) throw new Error(authData?.message || 'Неверный email или пароль');

          localStorage.setItem(PB_TOKEN_KEY, authData.token);
          localStorage.setItem(PB_USER_KEY, JSON.stringify(authData.record));

          const status = await syncUserTelemetry(authData.token, authData.record.id);
          if (status.banned) {
            localStorage.removeItem(PB_TOKEN_KEY);
            overlay.remove();
            showBlockingScreen('Аккаунт заблокирован', `Причина: ${status.reason}`);
            return;
          }

          overlay.remove();
          resolve();
        } catch (e: any) {
          errEl.textContent = e?.message || 'Ошибка подключения к серверу';
          errEl.style.display = 'block';
          btn.disabled = false;
        }
      });
    };

    render();
    document.body.appendChild(overlay);
  });
}

export async function runPocketBaseGate(): Promise<boolean> {
  const canRun = await checkAppUpdate();
  if (!canRun) return false;

  const savedToken = localStorage.getItem(PB_TOKEN_KEY);
  const savedUserRaw = localStorage.getItem(PB_USER_KEY);

  if (savedToken && savedUserRaw) {
    try {
      const savedUser = JSON.parse(savedUserRaw);
      const status = await syncUserTelemetry(savedToken, savedUser.id);
      if (status.banned) {
        localStorage.removeItem(PB_TOKEN_KEY);
        showBlockingScreen('Аккаунт заблокирован', `Причина: ${status.reason}`);
        return false;
      }
      return true;
    } catch {
      localStorage.removeItem(PB_TOKEN_KEY);
    }
  }

  await promptAccountAuth();
  return true;
}

export function getPbAccountInfo(): {
  email: string;
  hwid: string;
  loggedIn: boolean;
  avatarId: string;
  proActive: boolean;
  proExpires: string;
} {
  try {
    const raw = localStorage.getItem(PB_USER_KEY);
    const token = localStorage.getItem(PB_TOKEN_KEY);
    const user = raw ? JSON.parse(raw) : null;
    const pbProValid = !!user?.pro_active && isProExpiryValid(user?.pro_expires);
    const localProValid = !!checkLocalProStatus().active;
    return {
      email: user?.email || '',
      hwid: getHardwareId(),
      loggedIn: !!(token && user?.email),
      avatarId: String(user?.avatar_id || 'std_01'),
      proActive: pbProValid || localProValid,
      proExpires: String(user?.pro_expires || ''),
    };
  } catch {
    return {
      email: '',
      hwid: getHardwareId(),
      loggedIn: false,
      avatarId: 'std_01',
      proActive: false,
      proExpires: '',
    };
  }
}

export async function setPbAvatarId(avatarId: string): Promise<{ ok: boolean; error?: string }> {
  const token = localStorage.getItem(PB_TOKEN_KEY);
  const raw = localStorage.getItem(PB_USER_KEY);
  if (!token || !raw) {
    return { ok: false, error: 'Не выполнен вход в аккаунт' };
  }

  try {
    const currentUser = JSON.parse(raw);
    localStorage.setItem(PB_USER_KEY, JSON.stringify({ ...currentUser, avatar_id: avatarId }));

    const res = await fetch(`${PB_URL}/api/collections/users/records/${currentUser.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
      body: JSON.stringify({ avatar_id: avatarId }),
      signal: AbortSignal.timeout(10000),
    });

    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data?.message || `HTTP ${res.status}` };
    }
    localStorage.setItem(PB_USER_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Ошибка сохранения аватара' };
  }
}

export async function syncPbProStatus(proActive: boolean, proExpires: string): Promise<void> {
  const token = localStorage.getItem(PB_TOKEN_KEY);
  const raw = localStorage.getItem(PB_USER_KEY);
  if (!token || !raw) return;

  try {
    const currentUser = JSON.parse(raw);
    localStorage.setItem(PB_USER_KEY, JSON.stringify({
      ...currentUser,
      pro_active: proActive,
      pro_expires: proExpires,
    }));

    const res = await fetch(`${PB_URL}/api/collections/users/records/${currentUser.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
      body: JSON.stringify({
        pro_active: proActive,
        pro_expires: proExpires,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const updated = await res.json();
      localStorage.setItem(PB_USER_KEY, JSON.stringify(updated));
    }
  } catch { /* silent */ }
}

export function logoutPbAccount(): void {
  localStorage.removeItem(PB_TOKEN_KEY);
  localStorage.removeItem(PB_USER_KEY);
}