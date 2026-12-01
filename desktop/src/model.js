// Modello del mobile: genera i pezzi (con posizione 3D, esploso e bordi) e la distinta.
// Unità: millimetri. Assi: x = larghezza, y = altezza (0 = pavimento), z = profondità (fronte = +z).

export const MATERIALI = {
  bianco: { nome: 'Bianco', colore: '#f2f2ee', densita: 700 },
  rovere: { nome: 'Rovere', colore: '#c9a36b', densita: 700 },
  noce: { nome: 'Noce', colore: '#6e4a31', densita: 700 },
  grigio: { nome: 'Grigio', colore: '#8b8f94', densita: 700 },
  nero: { nome: 'Nero', colore: '#2b2b2d', densita: 700 },
};

export const PARAMETRI_DEFAULT = {
  nome: 'Base 80',
  larghezza: 800,
  altezza: 720,
  profondita: 560,
  spessore: 18,
  spessoreSchiena: 6,
  zoccolo: 100,
  pensile: false,
  divisori: 0,
  ripiani: 1,
  ante: 2,
  cassetti: 0,
  altezzaCassetto: 180,
  materiali: { cassa: 'bianco', schiena: 'bianco', anta: 'rovere', top: 'bianco' },
};

const GIOCO = 3; // gioco tra ante/fronti (mm)

const r1 = (n) => Math.round(n * 10) / 10;

export function normalizza(p) {
  const d = PARAMETRI_DEFAULT;
  const q = { ...d, ...p, materiali: { ...d.materiali, ...(p && p.materiali) } };
  const num = (v, def, min, max) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return def;
    return Math.min(max, Math.max(min, n));
  };
  q.larghezza = num(q.larghezza, d.larghezza, 200, 4000);
  q.altezza = num(q.altezza, d.altezza, 200, 3000);
  q.profondita = num(q.profondita, d.profondita, 150, 1000);
  q.spessore = num(q.spessore, d.spessore, 8, 50);
  q.spessoreSchiena = num(q.spessoreSchiena, d.spessoreSchiena, 3, 25);
  q.zoccolo = num(q.zoccolo, d.zoccolo, 0, 300);
  q.divisori = Math.round(num(q.divisori, 0, 0, 10));
  q.ripiani = Math.round(num(q.ripiani, 0, 0, 20));
  q.ante = Math.round(num(q.ante, 0, 0, 8));
  q.cassetti = Math.round(num(q.cassetti, 0, 0, 10));
  q.altezzaCassetto = num(q.altezzaCassetto, d.altezzaCassetto, 100, 500);
  q.pensile = !!q.pensile;
  return q;
}

/**
 * Restituisce l'elenco dei pezzi del mobile.
 * Ogni pezzo: { nome, gruppo, materiale, dim:[sx,sy,sz], pos:[x,y,z], esploso:[dx,dy,dz], bordi:{n,lung} }
 * - gruppo: cassa | schiena | anta | top (da qui il materiale)
 * - esploso: direzione/intensità relativa dello spostamento nell'esploso
 * - bordi: n lati bordati e lunghezza di ciascuno (mm) -> serve per la distinta
 */
