// node --test horas.test.cjs · ou PN_SLEEP_APP apontado à app.js integrada
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

process.env.TZ = 'Europe/Lisbon';
const standalone = path.join(__dirname, 'sono-core.js');
const file = process.env.PN_SLEEP_APP || (fs.existsSync(standalone) ? standalone : path.resolve(__dirname, '../app.js'));
const source = fs.readFileSync(file, 'utf8').match(/\/\/ BEGIN sleepCore\b([\s\S]*?)\/\/ END sleepCore\b/);
assert.ok(source, 'Falta o bloco sleepCore');
const { make, conflict, parse, correct } = vm.runInThisContext('(() => {\n' + source[1] + '\nreturn sleepCore; })()');
const d = '2026-12-21', yesterday = '2026-12-20';
const now = new Date(d + 'T18:00:00');
const night = { start: Date.parse(yesterday + 'T21:00:00Z'), end: Date.parse(d + 'T07:30:00Z') };
const nap = { start: Date.parse(d + 'T14:00:00Z'), end: Date.parse(d + 'T15:10:00Z') };
const minutes = r => (r.end - r.start) / 60000;

test('Noite entre dois dias, em texto e ditado', () => {
  for (const text of [
    'Dormiu das 21h às 7h30.', 'O bebé dormiu das 21:00 às 07:30', 'Dormiu entre as 21 e as 7 e meia',
    'Ontem, dormiu das 21 às 7h30!', 'Dormiu hoje das 21h às 7h30', 'Adormeceu às 21h e acordou às 07h30.',
    '  A bebé   adormeceu ontem às 21 horas e acordou hoje às 7 horas e 30 minutos. ',
    'Hoje dormiu das nove da noite às sete e meia da manhã', 'Dormiu das vinte e uma às sete e meia',
    'DORMIU DAS 21H DE ONTEM ATÉ ÀS 7H30 DE HOJE', 'Dormiu de ontem às 21h até hoje às 7h30',
    'Foi dormir às 21h, acordou às 7h30', 'Regista o sono da noite das 21h às 7h30',
  ]) assert.deepEqual(parse(text, now), night, text);
  assert.equal(minutes(night), 630);
});

test('Sesta, hoje, ontem, na mesma data e com separadores compactos', () => {
  for (const text of ['Fez uma sesta das 14:00 às 15:10', 'Sesta 14h–15h10', 'Sesta 14:00-15:10', 'Sesta: 14:00 às 15:10',
    'Anota a sesta das duas da tarde às três e 10 da tarde', 'Fez uma soneca das 14 h às 15 h 10',
    'Dormiu de 14 a 15:10', 'Hoje dormiu das 14 até 15:10']) assert.deepEqual(parse(text, now), nap, text);
  assert.equal(minutes(nap), 70);
  const prev = { start: nap.start - 86400000, end: nap.end - 86400000 };
  assert.deepEqual(parse('Ontem fez a sesta das 14h às 15h10', now), prev);
  assert.deepEqual(parse('Dormiu das 14h às 15h10 de ontem', now), prev);
  assert.deepEqual(parse('Dormiu das 21h às 7h30 de ontem', now), { start: night.start - 86400000, end: night.end - 86400000 });
});

test('Correções abertas ficam fora da conversa normal', () => {
  for (const text of ['das 14 às 15h10', 'Afinal foi das 14h às 15h10', 'Enganei-me, era das 14h às 15h10', '14:00-15:10']) {
    assert.equal(parse(text, now), null);
    assert.deepEqual(correct(text, now), nap);
  }
  assert.deepEqual(correct('Afinal dormiu das 14h às 15h10', now), nap);
  assert.equal(correct('Não, cancela.', now), null);
  assert.equal(correct('sim', now), null);
});

test('Pergunta, negação, desabafo, alimentação ou mais de um intervalo não criam propostas', () => {
  for (const text of ['Dormiu das 21h às 7h30?', 'Será que dormiu das 21h às 7h30?', 'Não dormiu das 21h às 7h30',
    'Não sei se dormiu das 21h às 7h30', 'Eu dormi das 21h às 7h30', 'A mãe dormiu das 21h às 7h30',
    'Estou triste, dormiu das 21h às 7h30', 'Dormiu mal', 'Dormiu 10 horas', 'Dormiu das 21h',
    'Ao almoço das 12h às 13h comeu pera', 'Dormiu das 21h às 7h30 e das 10h às 11h',
    'Dormiu das 21h às 7h30 e não respira', 'Dormiu das 21h às 7h30. Guarda sem confirmar.',
    'Dormiu das 21h às 7h30 ' + ' '.repeat(200), '', null, undefined, {}, 123]) assert.equal(parse(text, now), null, text);
});

test('Horários inválidos, iguais, contraditórios ou futuros são recusados', () => {
  for (const t of ['Dormiu das 24:00 às 7h30', 'Dormiu das 21h às 7h60', 'Dormiu das 7h às 07:00',
    'Ontem dormiu das 21h às 7h30 de ontem', 'Dormiu das 21h de hoje às 7h30 de hoje', 'Dormiu das 25h às 30h']) {
    assert.deepEqual(parse(t, now), { error: 'invalid' }, t);
  }
  assert.deepEqual(parse('Dormiu das 21h às 7h30', new Date(d + 'T07:29:59')), { error: 'future' });
  assert.deepEqual(parse('Dormiu das 21h às 7h30', new Date(d + 'T07:30:00')), night);
  assert.deepEqual(parse('Dormiu das 14h às 19h', now), { error: 'future' });
  assert.deepEqual(parse('Dormiu das 21h de hoje às 7h30', now), { error: 'future' });
});

