/**
 * LGPD Radar — galáxia 3D de risco (Three.js) + painéis (ECharts).
 * Dados: cenário sintético em /data/scenario.json (100% fictício).
 * A lógica de risco vive em src/lib/risk.js e é testada; aqui fica a
 * apresentação (cena 3D, painéis, lista ranqueada, tabelas).
 */
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as echarts from 'echarts';
import { computeLayout } from './lib/force3d.js';
import { validateScenario } from './lib/data.js';
import {
  countFindingsByNode,
  findingsByArticle,
  rankFindings,
  riskDistribution,
  riskSummary,
  severityForRisk,
} from './lib/risk.js';
import { MonitorQualidadeAdaptativa, classificaGpuTier, particulasDoTier, perfilQualidadeAdaptativa, pixelRatioDoTier, sondaSinaisGpu } from './lib/gpu-quality.js';
import './styles.css';

// Frame-buster (A7): CSP via meta nao leva frame-ancestors (A39).
if (window.top !== window.self) {
  try {
    window.top.location = window.self.location.href;
  } catch {
    document.documentElement.textContent = '';
  }
}

const SCENARIO_URL = './data/scenario.json';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

let scenario = null;
let selectedId = null;
let autoRotate = !prefersReducedMotion;
let showOnlyHigh = false;
let categoryFilter = '';
let nodeMeshes = new Map();
let flowDots = null;
let flowState = [];

main();

async function main() {
  try {
    const response = await fetch(SCENARIO_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    scenario = await response.json();
  } catch (error) {
    $('resumo').removeAttribute('aria-busy');
    $('resumo-texto').textContent = `Erro ao carregar o cenário (${error.message}). Verifique se o site está sendo servido por HTTP e recarregue a página.`;
    return;
  }

  const errors = validateScenario(scenario);
  $('resumo').removeAttribute('aria-busy');
  if (errors.length) {
    // A39: erro so na UI, console silencioso.
    $('resumo-texto').textContent =
      errors.length > 1
        ? `Cenário inválido: ${errors[0]} (+${errors.length - 1} erro(s) de validação)`
        : `Cenário inválido: ${errors[0]}`;
    return;
  }

  renderSummary();
  renderFilters();
  renderRanking();
  renderTables();
  renderCharts();
  initGalaxy();
  startLiveFeed();
  wireControls();
}

function renderSummary() {
  const { nodes, findings } = scenario;
  const summary = riskSummary(nodes, findings);
  const valor = $('resumo-valor');
  valor.textContent = `${summary.overall}/100 — ${summary.band}`;
  valor.style.color = summary.color;
  $('resumo-texto').textContent = summary.headline;
  $('kpi-sistemas').textContent = String(nodes.length);
  $('kpi-fluxos').textContent = String(scenario.edges.length);
  $('kpi-achados').textContent = String(findings.length);
  $('kpi-criticos').textContent = String(summary.criticalNodes);
  $('kpi-artigos').textContent = String(Object.keys(findingsByArticle(findings)).length);
}

function renderFilters() {
  const select = $('filtro-categoria');
  const categories = [...new Set(scenario.nodes.map((n) => n.category))].sort();
  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  }
}

function nodeById(id) {
  return scenario.nodes.find((n) => n.id === id);
}

function findingsForNode(id) {
  return rankFindings(scenario.findings.filter((f) => f.nodeId === id));
}

function renderRanking() {
  const list = $('ranking');
  list.replaceChildren();
  const ranked = rankFindings(scenario.findings);
  ranked.forEach((finding, index) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-current', finding.nodeId === selectedId ? 'true' : 'false');
    button.addEventListener('click', () => selectNode(finding.nodeId, { scrollToGalaxy: true }));

    const pos = el('span', 'pos', `${index + 1}.`);
    const middle = el('span');
    const title = el('span', 'titulo', finding.title);
    const badge = el('span', `badge ${finding.severity}`, finding.severity === 'critical' ? 'Crítico' : finding.severity === 'high' ? 'Alto' : finding.severity === 'medium' ? 'Médio' : 'Baixo');
    title.appendChild(badge);
    const meta = el('div', 'meta', `${nodeById(finding.nodeId)?.label ?? finding.nodeId} · ${finding.article}`);
    middle.append(title, meta);
    const points = el('span', 'pontos', `${finding.priority} pts`);
    button.append(pos, middle, points);
    li.appendChild(button);
    list.appendChild(li);
  });
}

