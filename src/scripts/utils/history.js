/**
 * history.js — стек undo/redo для состояния стикера (AGENTS.MD §6.1).
 * Храним JSON-снимки — дёшево и надёжно.
 */
export class History {
  constructor(maxSize = 50) {
    this.maxSize = maxSize;
    this.stack = [];
    this.index = -1;
    this.listeners = [];
  }

  onChange(fn) {
    this.listeners.push(fn);
  }

  #notify() {
    this.listeners.forEach((fn) => fn(this));
  }

  reset(state) {
    this.stack = [JSON.stringify(state)];
    this.index = 0;
    this.#notify();
  }

  push(state) {
    const snap = JSON.stringify(state);
    if (snap === this.stack[this.index]) return;
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(snap);
    if (this.stack.length > this.maxSize) this.stack.shift();
    this.index = this.stack.length - 1;
    this.#notify();
  }

  get canUndo() {
    return this.index > 0;
  }

  get canRedo() {
    return this.index < this.stack.length - 1;
  }

  undo() {
    if (!this.canUndo) return null;
    this.index--;
    this.#notify();
    return JSON.parse(this.stack[this.index]);
  }

  redo() {
    if (!this.canRedo) return null;
    this.index++;
    this.#notify();
    return JSON.parse(this.stack[this.index]);
  }
}
