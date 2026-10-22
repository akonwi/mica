// React edition: every code block's JSX | HTML switch moves together, and
// the choice is remembered. The switches are plain m-tabs (tabs.js).
const KEY = 'mica-code-syntax';
const switches = () => document.querySelectorAll('m-tabs.code-switch');
const apply = index => { for (const tabs of switches()) if (tabs.selectedIndex !== index) tabs.select(index); };

await customElements.whenDefined('m-tabs');
try { const saved = Number(localStorage.getItem(KEY)); if (saved) apply(saved); } catch { /* storage may be unavailable */ }
document.addEventListener('m-on-change', event => {
  if (!(event.target instanceof Element) || !event.target.matches('m-tabs.code-switch')) return;
  apply(event.detail.index);
  try { localStorage.setItem(KEY, String(event.detail.index)); } catch { /* storage may be unavailable */ }
});
