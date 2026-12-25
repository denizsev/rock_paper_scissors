'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('rock beats scissors', () => {
  assert.strictEqual(load().getWinner('rock', 'scissors'), 'player');
});

test('paper beats rock', () => {
  assert.strictEqual(load().getWinner('paper', 'rock'), 'player');
});

test('scissors beats paper', () => {
  assert.strictEqual(load().getWinner('scissors', 'paper'), 'player');
});

test('the reversed pairs go to the computer', () => {
  const { getWinner } = load();
  assert.strictEqual(getWinner('scissors', 'rock'), 'computer');
  assert.strictEqual(getWinner('rock', 'paper'), 'computer');
  assert.strictEqual(getWinner('paper', 'scissors'), 'computer');
});

test('same move is a draw and changes no score', () => {
  const app = load();
  app.computerPicks('rock');
  app.play('rock');
  assert.match(app.el('result').innerHTML, /Draw!/);
  assert.strictEqual(app.el('playerScore').textContent, '');
  assert.strictEqual(app.el('computerScore').textContent, '');
});

test('a won round adds one point to the player', () => {
  const app = load();
  app.computerPicks('scissors');
  app.play('rock');
  assert.strictEqual(app.el('playerScore').textContent, 1);
  assert.strictEqual(app.el('computerScore').textContent, 0);
});

test('three points end the game and lock the move buttons', () => {
  const app = load();
  app.computerPicks('scissors');
  for (let i = 0; i < 3; i++) app.play('rock');
  assert.match(app.el('result').innerHTML, /You won the game!/);
  assert.ok(app.buttons.every((b) => b.disabled));
  app.play('rock');
  assert.strictEqual(app.el('playerScore').textContent, 3);
});

test('the computer can win the game', () => {
  const app = load();
  app.computerPicks('paper');
  for (let i = 0; i < 3; i++) app.play('rock');
  assert.match(app.el('result').innerHTML, /Computer won the game!/);
});

test('restart resets the scores and unlocks the buttons', () => {
  const app = load();
  app.computerPicks('scissors');
  for (let i = 0; i < 3; i++) app.play('rock');
  app.el('restart').emit('click');
  assert.strictEqual(app.el('playerScore').textContent, '0');
  assert.strictEqual(app.el('result').textContent, 'Choose your move');
  assert.ok(app.buttons.every((b) => !b.disabled));
  app.play('rock');
  assert.strictEqual(app.el('playerScore').textContent, 1);
});

test('clicking a move button plays that move', () => {
  const app = load();
  app.computerPicks('rock');
  app.buttons[1].emit('click');
  assert.match(app.el('result').innerHTML, /paper beats rock/);
});
