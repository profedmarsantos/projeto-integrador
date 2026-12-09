'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('./core');

function fill(record, level) {
  for (const response of Object.values(record.respostas)) {
    for (const id of Object.keys(response.niveis)) response.niveis[id] = level;
  }
}

function total(record) {
  return Core.questions.reduce((sum, _, index) => sum + Core.score(record, index).value, 0);
}

function mockStorage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value)
  };
}

test('seis questões de peso 10 cobrem todos os 24 critérios', () => {
  assert.equal(Core.questions.length, 6);
  const ids = Core.questions.flatMap(q => q.items.map(item => item.id));
  assert.equal(ids.length, 24);
  assert.equal(new Set(ids).size, 24);
  for (const q of Core.questions) assert.equal(q.items.reduce((sum, i) => sum + i.weight, 0), 10);
});

test('avaliações com o mesmo título são independentes e distinguem zero de pendente', () => {
  const a = Core.create('Feira');
  assert.equal(a.avaliador, '');
  const b = Core.create('Feira');
  assert.notEqual(a.id, b.id);
  assert.deepEqual(Core.score(a, 0), { value: 0, complete: false, count: 0 });
  fill(a, 0);
  assert.deepEqual(Core.score(a, 0), { value: 0, complete: true, count: 5 });
  assert.equal(b.respostas.q1.niveis['1.1'], null);
  assert.equal(total(a), 0);
  fill(a, 100);
  assert.equal(total(a), 60);
});

test('exemplo Q1, limites de classificação e justificativas', () => {
  const r = Core.create('Feira');
  const levels = [100, 75, 50, 100, 0];
  Core.questions[0].items.forEach(({ id }, i) => { r.respostas.q1.niveis[id] = levels[i]; });
  assert.deepEqual(Core.score(r, 0), { value: 6.5, complete: true, count: 5 });
  assert.deepEqual([0, 5, 5.1, 8, 8.1, 10].map(Core.category), [
    'Insatisfatório', 'Insatisfatório', 'Satisfatório', 'Satisfatório', 'Muito bom', 'Muito bom'
  ]);
  fill(r, 50);
  r.respostas.q1.observacoes = '   ';
  assert.match(Core.issues(r).find(i => i.step === 0).message, /justifique/);
  r.respostas.q1.niveis['1.1'] = 75;
  assert.equal(Core.score(r, 0).value, 5.5);
  assert.equal(Core.issues(r).some(i => i.step === 0), false);
  r.respostas.q1.niveis['1.1'] = null;
  assert.equal(Core.issues(r).some(i => i.step === 0), true);
});

test('parecer obrigatório não afeta total e finalização depende dos dados', () => {
  const r = Core.create();
  fill(r, 100);
  r.avaliador = '';
  r.parecer = ' ';
  assert.deepEqual(Core.issues(r).map(i => i.step), [7, 7, 6]);
  r.parecer = 'Aplicável.';
  r.titulo = 'Feira';
  r.avaliador = 'Avaliador';
  assert.deepEqual(Core.issues(r), []);
  assert.equal(total(r), 60);
});

test('grava e retoma rascunho, finalização e reabertura com as mesmas notas', () => {
  const storage = mockStorage();
  const first = Core.store(storage);
  first.db.avaliacoes.push(Core.create('Mostra','Avaliador'));
  first.save();
  const second = Core.store(storage);
  assert.deepEqual(second.db, first.db);
  const r = second.db.avaliacoes[0];
  fill(r, 75);
  r.parecer = 'Parecer do avaliador.';
  r.status = 'finalizada';
  r.finalizedAt = new Date().toISOString();
  second.save();
  assert.equal(Core.store(storage).db.avaliacoes[0].status, 'finalizada');
  r.status = 'rascunho';
  r.finalizedAt = null;
  second.save();
  assert.equal(total(Core.store(storage).db.avaliacoes[0]), 45);
});

test('mudança concorrente bloqueia a sobrescrita', () => {
  const storage = mockStorage();
  const a = Core.store(storage);
  const b = Core.store(storage);
  a.db.avaliacoes.push(Core.create('A'));
  b.db.avaliacoes.push(Core.create('B'));
  a.save();
  assert.throws(() => b.save(), /outra aba/);
  assert.equal(Core.store(storage).db.avaliacoes[0].titulo, 'A');
  assert.equal(b.db.avaliacoes[0].titulo, 'B');
});

test('falha de escrita conserva a memória e permite tentar de novo', () => {
  const storage = mockStorage();
  const write = storage.setItem;
  storage.setItem = () => { throw new DOMException('Quota', 'QuotaExceededError'); };
  const s = Core.store(storage);
  s.db.avaliacoes.push(Core.create('Feira'));
  assert.throws(() => s.save(), /cheio/);
  assert.ok(s.error);
  assert.equal(storage.getItem(Core.key), null);
  storage.setItem = write;
  s.save();
  assert.equal(s.error, '');
  assert.equal(Core.store(storage).db.avaliacoes[0].titulo, 'Feira');
});

test('conteúdo corrompido permanece intacto e armazenamento bloqueado permite rascunho em memória', () => {
  const storage = mockStorage();
  storage.setItem(Core.key, '{');
  const s = Core.store(storage);
  assert.ok(s.error);
  assert.throws(() => s.save());
  assert.equal(storage.getItem(Core.key), '{');
  const blocked = Core.store(null);
  blocked.db.avaliacoes.push(Core.create('Teste'));
  assert.throws(() => blocked.save());
  assert.equal(blocked.db.avaliacoes.length, 1);
});

test('valida estrutura e consistência do backup, inclusive registros finalizados', () => {
  const r = Core.create('Feira');
  const db = { schemaVersion: 1, avaliacoes: [r] };
  assert.equal(Core.validate(db), db);
  const changes = [
    data => { data.schemaVersion = 9; },
    data => { data.avaliacoes.push(data.avaliacoes[0]); },
    data => { data.avaliacoes[0].createdAt = 'ontem'; },
    data => { data.avaliacoes[0].rubricVersion = '3'; },
    data => { delete data.avaliacoes[0].respostas.q4; },
    data => { data.avaliacoes[0].respostas.q1.niveis['1.1'] = 33; },
    data => { data.avaliacoes[0].respostas.q1.observacoes = null; },
    data => { data.avaliacoes[0].status = 'finalizada'; data.avaliacoes[0].finalizedAt = r.createdAt; }
  ];
  for (const change of changes) {
    const invalid = structuredClone(db);
    change(invalid);
    assert.throws(() => Core.validate(invalid));
  }
});