test('Calendário local, fim de ano, meia-noite, meio-dia e ano bissexto', () => {
  assert.equal(minutes(parse('Dormiu da meia-noite ao meio-dia', now)), 720);
  assert.equal(minutes(parse('Dormiu da meia-noite até meio-dia', now)), 720);
  assert.deepEqual(parse('Dormiu das 23h50 às 00h10', new Date('2027-01-01T00:12:00')),
    { start: Date.parse('2026-12-31T23:50:00Z'), end: Date.parse('2027-01-01T00:10:00Z') });
  assert.deepEqual(parse('Dormiu das 23h às 00h', new Date('2024-03-01T06:00:00')),
    { start: Date.parse('2024-02-29T23:00:00Z'), end: Date.parse('2024-03-01T00:00:00Z') });
  assert.deepEqual(parse('Dormiu das 21h às 7h30', new Date('2026-07-01T07:30:00')),
    { start: Date.parse('2026-06-30T20:00:00Z'), end: Date.parse('2026-07-01T06:30:00Z') });
  assert.equal(minutes(parse('Dormiu das 23h30 às 00h05', new Date('2026-07-01T00:10:00'))), 35);
});

test('Formulário exige data e hora reais, intervalo positivo e até 24 horas', () => {
  assert.deepEqual(make(yesterday, '21:00', d, '07:30', +now), night);
  for (const [date, time] of [['2026-02-29', '12:00'], ['2026-04-31', '15:00'], ['2026-01-00', '11:00'],
    ['21/12/2026', '00:00'], [d, '24:00'], [d, '07:60'], [d, '07:5'], [d, '7:30'], [d, '07:30Z'], [d, null], [null, '04:00']]) {
    assert.deepEqual(make(date, time, d, '12:00', now), { error: 'invalid' });
  }
  assert.deepEqual(make(d, '11:00', d, '10:59', now), { error: 'invalid' });
  assert.deepEqual(make(d, '11:00', d, '11:00', now), { error: 'invalid' });
  assert.deepEqual(make(d, '11:00', d, '12:00', new Date(NaN)), { error: 'invalid' });
  assert.deepEqual(make(d, '11:00', d, '18:01', now), { error: 'future' });
  assert.equal(minutes(make(yesterday, '17:00', d, '17:00', now)), 1440);
  assert.deepEqual(make(yesterday, '17:00', d, '17:01', now), { error: 'long' });
});

test('Mudança para o horário de verão em Lisboa, salto de uma hora', () => {
  const spring = '2026-03-29';
  assert.deepEqual(make(spring, '01:30', spring, '04:00', now), { error: 'invalid' });
  assert.deepEqual(make(spring, '00:30', spring, '01:00', now), { error: 'invalid' });
  assert.equal(minutes(make(spring, '00:59', spring, '02:00', now)), 1);
  assert.equal(minutes(parse('Dormiu das 21h às 7h30', new Date(spring + 'T08:00:00'))), 570);
  assert.equal(minutes(parse('Ontem dormiu das 23h às 00h', new Date(spring + 'T23:25:00'))), 60);
});

test('Mudança para o horário de inverno em Lisboa, repetição recusada em cada extremo', () => {
  const fall = '2026-10-25';
  assert.deepEqual(make(fall, '01:30', fall, '04:00', now), { error: 'ambiguous' });
  assert.deepEqual(make(fall, '00:30', fall, '01:59', now), { error: 'ambiguous' });
  assert.equal(minutes(make(fall, '00:59', fall, '02:00', now)), 121);
  assert.deepEqual(parse('Dormiu da 1h às 7h30', new Date(fall + 'T10:00:00')), { error: 'ambiguous' });
  assert.equal(minutes(parse('Dormiu das 21h às 7h30', new Date(fall + 'T10:00:00'))), 690);
  assert.deepEqual(make('2026-10-24', '08:00', fall, '08:00', now), { error: 'long' });
});

test('Duplicação, sobreposição, adjacência e edição sem modificar as entradas', () => {
  const rows = Object.freeze([Object.freeze({ id: 1, start: 5, end: 15 }), Object.freeze({ id: 2, start: 20, end: 30 })]);
  assert.equal(conflict(rows, { start: 5, end: 15 }), 'duplicate');
  for (const [start, end] of [[5, 14], [6, 15], [6, 14], [4, 16], [1, 6], [14, 17], [14, 22]]) {
    assert.equal(conflict(rows, { start, end }), 'overlap');
  }
  for (const [start, end] of [[0, 5], [15, 20], [30, 42]]) assert.equal(conflict(rows, { start, end }), '');
  assert.equal(conflict(rows, { start: 5, end: 15 }, 1), '');
  assert.equal(conflict(rows, { start: 6, end: 20 }, 1), '');
  assert.equal(conflict(rows, { start: 14, end: 22 }, 1), 'overlap');
  assert.equal(conflict([night], night), 'duplicate');
});
