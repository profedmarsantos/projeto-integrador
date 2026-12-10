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
  return Core.questionsFor(record).reduce((sum, _, index) => sum + Core.score(record, index).value, 0);
}

function mockStorage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value)
  };
}

test('novas avaliações usam a escala 3.0 com os 18 critérios e pesos da 2.0', () => {
  const record = Core.create();
  assert.equal(record.rubricVersion, '3.0');
  assert.ok(Core.usesContinuousScale(record));
  assert.equal(Core.usesContinuousScale({rubricVersion: '2.0'}), false);
  assert.equal(Core.usesContinuousScale({rubricVersion: '1.0'}), false);
  assert.equal(Core.questionsFor(record), Core.questions);
  assert.deepEqual(Core.questionsFor(record), Core.questionsFor({rubricVersion: '2.0'}));
  assert.deepEqual(Core.questions.map(q => q.items.length), [2, 5, 2, 1, 3, 5]);
  assert.doesNotMatch(JSON.stringify(Core.questions[0]), /resumo/i);
  const ids = Core.questions.flatMap(q => q.items.map(item => item.id));
  assert.equal(new Set(ids).size, 18);
  for (const q of Core.questions) assert.equal(q.items.reduce((sum, i) => sum + i.weight, 0), 10);
});

test('cada décimo de 0,0 a 10,0 é aceito, calculado e recuperado no armazenamento', () => {
  const storage = mockStorage();
  const state = Core.store(storage);
  const record = Core.create('Escala numérica');
  state.db.avaliacoes.push(record);
  for (let step = 0; step <= 100; step++) {
    fill(record, step);
    state.save();
    const loaded = Core.store(storage).db.avaliacoes[0];
    for (const [index, question] of Core.questions.entries()) {
      assert.deepEqual(Core.score(loaded, index), { value: step / 10, complete: true, count: question.items.length });
      assert.deepEqual(Object.values(loaded.respostas['q' + (index + 1)].niveis), question.items.map(() => step));
    }
  }
  const selected = record.respostas.q4.niveis;
  selected['4.1'] = null;
  state.save();
  assert.deepEqual(Core.score(Core.store(storage).db.avaliacoes[0], 3), { value: 0, complete: false, count: 0 });
  for (const invalid of [-1, 101, 0.1, NaN, Infinity, '50', false, undefined]) {
    selected['4.1'] = invalid;
    assert.throws(() => state.save(), /questão 4/);
  }
});

test('avaliações com o mesmo título são independentes e distinguem zero de pendente', () => {
  const a = Core.create('Feira');
  assert.equal(a.avaliador, '');
  const b = Core.create('Feira');
  assert.notEqual(a.id, b.id);
  assert.deepEqual(Core.score(a, 0), { value: 0, complete: false, count: 0 });
  fill(a, 0);
  assert.deepEqual(Core.score(a, 0), { value: 0, complete: true, count: 2 });
  assert.equal(b.respostas.q1.niveis['1.1'], null);
  assert.equal(total(a), 0);
  fill(a, 100);
  assert.equal(total(a), 60);
});

test('arredonda a questão depois da soma e exige justificativa conforme a nota exibida', () => {
  const r = Core.create('Feira');
  // 3,3 × 0,4 + 6,1 × 0,2 + 9,9 × 0,4 = 6,50
  r.respostas.q5.niveis = { '5.1': 33, '5.2': 61, '5.3': 99 };
  assert.equal(Core.score(r, 4).value, 6.5);
  r.respostas.q1.niveis = { '1.1': 67, '1.2': 68 };
  assert.equal(Core.score(r, 0).value, 6.8);
  r.respostas.q1.niveis = { '1.1': 75, '1.2': 100 };
  assert.deepEqual(Core.score(r, 0), { value: 8.8, complete: true, count: 2 });
  r.respostas.q1.niveis['1.2'] = 75;
  assert.equal(Core.score(r, 0).value, 7.5);
  assert.deepEqual([0, 5, 5.1, 8, 8.1, 10].map(Core.category), [
    'Insatisfatório', 'Insatisfatório', 'Satisfatório', 'Satisfatório', 'Muito bom', 'Muito bom'
  ]);
  fill(r, 50);
  r.respostas.q1.observacoes = '   ';
  assert.match(Core.issues(r).find(i => i.step === 0).message, /justifique/);
  r.respostas.q2.niveis['2.1'] = 75;
  assert.equal(Core.score(r, 1).value, 5.5);
  assert.equal(Core.issues(r).some(i => i.step === 1), false);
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
    data => { data.avaliacoes[0].respostas.q1.niveis['1.1'] = 101; },
    data => { data.avaliacoes[0].respostas.q1.observacoes = null; },
    data => { data.avaliacoes[0].status = 'finalizada'; data.avaliacoes[0].finalizedAt = r.createdAt; }
  ];
  for (const change of changes) {
    const invalid = structuredClone(db);
    change(invalid);
    assert.throws(() => Core.validate(invalid));
  }
});