function renderTables() {
  const tbodySystems = document.querySelector('#tabela-sistemas tbody');
  tbodySystems.replaceChildren();
  const sorted = [...scenario.nodes].sort((a, b) => b.risk - a.risk);
  for (const node of sorted) {
    const tr = document.createElement('tr');
    const band = severityForRisk(node.risk);
    for (const value of [
      node.label,
      node.category,
      node.owner,
      String(node.risk),
      band.label,
      node.personalData.join(', '),
    ]) {
      tr.appendChild(el('td', null, value));
    }
    tbodySystems.appendChild(tr);
  }

  const tbodyFindings = document.querySelector('#tabela-achados tbody');
  tbodyFindings.replaceChildren();
  rankFindings(scenario.findings).forEach((finding, index) => {
    const tr = document.createElement('tr');
    const band = { critical: 'Crítico', high: 'Alto', medium: 'Médio', low: 'Baixo' }[finding.severity];
    for (const value of [
      String(index + 1),
      finding.title,
      nodeById(finding.nodeId)?.label ?? finding.nodeId,
      finding.article,
      band,
      finding.action,
    ]) {
      tr.appendChild(el('td', null, value));
    }
    tbodyFindings.appendChild(tr);
  });
}

function renderCharts() {
  const dist = riskDistribution(scenario.nodes);
  const distChart = echarts.init($('grafico-distribuicao'));
  distChart.setOption({
    backgroundColor: 'transparent',
    textStyle: { color: '#F5F3FF', fontFamily: 'Inter, sans-serif' },
    title: { text: 'Sistemas por faixa de risco', textStyle: { color: '#F5F3FF', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['Baixo', 'Médio', 'Alto', 'Crítico'] },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'bar',
      data: [
        { value: dist.low, itemStyle: { color: '#A78BFA' } },
        { value: dist.medium, itemStyle: { color: '#E879F9' } },
        { value: dist.high, itemStyle: { color: '#C026D3' } },
        { value: dist.critical, itemStyle: { color: '#E11D48' } },
      ],
      label: { show: true, position: 'top', color: '#F5F3FF' },
    }],
  });

  const byArticle = findingsByArticle(scenario.findings);
  const articles = Object.entries(byArticle).sort((a, b) => b[1] - a[1]);
  const artChart = echarts.init($('grafico-artigos'));
  artChart.setOption({
    backgroundColor: 'transparent',
    textStyle: { color: '#F5F3FF', fontFamily: 'Inter, sans-serif' },
    title: { text: 'Achados por artigo da LGPD', textStyle: { color: '#F5F3FF', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: articles.map(([a]) => a) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{ type: 'bar', data: articles.map(([, v]) => v), itemStyle: { color: '#8B5CF6' }, label: { show: true, position: 'top', color: '#F5F3FF' } }],
  });

  window.addEventListener('resize', () => {
    distChart.resize();
    artChart.resize();
  });
}

// Galáxia 3D

let renderer;
let scene;
let camera;
let controls;
let timer;
let galaxyGroup;

function makeLabelSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(30, 27, 75, 0.82)';
  ctx.beginPath();
  ctx.roundRect(6, 14, 500, 68, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#F5F3FF';
  ctx.font = '700 34px "Space Grotesk", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 50);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(34, 6.4, 1);
  return sprite;
}

