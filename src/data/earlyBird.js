import { supabase } from '../lib/supabaseClient.js';

export const EARLY_BIRD_CONFIG = {
  tiers: [
    { percent: 30, rate: 0.30, label: 'SUPER EARLY BIRD', validRange: '7–13 Dec 2026', promoCode: 'EARLYBIRD30' },
    { percent: 25, rate: 0.25, label: 'EARLY BIRD', validRange: '14–20 Dec 2026', promoCode: 'EARLYBIRD25' },
  ],
  terms: 'Replaces package discount.',
};

const STORAGE_KEY_ADMIN_ENABLED = 'ms_early_bird_admin_enabled';
const STORAGE_KEY_PREVIEW_ENABLED = 'ms_early_bird_preview_enabled';

export function getActiveOfferTier(date = new Date()) {
  const d = new Date(date);
  if (d.getFullYear() !== 2026 || d.getMonth() !== 11) return null;
  if (d.getDate() >= 7 && d.getDate() <= 13) return EARLY_BIRD_CONFIG.tiers[0];
  if (d.getDate() >= 14 && d.getDate() <= 20) return EARLY_BIRD_CONFIG.tiers[1];
  return null;
}

export function isEarlyBirdAdminEnabled() {
  if (typeof window === 'undefined') return true;
  try { return localStorage.getItem(STORAGE_KEY_ADMIN_ENABLED) !== 'false'; } catch { return true; }
}

export function isEarlyBirdPreviewEnabled() {
  if (typeof window === 'undefined') return false;
  try { return localStorage.getItem(STORAGE_KEY_PREVIEW_ENABLED) === 'true'; } catch { return false; }
}

export function setEarlyBirdPreviewEnabled(enabled) {
  const boolVal = Boolean(enabled);
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(STORAGE_KEY_PREVIEW_ENABLED, boolVal ? 'true' : 'false'); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('ms-offer-mode-changed', { detail: { preview: boolVal } }));
  }
  return boolVal;
}

export function getOfferDateStatus() {
  const tier = getActiveOfferTier();
  const preview = isEarlyBirdPreviewEnabled();
  const now = new Date();
  const upcomingTier = !tier && now.getFullYear() === 2026 && now.getMonth() === 11 && now.getDate() >= 5 && now.getDate() <= 6
    ? EARLY_BIRD_CONFIG.tiers[0]
    : null;
  const activeTier = tier || (preview ? EARLY_BIRD_CONFIG.tiers[0] : null);
  const active = isEarlyBirdAdminEnabled() && Boolean(activeTier);
  const upcoming = isEarlyBirdAdminEnabled() && !active && Boolean(upcomingTier);
  const displayTier = activeTier || (upcoming ? upcomingTier : null);
  return {
    status: active ? 'active' : upcoming ? 'upcoming' : 'hidden',
    label: active ? `${activeTier.label} ${activeTier.percent}%` : upcoming ? `${upcomingTier.label} ${upcomingTier.percent}%` : 'Offer Inactive',
    active,
    visible: active || upcoming,
    tier: displayTier,
    preview,
    message: active ? `${activeTier.percent}% Early Bird Active` : upcoming ? `${upcomingTier.percent}% Early Bird starts ${upcomingTier.validRange}` : 'Early Bird offer is not currently active',
  };
}

export async function setEarlyBirdAdminEnabled(enabled, userEmail = 'admin') {
  const boolVal = Boolean(enabled);
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(STORAGE_KEY_ADMIN_ENABLED, boolVal ? 'true' : 'false'); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('ms-offer-mode-changed', { detail: { enabled: boolVal } }));
  }
  if (supabase) {
    try { await supabase.from('site_settings').upsert({ key: 'early_bird_offer', value: { enabled: boolVal }, updated_at: new Date().toISOString(), updated_by: userEmail }, { onConflict: 'key' }); } catch { /* local setting remains authoritative offline */ }
  }
  return boolVal;
}

export async function fetchEarlyBirdAdminSetting() { return isEarlyBirdAdminEnabled(); }
