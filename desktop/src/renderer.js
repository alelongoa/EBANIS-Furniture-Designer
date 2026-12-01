import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MATERIALI, PARAMETRI_DEFAULT, normalizza, costruisciPezzi, distinta, totali, distintaCsv } from './model.js';

// ---------- Stato ----------
let params = normalizza(PARAMETRI_DEFAULT);
let pezzi = [];
let meshes = []; // { mesh, pezzo, sprite }

// ---------- Pannello parametri ----------
const CAMPI = [
  { titolo: 'Mobile' },
  { k: 'nome', label: 'Nome', tipo: 'text' },
  { k: 'larghezza', label: 'Larghezza (mm)' },
  { k: 'altezza', label: 'Altezza (mm)' },
  { k: 'profondita', label: 'Profondità (mm)' },
  { k: 'spessore', label: 'Spessore (mm)' },
  { k: 'spessoreSchiena', label: 'Spessore schiena' },
  { k: 'zoccolo', label: 'Altezza zoccolo' },
  { k: 'pensile', label: 'Pensile (senza zoccolo)', tipo: 'check' },
  { titolo: 'Moduli' },
  { k: 'divisori', label: 'Divisori verticali' },
  { k: 'ripiani', label: 'Ripiani per vano' },
  { k: 'ante', label: 'Ante' },
  { k: 'cassetti', label: 'Cassetti' },
  { k: 'altezzaCassetto', label: 'Altezza cassetto' },
  { titolo: 'Materiali' },
  { m: 'cassa', label: 'Cassa' },
  { m: 'schiena', label: 'Schiena' },
  { m: 'anta', label: 'Ante / fronti' },
  { m: 'top', label: 'Top' },
];

const pannello = document.getElementById('pannello');
function costruisciPannello() {
  pannello.innerHTML = '';
  for (const c of CAMPI) {
    if (c.titolo) {
      const h = document.createElement('h2');
      h.textContent = c.titolo;
      pannello.appendChild(h);
      continue;
    }
    const riga = document.createElement('label');
    riga.className = 'campo';
    const span = document.createElement('span');
    span.textContent = c.label;
    riga.appendChild(span);
    let el;
    if (c.m) {
      el = document.createElement('select');
      for (const [id, m] of Object.entries(MATERIALI)) el.add(new Option(m.nome, id));
      el.value = params.materiali[c.m];
      el.addEventListener('change', () => {
        params.materiali[c.m] = el.value;
        aggiorna();
      });
    } else if (c.tipo === 'check') {
      el = document.createElement('input');
      el.type = 'checkbox';
      el.checked = params[c.k];
      el.addEventListener('change', () => {
        params[c.k] = el.checked;
        aggiorna();
      });
    } else {
      el = document.createElement('input');
      el.type = c.tipo === 'text' ? 'text' : 'number';
      el.value = params[c.k];
      el.addEventListener('change', () => {
        params[c.k] = c.tipo === 'text' ? el.value : Number(el.value);
        params = normalizza(params);
        el.value = params[c.k];
        aggiorna();
      });
    }
    riga.appendChild(el);
    pannello.appendChild(riga);
  }
}

// ---------- Scena 3D ----------
const vista = document.getElementById('vista');
const tooltip = document.getElementById('tooltip');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
vista.prepend(renderer.domElement);
const scena = new THREE.Scene();
scena.background = new THREE.Color(0x1d1f23);
const camera = new THREE.PerspectiveCamera(40, 1, 10, 50000);
const controlli = new OrbitControls(camera, renderer.domElement);
controlli.enableDamping = true;

scena.add(new THREE.HemisphereLight(0xffffff, 0x444450, 1.3));
const luce = new THREE.DirectionalLight(0xffffff, 1.6);
luce.position.set(1500, 3000, 2500);
scena.add(luce);
const pavimento = new THREE.GridHelper(6000, 60, 0x555a66, 0x333741);
scena.add(pavimento);
const gruppo = new THREE.Group();
scena.add(gruppo);