let tierGpu = 'medio', estrelas = null;
function fallbackSemWebgl(container) {
  container.dataset.fallbackSemWebgl = 'true';
  container.dataset.gpuTier = tierGpu;
  container.textContent = 'Carta celeste 3D indisponivel sem WebGL. Sistemas, fluxos e achados seguem na lista, tabelas e filtros abaixo.';
}
function initGalaxy() {
  const container = $('galaxia');
  const { nodes, edges } = scenario;
  const positions = computeLayout(nodes, edges);
  tierGpu = classificaGpuTier(sondaSinaisGpu());
  container.dataset.gpuTier = tierGpu;
  if (tierGpu === 'sem-webgl') { fallbackSemWebgl(container); return; }
  const perfil = perfilQualidadeAdaptativa(tierGpu);
  try {
    renderer = new THREE.WebGLRenderer({ antialias: perfil.antialias, alpha: false });
  } catch { fallbackSemWebgl(container); return; }
  renderer.setPixelRatio(pixelRatioDoTier(perfil, window.devicePixelRatio));
  renderer.shadowMap.enabled = perfil.sombras;
  renderer.domElement.addEventListener('webglcontextlost', () => fallbackSemWebgl(container));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x1e1b4b, 1);
  container.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x1e1b4b, 0.0016);
  camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 2000);
  camera.position.set(0, 90, 260);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = autoRotate && perfil.rotacaoAutomatica;
  controls.autoRotateSpeed = 0.5;
  controls.minDistance = 60;
  controls.maxDistance = 600;

  galaxyGroup = new THREE.Group();
  scene.add(galaxyGroup);

  // Fundo de estrelas.
  const starCount = 900;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const r = 320 + Math.random() * 380;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeometry.setDrawRange(0, particulasDoTier(starCount, perfil));
  estrelas = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xc4b5fd, size: 1.4, sizeAttenuation: true }));
  galaxyGroup.add(estrelas);

  // Núcleo: anéis orbitais discretos (guia visual, sem dado).
  for (const radius of [60, 120, 180]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.4, radius + 0.4, 128),
      new THREE.MeshBasicMaterial({ color: 0x6d28d9, side: THREE.DoubleSide, transparent: true, opacity: 0.5 }),
    );
    ring.rotation.x = Math.PI / 2;
    galaxyGroup.add(ring);
  }

  // Arestas (fluxos de dados).
  const linePositions = [];
  const lineColors = [];
  const violet = new THREE.Color(0x8b5cf6);
  for (const edge of edges) {
    const a = positions[edge.source];
    const b = positions[edge.target];
    linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    lineColors.push(violet.r, violet.g, violet.b, violet.r, violet.g, violet.b);
  }
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  lineGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
  const lines = new THREE.LineSegments(
    lineGeometry,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45 }),
  );
  galaxyGroup.add(lines);

  // Pontos de fluxo animados (os dados "viajando" pelas arestas).
  const dotPositions = new Float32Array(edges.length * 3);
  flowState = edges.map((edge) => ({ edge, t: Math.random() }));
  const dotGeometry = new THREE.BufferGeometry();
  dotGeometry.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
  flowDots = new THREE.Points(dotGeometry, new THREE.PointsMaterial({ color: 0xd946ef, size: 3.2 }));
  galaxyGroup.add(flowDots);

  // Nós.
  nodeMeshes = new Map();
  for (const node of nodes) {
    const pos = positions[node.id];
    const band = severityForRisk(node.risk);
    const radius = 3 + (node.risk / 100) * 5;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, perfil.segmentos, perfil.segmentos),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(band.color),
        emissive: new THREE.Color(band.color),
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.1,
      }),
    );
    mesh.position.set(pos.x, pos.y, pos.z);
    mesh.userData.nodeId = node.id;
    mesh.userData.baseRadius = radius;
    const label = makeLabelSprite(node.label);
    label.position.set(0, radius + 6, 0);
    mesh.add(label);
    galaxyGroup.add(mesh);
    nodeMeshes.set(node.id, mesh);
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(120, 200, 120);
  scene.add(keyLight);
  const violetLight = new THREE.PointLight(0x8b5cf6, 800, 400);
  violetLight.position.set(0, 40, 0);
  scene.add(violetLight);

  // THREE.Timer: Clock depreciado avisa no console (A39).
  timer = new THREE.Timer();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;

  renderer.domElement.addEventListener('pointerdown', (event) => {
    downAt = { x: event.clientX, y: event.clientY };
  });
  renderer.domElement.addEventListener('pointerup', (event) => {
    if (!downAt) return;
    const moved = Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y);
    downAt = null;
    if (moved > 6) return; // foi um arraste de órbita, não um clique
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([...nodeMeshes.values()], false);
    if (hits.length) selectNode(hits[0].object.userData.nodeId);
  });

  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  applyFilters();
  animate();
}

