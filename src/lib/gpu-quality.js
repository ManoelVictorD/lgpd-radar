// Qualidade adaptativa por GPU medida (A169): tier, degradacao, fallback sem WebGL.
const ORDEM = ['sem-webgl', 'baixo', 'medio', 'alto'];
const FRACA = /swiftshader|llvmpipe|software|basic render|mali-[gt]?[0-4][0-9]*\b|adreno[^0-9]*[1-4][0-9]{2}\b|powervr sgx|hd graphics (2000|3000|4000)/i;
const FORTE = /apple m[1-9]|rtx|radeon rx|gtx 1[6-9]|intel arc|adreno[^0-9]*[7-9][0-9]{2}/i;
export function classificaGpuTier(s) {
  if (!s.webgl) return 'sem-webgl';
  if (FRACA.test(s.renderer ?? '') || s.frameTimeMedioMs >= 34 || s.memoriaGb <= 2 || s.nucleos <= 2) return 'baixo';
  if (s.frameTimeMedioMs >= 21) return 'medio';
  return FORTE.test(s.renderer ?? '') && (s.memoriaGb ?? 8) > 4 ? 'alto' : 'medio';
}
export function perfilQualidadeAdaptativa(tier) {
  const n = ORDEM.indexOf(tier);
  return {
    tier, pixelRatioMax: [1, 1, 1.5, 2][n], antialias: n >= 2, sombras: n >= 2,
    fracaoParticulas: [0, 0.25, 0.55, 1][n], segmentos: [0, 16, 32, 48][n], rotacaoAutomatica: n >= 2,
  };
}
export const pixelRatioDoTier = (p, a) => Math.min(p.pixelRatioMax, a > 0 ? a : 1);
export const particulasDoTier = (b, p) => b <= 0 || !p.fracaoParticulas ? 0 : Math.max(1, Math.round(b * p.fracaoParticulas));
export function ajustaTierPorFrameTime(tier, tempos) {
  if (tier === 'sem-webgl' || tempos.length < 30) return tier;
  const media = tempos.reduce((a, ms) => a + ms, 0) / tempos.length, n = ORDEM.indexOf(tier);
  if (media > 24 && n > 1) return ORDEM[n - 1];
  return media < 12 && n < 3 ? ORDEM[n + 1] : tier;
}
export class MonitorQualidadeAdaptativa {
  constructor(tier, aoTrocar) { this.tier = tier; this.aoTrocar = aoTrocar; this.amostras = []; }
  registrarFrame(ms) {
    if (!(ms > 0) || ms > 250 || this.amostras.push(ms) < 45) return;
    const novo = ajustaTierPorFrameTime(this.tier, this.amostras);
    this.amostras = [];
    if (novo !== this.tier) { this.tier = novo; this.aoTrocar(novo); }
  }
}
export function sondaSinaisGpu(doc = document, nav = navigator) {
  const n = /** @type {any} */ (nav);
  const base = { webgl: false, memoriaGb: n.deviceMemory, nucleos: n.hardwareConcurrency, movel: n.userAgentData?.mobile ?? /mobile|android|iphone/i.test(n.userAgent ?? '') };
  try {
    const gl = doc.createElement('canvas').getContext('webgl2') ?? doc.createElement('canvas').getContext('webgl');
    if (!gl) return base;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext?.();
    return { ...base, webgl: true, renderer };
  } catch { return base; }
}