test('preserva rascunhos e finalizadas 1.0 e 2.0 ao abrir, salvar e importar backup misto com 3.0', () => {
  // Exemplo no formato histórico, independente dos IDs e pesos do código em teste.
  const finalized = {
    id: 'mostra-2026', rubricVersion: '1.0', titulo: 'Horta', avaliador: 'Avaliadora',
    status: 'finalizada', createdAt: '2026-12-09T08:20:00.000Z',
    updatedAt: '2026-12-09T08:50:00.000Z', finalizedAt: '2026-12-09T08:50:00.000Z',
    respostas: {
      q1: { niveis: { '1.1': 100, '1.2': 75, '1.3': 50, '1.4': 100, '1.5': 0 }, observacoes: 'Resumo parcial.' },
      q2: { niveis: { '2.1': 100, '2.2': 75, '2.3': 50, '2.4': 50, '2.5': 100 }, observacoes: '' },
      q3: { niveis: { '3.1': 50, '3.2': 100, '3.3': 75 }, observacoes: '' },
      q4: { niveis: { '4.1': 0, '4.2': 100, '4.3': 50 }, observacoes: 'Faltou definir a abordagem.' },
      q5: { niveis: { '5.1': 100, '5.2': 50, '5.3': 75 }, observacoes: '' },
      q6: { niveis: { '6.1': 100, '6.2': 100, '6.3': 100, '6.4': 100, '6.5': 100 }, observacoes: '' }
    },
    parecer: 'Há possibilidade de continuidade.'
  };
  const draft = structuredClone(finalized);
  Object.assign(draft, { id: 'rascunho-2026', status: 'rascunho', finalizedAt: null, parecer: '' });
  draft.respostas.q4.niveis['4.2'] = null;
  const finalizedV2 = structuredClone(finalized);
  Object.assign(finalizedV2, { id: 'mostra-v2', rubricVersion: '2.0' });
  finalizedV2.respostas.q1.niveis = { '1.1': 75, '1.2': 100 };
  finalizedV2.respostas.q3.niveis = { '3.1': 50, '3.2': 100 };
  finalizedV2.respostas.q4.niveis = { '4.1': 0 };
  const draftV2 = structuredClone(finalizedV2);
  Object.assign(draftV2, { id: 'rascunho-v2', status: 'rascunho', finalizedAt: null });
  draftV2.respostas.q1.niveis['1.1'] = null;
  const original = { schemaVersion: 1, avaliacoes: [finalized, draft, finalizedV2, draftV2] };
  const storage = mockStorage();
  storage.setItem(Core.key, JSON.stringify(original));
  const session = Core.store(storage);
  assert.equal(session.error, '');
  const [oldFinal, oldDraft] = session.db.avaliacoes;
  const questions = Core.questionsFor(oldFinal);
  assert.equal(questions[0].title, 'Título e resumo');
  assert.deepEqual(questions.map(q => q.items.length), [5, 5, 3, 3, 3, 5]);
  assert.deepEqual(questions.map((_, i) => Core.score(oldFinal, i).value), [6.5, 7.5, 7.5, 5, 8, 10]);
  assert.deepEqual(Core.issues(oldFinal), []);
  assert.deepEqual(Core.issues(oldDraft).map(i => i.step), [3, 6]);
  const [, , savedV2, savedDraftV2] = session.db.avaliacoes;
  assert.deepEqual(Core.questionsFor(savedV2).map((_, i) => Core.score(savedV2, i).value), [8.8, 7.5, 7.5, 0, 8, 10]);
  assert.deepEqual(Core.issues(savedV2), []);
  assert.deepEqual(Core.issues(savedDraftV2).map(i => i.step), [0]);
  assert.deepEqual(session.db, original);

  const recent = Core.create('Nova avaliação');
  recent.respostas.q4.niveis['4.1'] = 43;
  session.db.avaliacoes.push(recent);
  session.save();
  const mixedBackup = JSON.parse(storage.getItem(Core.key));
  assert.deepEqual(Core.validate(mixedBackup), { schemaVersion: 1, avaliacoes: [...original.avaliacoes, recent] });
  assert.deepEqual(Core.store(storage).db, mixedBackup);
  for (const legacy of [oldDraft, savedDraftV2]) {
    const invalid = structuredClone(legacy);
    invalid.respostas.q1.niveis['1.1'] = 33;
    assert.throws(() => Core.validate({schemaVersion: 1, avaliacoes: [invalid]}), /questão 1/);
    const edited = structuredClone(legacy);
    edited.scoreScale = 'tenths';
    edited.respostas.q1.niveis['1.1'] = 16;
    const editedBackup = {schemaVersion: 1, avaliacoes: [edited]};
    assert.deepEqual(Core.validate(JSON.parse(JSON.stringify(editedBackup))), editedBackup);
    assert.equal(Core.score(edited, 1).value, Core.score(legacy, 1).value);
  }
  mixedBackup.avaliacoes[0].rubricVersion = '2.0';
  assert.throws(() => Core.validate(mixedBackup), /questão 1/);
});