function resetVista() {
  const d = Math.max(params.larghezza, params.altezza, params.profondita);
  camera.position.set(d * 1.6, d * 1.2, d * 2.3);
  controlli.target.set(0, params.altezza / 2, 0);
  controlli.update();
}

function ridimensiona() {
  const w = vista.clientWidth;
  const h = vista.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(ridimensiona).observe(vista);

function creaSprite(testo) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const g = c.getContext('2d');
  g.font = 'bold 44px "Segoe UI", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const w = g.measureText(testo).width + 40;
  g.fillStyle = 'rgba(0,0,0,0.75)';
  g.fillRect((512 - w) / 2, 8, w, 80);
  g.fillStyle = '#ffd37a';
  g.fillText(testo, 256, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(300, 56, 1);
  sp.renderOrder = 10;
  return sp;
}

function ricostruisciScena() {
  for (const m of meshes) {
    m.mesh.geometry.dispose();
    m.mesh.material.dispose();
    m.linee.geometry.dispose();
    m.linee.material.dispose();
    if (m.sprite) {
      m.sprite.material.map.dispose();
      m.sprite.material.dispose();
    }
  }
  gruppo.clear();
  meshes = [];
  pezzi.forEach((z, i) => {
    const colore = (MATERIALI[z.materiale] || MATERIALI.bianco).colore;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...z.dim),
      new THREE.MeshStandardMaterial({ color: colore, roughness: 0.7, metalness: 0.0 }),
    );
    const linee = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: 0x15171b }),
    );
    mesh.add(linee);
    mesh.userData.indice = i;
    const sprite = creaSprite(z.nome);
    sprite.visible = document.getElementById('nomi').checked;
    gruppo.add(mesh, sprite);
    meshes.push({ mesh, linee, sprite, pezzo: z });
  });
  applicaEsploso();
}

function applicaEsploso() {
  const e = Number(document.getElementById('esploso').value) / 100;
  const rif = Math.max(params.larghezza, params.altezza, params.profondita) * 0.3 * e;
  for (const m of meshes) {
    const [x, y, z] = m.pezzo.pos;
    const [dx, dy, dz] = m.pezzo.esploso;
    m.mesh.position.set(x + dx * rif, y + dy * rif, z + dz * rif);
    m.sprite.position.copy(m.mesh.position);
    m.sprite.position.z += m.pezzo.dim[2] / 2 + 10;
  }
}

// ---------- Distinta ----------
const tabella = document.getElementById('distinta');
const boxTotali = document.getElementById('totali');
let righe = [];
function mostraDistinta() {
  righe = distinta(pezzi);
  const t = totali(righe);
  boxTotali.innerHTML = `<b>${params.nome}</b> — ${t.pezzi} pezzi · ${t.mq} m² · bordo ${t.bordoMl} ml`;
  const intest = ['Pezzo', 'Qtà', 'Lunghezza', 'Larghezza', 'Spessore', 'Materiale', 'Lati bordati', 'Bordo mm/pz'];
  let html = '<tr>' + intest.map((h, i) => `<th class="${i >= 1 && i !== 5 ? 'n' : ''}">${h}</th>`).join('') + '</tr>';
  righe.forEach((r, i) => {
    const mat = (MATERIALI[r.materiale] || {}).nome || r.materiale;
    html += `<tr data-i="${i}"><td>${r.nome}</td><td class="n">${r.qta}</td><td class="n">${r.lunghezza}</td><td class="n">${r.larghezza}</td><td class="n">${r.spessore}</td><td>${mat}</td><td class="n">${r.lati}</td><td class="n">${r.bordoMmPezzo}</td></tr>`;
  });
  tabella.innerHTML = html;
}
tabella.addEventListener('mouseover', (ev) => {
  const tr = ev.target.closest('tr[data-i]');
  evidenzia(tr ? righe[Number(tr.dataset.i)].nome : null);
  tabella.querySelectorAll('tr.sel').forEach((x) => x.classList.remove('sel'));
  if (tr) tr.classList.add('sel');
});
tabella.addEventListener('mouseleave', () => {
  evidenzia(null);
  tabella.querySelectorAll('tr.sel').forEach((x) => x.classList.remove('sel'));
});