let monitorGpu = null, ultimoFrameGpu = 0;
function animate() {
  requestAnimationFrame(animate);
  const agora = performance.now();
  monitorGpu ??= new MonitorQualidadeAdaptativa(tierGpu, (tier) => {
    tierGpu = tier;
    const novo = perfilQualidadeAdaptativa(tier);
    renderer.setPixelRatio(pixelRatioDoTier(novo, window.devicePixelRatio));
    renderer.shadowMap.enabled = novo.sombras;
    estrelas?.geometry.setDrawRange(0, particulasDoTier(900, novo));
    controls.autoRotate = autoRotate && novo.rotacaoAutomatica;
  });
  monitorGpu.registrarFrame(agora - ultimoFrameGpu);
  ultimoFrameGpu = agora;
  timer.update();
  const elapsed = timer.getElapsed();
  const positions = flowDots.geometry.attributes.position;

  // Pulso dos nós críticos + fluxo animado (pausado com reduced motion).
  if (!prefersReducedMotion) {
    for (const mesh of nodeMeshes.values()) {
      const node = nodeById(mesh.userData.nodeId);
      const pulse = node.risk >= 80 ? 1 + 0.12 * Math.sin(elapsed * 2.4) : 1;
      const selected = mesh.userData.nodeId === selectedId ? 1.25 : 1;
      mesh.scale.setScalar(pulse * selected);
    }
    const layoutPositions = computeLayoutPositionsCache();
    flowState.forEach((flow, i) => {
      flow.t = (flow.t + 0.0016) % 1;
      const a = layoutPositions[flow.edge.source];
      const b = layoutPositions[flow.edge.target];
      positions.setXYZ(
        i,
        a.x + (b.x - a.x) * flow.t,
        a.y + (b.y - a.y) * flow.t,
        a.z + (b.z - a.z) * flow.t,
      );
    });
    positions.needsUpdate = true;
  }

  controls.update();
  renderer.render(scene, camera);
}

// Cache das posições do layout para o loop de animação (sem recalcular).
let layoutCache = null;
function computeLayoutPositionsCache() {
  if (!layoutCache) {
    // Protótipo nulo: id "__proto__" vira chave normal (ver force3d.js).
    layoutCache = Object.create(null);
    for (const [id, mesh] of nodeMeshes) layoutCache[id] = mesh.position;
  }
  return layoutCache;
}

function applyFilters() {
  if (!renderer) return;
  let visiveis = 0;
  for (const [id, mesh] of nodeMeshes) {
    const node = nodeById(id);
    const categoryOk = !categoryFilter || node.category === categoryFilter;
    const severityOk = !showOnlyHigh || node.risk >= 60;
    mesh.visible = categoryOk && severityOk;
    if (mesh.visible) visiveis += 1;
  }
  // Estado vazio (A95): filtro sem sistemas orienta limpar o filtro.
  $('galaxia-vazio').hidden = visiveis > 0;
  // Filtro vale para nos e lista; linhas permanecem.
}

function selectNode(id, { scrollToGalaxy = false } = {}) {
  selectedId = id;
  const node = nodeById(id);
  if (!node) return;
  renderDetail(node);
  renderRanking();
  if (scrollToGalaxy) {
    $('galaxia').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
  }
  // Foca a câmera no nó selecionado (sem teletransporte brusco).
  const mesh = nodeMeshes.get(id);
  if (mesh && controls) {
    controls.target.copy(mesh.position);
  }
}