export function costruisciPezzi(params) {
  const p = normalizza(params);
  const { larghezza: W, altezza: H, profondita: D, spessore: t, spessoreSchiena: tb } = p;
  const zoc = p.pensile ? 0 : Math.min(p.zoccolo, H - 4 * t);
  const Hc = H - zoc; // altezza corpo
  const Wi = W - 2 * t; // larghezza interna
  const Ds = D - tb; // profondità ripiani/divisori
  const yi0 = zoc + t; // base interno
  const yi1 = H - t; // sommità interna
  const pezzi = [];
  const add = (nome, gruppo, dim, pos, esploso, bordi) =>
    pezzi.push({
      nome,
      gruppo,
      materiale: p.materiali[gruppo],
      dim: dim.map(r1),
      pos: pos.map(r1),
      esploso,
      bordi: bordi || { n: 0, lung: 0 },
    });

  // Fianchi
  add('FIANCO SX', 'cassa', [t, Hc, D], [-(W / 2 - t / 2), zoc + Hc / 2, 0], [-1.2, 0, 0], { n: 1, lung: Hc });
  add('FIANCO DX', 'cassa', [t, Hc, D], [W / 2 - t / 2, zoc + Hc / 2, 0], [1.2, 0, 0], { n: 1, lung: Hc });
  // Top e fondo
  add('TOP', 'top', [Wi, t, D], [0, H - t / 2, 0], [0, 1.2, 0], { n: 1, lung: Wi });
  add('FONDO', 'cassa', [Wi, t, D], [0, zoc + t / 2, 0], [0, -0.6, 0], { n: 1, lung: Wi });
  // Schiena
  add('SCHIENALE', 'schiena', [Wi, yi1 - yi0, tb], [0, (yi0 + yi1) / 2, -D / 2 + tb / 2], [0, 0, -1.2]);
  // Zoccolo
  if (zoc > 0) {
    add('ZOCCOLO', 'cassa', [Wi, zoc, t], [0, zoc / 2, D / 2 - 50 - t / 2], [0, -0.9, 0.3], { n: 1, lung: Wi });
  }

  // Cassetti (impilati dal basso)
  const nC = p.cassetti;
  const hC = p.altezzaCassetto;
  for (let k = 0; k < nC; k++) {
    const yBase = yi0 + k * hC;
    if (yBase + hC > yi1) break;
    const dz = 0.7 + 0.35 * k;
    add('FRONTE CASS.', 'anta', [W - 2 * GIOCO + 2, hC - GIOCO, t], [0, yBase + hC / 2, D / 2 + t / 2], [0, 0, dz + 0.4], { n: 4, lung: hC - GIOCO });
    const Wd = Wi - 26; // luce scorrevoli 13 + 13
    const Dd = Math.max(100, Ds - 50);
    const hBox = hC - 60;
    const z0 = D / 2 - 20;
    const yc = yBase + 15 + hBox / 2;
    for (const s of [-1, 1]) {
      add('CASSETTO', 'cassa', [t, hBox, Dd], [s * (Wd / 2 - t / 2), yc, z0 - Dd / 2], [s * 0.15, 0, dz]);
    }
    add('RETRO CASS.', 'cassa', [Wd - 2 * t, hBox, t], [0, yc, z0 - Dd + t / 2], [0, 0, dz - 0.2]);
    add('FONDO CASS.', 'schiena', [Wd - 2 * t, tb, Dd - t], [0, yBase + 15 + tb / 2, z0 - (Dd + t) / 2 + 0], [0, -0.25, dz]);
  }
  const hCass = Math.min(nC, Math.floor((yi1 - yi0) / hC)) * hC;

  // Zona superiore (sopra i cassetti)
  let ya0 = yi0;
  if (hCass > 0) {
    ya0 = yi0 + hCass + t;
    if (ya0 < yi1) {
      add('DIVISORIO ORIZZ.', 'cassa', [Wi, t, Ds], [0, yi0 + hCass + t / 2, tb / 2], [0, 0.4, 0.3], { n: 1, lung: Wi });
    }
  }
  const Ha = yi1 - ya0;
  if (Ha > 0) {
    const nD = p.divisori;
    const cw = (Wi - nD * t) / (nD + 1);
    for (let i = 0; i < nD; i++) {
      const x = -Wi / 2 + (i + 1) * cw + i * t + t / 2;
      add('DIVISORIO VERT.', 'cassa', [t, Ha, Ds], [x, ya0 + Ha / 2, tb / 2], [0, 1.0, 0.2], { n: 1, lung: Ha });
    }
    const nP = p.ripiani;
    for (let c = 0; c <= nD; c++) {
      const xc = -Wi / 2 + c * (cw + t) + cw / 2;
      for (let j = 0; j < nP; j++) {
        const y = ya0 + ((j + 1) * Ha) / (nP + 1);
        add('PIANO', 'cassa', [cw, t, Ds], [xc, y, tb / 2], [0, 0.2 + 0.1 * j, 0.55], { n: 1, lung: cw });
      }
    }
    // Ante (sopra i cassetti)
    const nA = p.ante;
    if (nA > 0) {
      const yd0 = (hCass > 0 ? yi0 + hCass : zoc) + 1;
      const hA = H - 1 - yd0;
      const wA = (W - 2 - (nA - 1) * GIOCO) / nA;
      for (let i = 0; i < nA; i++) {
        const x = -W / 2 + 1 + wA / 2 + i * (wA + GIOCO);
        add('ANTA', 'anta', [wA, hA, t], [x, yd0 + hA / 2, D / 2 + t / 2], [0, 0, 1.7], { n: 4, lung: (wA + hA) / 2 });
      }
    }
  }
  return pezzi;
}

/** Distinta: raggruppa i pezzi uguali. L >= W >= S (spessore). */
export function distinta(pezzi) {
  const righe = new Map();
  for (const z of pezzi) {
    const [L, W, S] = [...z.dim].sort((a, b) => b - a);
    const key = [z.nome, L, W, S, z.materiale].join('|');
    let r = righe.get(key);
    if (!r) {
      r = {
        nome: z.nome,
        qta: 0,
        lunghezza: r1(L),
        larghezza: r1(W),
        spessore: r1(S),
        materiale: z.materiale,
        lati: z.bordi.n,
        bordoMmPezzo: r1(z.bordi.n * z.bordi.lung),
      };
      righe.set(key, r);
    }
    r.qta += 1;
  }
  return [...righe.values()];
}

export function totali(righe) {
  let pezzi = 0;
  let mq = 0;
  let bordoMl = 0;
  for (const r of righe) {
    pezzi += r.qta;
    mq += (r.qta * r.lunghezza * r.larghezza) / 1e6;
    bordoMl += (r.qta * r.bordoMmPezzo) / 1000;
  }
  return { pezzi, mq: Math.round(mq * 100) / 100, bordoMl: Math.round(bordoMl * 100) / 100 };
}

export function distintaCsv(righe, nomiMateriali = MATERIALI) {
  const head = ['Pezzo', 'Qtà', 'Lunghezza', 'Larghezza', 'Spessore', 'Materiale', 'Lati bordati', 'Bordo mm/pezzo'];
  const num = (n) => String(n).replace('.', ',');
  const lines = [head.join(';')];
  for (const r of righe) {
    const mat = (nomiMateriali[r.materiale] && nomiMateriali[r.materiale].nome) || r.materiale;
    lines.push([r.nome, r.qta, num(r.lunghezza), num(r.larghezza), num(r.spessore), mat, r.lati, num(r.bordoMmPezzo)].join(';'));
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}
