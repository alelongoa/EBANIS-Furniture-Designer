import test from 'node:test';
import assert from 'node:assert/strict';
import { costruisciPezzi, distinta, totali, distintaCsv, PARAMETRI_DEFAULT, normalizza } from '../src/model.js';

test('mobile base di default', () => {
  const pz = costruisciPezzi(PARAMETRI_DEFAULT);
  const righe = distinta(pz);
  const q = (n) => righe.filter((r) => r.nome === n).reduce((a, r) => a + r.qta, 0);
  assert.equal(q('FIANCO SX'), 1);
  assert.equal(q('FIANCO DX'), 1);
  assert.equal(q('TOP'), 1);
  assert.equal(q('FONDO'), 1);
  assert.equal(q('SCHIENALE'), 1);
  assert.equal(q('ZOCCOLO'), 1);
  assert.equal(q('PIANO'), 1);
  assert.equal(q('ANTA'), 2);
});

test('divisori, ripiani e cassetti', () => {
  const pz = costruisciPezzi({ ...PARAMETRI_DEFAULT, divisori: 2, ripiani: 2, cassetti: 2, ante: 0 });
  const n = (nome) => pz.filter((z) => z.nome === nome).length;
  assert.equal(n('DIVISORIO VERT.'), 2);
  assert.equal(n('PIANO'), 6); // 3 vani x 2
  assert.equal(n('FRONTE CASS.'), 2);
  assert.equal(n('CASSETTO'), 4);
  assert.equal(n('RETRO CASS.'), 2);
  assert.equal(n('DIVISORIO ORIZZ.'), 1);
});

test('pensile senza zoccolo', () => {
  const pz = costruisciPezzi({ ...PARAMETRI_DEFAULT, pensile: true });
  assert.equal(pz.some((z) => z.nome === 'ZOCCOLO'), false);
});

test('i pezzi restano dentro l\'ingombro del mobile', () => {
  const p = normalizza({ ...PARAMETRI_DEFAULT, divisori: 1, cassetti: 2 });
  for (const z of costruisciPezzi(p)) {
    const [sx, sy, sz] = z.dim;
    const [x, y, zz] = z.pos;
    assert.ok(x - sx / 2 >= -p.larghezza / 2 - 1 && x + sx / 2 <= p.larghezza / 2 + 1, z.nome + ' x');
    assert.ok(y - sy / 2 >= -1 && y + sy / 2 <= p.altezza + 1, z.nome + ' y');
    assert.ok(zz - sz / 2 >= -p.profondita / 2 - 1 && zz + sz / 2 <= p.profondita / 2 + p.spessore + 1, z.nome + ' z');
  }
});

test('totali e CSV', () => {
  const righe = distinta(costruisciPezzi(PARAMETRI_DEFAULT));
  const t = totali(righe);
  assert.ok(t.pezzi >= 8 && t.mq > 0 && t.bordoMl > 0);
  const csv = distintaCsv(righe);
  assert.ok(csv.startsWith('﻿Pezzo;Qtà;'));
  assert.ok(csv.includes('FIANCO SX;1;'));
});
