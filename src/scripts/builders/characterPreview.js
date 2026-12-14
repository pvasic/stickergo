/**
 * characterPreview.js — живые превью персонажей для лендинга.
 * Заглушка до подключения риг-движка (задача 3–4).
 */
export function renderPreview(slot, characterId) {
  const fallback = { human: '🧑', fox: '🦊', cat: '🐱', dog: '🐶', bird: '🐦' };
  slot.innerHTML = `<div style="font-size:64px;display:grid;place-items:center;height:100%">${
    fallback[characterId] || '✨'
  }</div>`;
}