function renderDetail(node) {
  const panel = $('detalhe');
  panel.replaceChildren();
  const band = severityForRisk(node.risk);
  const counts = countFindingsByNode(scenario.findings);

  panel.appendChild(el('h3', null, node.label));
  const meta = el('p', 'fluxo', `${node.category} · Responsável: ${node.owner} · ${counts[node.id] ?? 0} achado(s)`);
  panel.appendChild(meta);

  const riskLine = el('p', null, `Risco: ${node.risk}/100 — ${band.label}`);
  riskLine.style.color = band.color;
  riskLine.style.fontWeight = '700';
  panel.appendChild(riskLine);
  const bar = el('div', 'risco-barra');
  const fill = el('span');
  fill.style.width = `${node.risk}%`;
  fill.style.background = band.color;
  bar.appendChild(fill);
  panel.appendChild(bar);

  panel.appendChild(el('p', null, node.description));
  panel.appendChild(el('h3', null, 'Dados pessoais tratados'));
  const chips = el('ul', 'chips');
  for (const data of node.personalData) chips.appendChild(el('li', null, data));
  panel.appendChild(chips);

  const nodeFindings = findingsForNode(node.id);
  panel.appendChild(el('h3', null, nodeFindings.length ? 'Achados neste sistema' : 'Achados neste sistema'));
  if (!nodeFindings.length) {
    panel.appendChild(el('p', 'fluxo', 'Nenhum achado registrado neste sistema — mantenha a rotina de revisão.'));
  }
  for (const finding of nodeFindings) {
    const box = el('div', 'achado');
    const title = el('p');
    title.appendChild(el('strong', null, finding.title));
    box.appendChild(title);
    const article = el('p', 'artigo', `${finding.article} — ${finding.articleText}`);
    box.appendChild(article);
    const action = el('p', null, `Ação: ${finding.action}`);
    box.appendChild(action);
    const prio = el('p', 'fluxo', `Prioridade ${finding.priority}/100 · Esforço ${finding.effort}/5 · Impacto ${finding.impact}/5`);
    box.appendChild(prio);
    panel.appendChild(box);
  }

  const flowsOut = scenario.edges.filter((e) => e.source === node.id);
  const flowsIn = scenario.edges.filter((e) => e.target === node.id);
  if (flowsOut.length || flowsIn.length) {
    panel.appendChild(el('h3', null, 'Fluxos de dados'));
    for (const flow of flowsOut) {
      panel.appendChild(el('p', 'fluxo', `→ ${nodeById(flow.target)?.label ?? flow.target}: ${flow.data} (${flow.volume})`));
    }
    for (const flow of flowsIn) {
      panel.appendChild(el('p', 'fluxo', `← ${nodeById(flow.source)?.label ?? flow.source}: ${flow.data} (${flow.volume})`));
    }
  }
}

function wireControls() {
  $('filtro-categoria').addEventListener('change', (event) => {
    categoryFilter = event.target.value;
    applyFilters();
  });
  $('filtro-criticos').addEventListener('change', (event) => {
    showOnlyHigh = event.target.checked;
    applyFilters();
  });
  $('btn-recentralizar').addEventListener('click', () => {
    if (!camera || !controls) return;
    camera.position.set(0, 90, 260);
    controls.target.set(0, 0, 0);
  });
  const rotationButton = $('btn-rotacao');
  rotationButton.textContent = autoRotate ? 'Pausar rotação' : 'Retomar rotação';
  rotationButton.setAttribute('aria-pressed', String(autoRotate));
  rotationButton.addEventListener('click', () => {
    autoRotate = !autoRotate;
    if (controls) controls.autoRotate = autoRotate;
    rotationButton.textContent = autoRotate ? 'Pausar rotação' : 'Retomar rotação';
    rotationButton.setAttribute('aria-pressed', String(autoRotate));
  });
}

// Simulação de fluxo ao vivo (dados fictícios — nunca dados reais)

function startLiveFeed() {
  const feed = $('feed');
  const stamp = () => {
    const now = new Date();
    $('ultima-atualizacao').textContent = `Última atualização: ${now.toLocaleTimeString('pt-BR')}`;
  };
  const pushEvent = () => {
    const edge = scenario.edges[Math.floor(Math.random() * scenario.edges.length)];
    const li = document.createElement('li');
    const time = el('time', null, new Date().toLocaleTimeString('pt-BR'));
    li.appendChild(time);
    li.appendChild(document.createTextNode(
      `${nodeById(edge.source)?.label ?? edge.source} → ${nodeById(edge.target)?.label ?? edge.target}: ${edge.data} (${edge.volume})`,
    ));
    feed.prepend(li);
    while (feed.children.length > 6) feed.removeChild(feed.lastChild);
    stamp();
  };
  pushEvent();
  pushEvent();
  setInterval(pushEvent, 5000);
}
