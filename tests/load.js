'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Minimal stand-in for the DOM so the browser script runs unchanged in Node.
function element(extra = {}) {
  const classes = new Set();
  const listeners = {};
  const el = {
    children: [], dataset: {}, textContent: '', innerHTML: '', value: '', disabled: false,
    style: { setProperty(name, value) { this[name] = value; } },
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    emit(type, event = {}) { (listeners[type] || []).forEach((fn) => fn(event)); },
    appendChild(child) { this.children.push(...(child.isFragment ? child.children : [child])); return child; },
    replaceChildren(...next) { this.children = next; },
    querySelectorAll() { return this.children; },
    querySelector() { return null; },
    setAttribute() {},
    getAttribute() { return null; },
    ...extra,
  };
  return el;
}

function load() {
  const byId = {};
  const buttons = ['rock', 'paper', 'scissors'].map((choice) => element({ dataset: { choice } }));
  const math = Object.create(Math);
  const context = {
    Math: math,
    setTimeout: () => 0,
    document: {
      body: element(),
      getElementById: (id) => (byId[id] ||= element()),
      querySelectorAll: () => buttons,
    },
  };
  vm.createContext(context);
  const source = fs.readFileSync(path.join(__dirname, '..', 'rps.js'), 'utf8');
  vm.runInContext(source + '\n;globalThis.app = { getWinner, play };', context);
  return {
    ...context.app,
    buttons,
    el: (id) => context.document.getElementById(id),
    // Make the computer pick the given move.
    computerPicks(move) {
      const index = ['rock', 'paper', 'scissors'].indexOf(move);
      math.random = () => (index + 0.5) / 3;
    },
  };
}

module.exports = { load };