function evidenzia(nome, indice = -1) {
  meshes.forEach((m, i) => {
    const on = (nome && m.pezzo.nome === nome) || i === indice;
    m.mesh.material.emissive.setHex(on ? 0x6a4a00 : 0x000000);
  });
}

// ---------- Hover sui pezzi ----------
const raggio = new THREE.Raycaster();
const puntatore = new THREE.Vector2();
renderer.domElement.addEventListener('pointermove', (ev) => {
  const r = renderer.domElement.getBoundingClientRect();
  puntatore.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raggio.setFromCamera(puntatore, camera);
  const hit = raggio.intersectObjects(meshes.map((m) => m.mesh), false)[0];
  if (hit) {
    const i = hit.object.userData.indice;
    const z = meshes[i].pezzo;
    const [L, W, S] = [...z.dim].sort((a, b) => b - a);
    tooltip.textContent = `${z.nome} — ${L} × ${W} × ${S}`;
    tooltip.style.left = ev.clientX - r.left + 14 + 'px';
    tooltip.style.top = ev.clientY - r.top + 14 + 'px';
    tooltip.hidden = false;
    evidenzia(null, i);
  } else {
    tooltip.hidden = true;
    evidenzia(null);
  }
});
renderer.domElement.addEventListener('pointerleave', () => {
  tooltip.hidden = true;
  evidenzia(null);
});

// ---------- Aggiornamento ----------
function aggiorna() {
  params = normalizza(params);
  pezzi = costruisciPezzi(params);
  ricostruisciScena();
  mostraDistinta();
}

document.getElementById('esploso').addEventListener('input', applicaEsploso);
document.getElementById('nomi').addEventListener('change', (e) => meshes.forEach((m) => (m.sprite.visible = e.target.checked)));
document.getElementById('btn-reset').addEventListener('click', resetVista);

// ---------- File ----------
async function salva(nomePredefinito, filtri, contenuto, tipo) {
  if (window.api) return window.api.salvaFile({ nomePredefinito, filtri, contenuto });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenuto], { type: tipo }));
  a.download = nomePredefinito;
  a.click();
  URL.revokeObjectURL(a.href);
  return { ok: true };
}
const nomeFile = () => (params.nome || 'mobile').replace(/[^\w\-. ]+/g, '_');

document.getElementById('btn-salva').addEventListener('click', () =>
  salva(nomeFile() + '.ebanis.json', [{ name: 'Progetto EBANIS', extensions: ['json'] }], JSON.stringify(params, null, 2), 'application/json'),
);
document.getElementById('btn-csv').addEventListener('click', () =>
  salva(nomeFile() + '_distinta.csv', [{ name: 'CSV', extensions: ['csv'] }], distintaCsv(righe), 'text/csv'),
);
document.getElementById('btn-apri').addEventListener('click', async () => {
  if (!window.api) return;
  const r = await window.api.apriFile({ filtri: [{ name: 'Progetto EBANIS', extensions: ['json'] }] });
  if (!r.ok) return;
  try {
    params = normalizza(JSON.parse(r.contenuto));
  } catch {
    alert('File di progetto non valido.');
    return;
  }
  costruisciPannello();
  aggiorna();
  resetVista();
});

// ---------- Avvio ----------
costruisciPannello();
aggiorna();
ridimensiona();
resetVista();
(function ciclo() {
  controlli.update();
  renderer.render(scena, camera);
  requestAnimationFrame(ciclo);
})();
window.__ebanis = { get pezzi() { return pezzi; } }; // utile per i test automatici
