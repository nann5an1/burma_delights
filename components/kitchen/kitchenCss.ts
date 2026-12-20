export const KITCHEN_CSS = `
.kitchen-zone { position: absolute; top: 226px; margin: 0; font-size: 20px; font-weight: 700; color: var(--bd-sun); letter-spacing: 0.02em; }
.basket-cell {
  position: absolute; width: 110px; height: 112px; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; user-select: none;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  font: 400 15px var(--font-kalam), cursive; line-height: 1.05; color: var(--bd-rice); text-align: center;
}
.basket-cell .dot {
  width: 72px; height: 72px; flex: none; border-radius: 50%; border: 3px solid var(--bd-outline); box-sizing: border-box;
  background: var(--bd-rice); display: flex; align-items: center; justify-content: center; transition: transform 120ms;
}
.basket-cell:hover:not(:disabled) .dot { background: #fbf1de; transform: translateY(-3px); }
.basket-cell.dragging { cursor: grabbing; }
.basket-cell.dragging .dot { opacity: 0.35; }
.basket-cell:disabled { cursor: not-allowed; }
.basket-cell:disabled .dot, .basket-cell:disabled .name { opacity: 0.45; }
.basket-cell.in-pot .dot, .basket-cell.in-bowl .dot { background: #d9c7ae; }
.bowl-handle { position: absolute; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; border-radius: 30px; }
.bowl-handle:focus-visible { outline: 3px dashed var(--bd-sun); outline-offset: 2px; }
.basket-cell .badge {
  position: absolute; right: 12px; top: -4px; min-width: 26px; height: 26px; padding: 0 4px; box-sizing: border-box;
  border-radius: 13px; border: 2px solid var(--bd-outline); background: var(--bd-leaf); color: var(--bd-rice);
  font: 700 14px var(--font-kalam), cursive; display: flex; align-items: center; justify-content: center;
}
.basket-cell .qty {
  position: absolute; left: 2px; top: -6px; height: 22px; padding: 0 6px; box-sizing: border-box; white-space: nowrap;
  border-radius: 4px; border: 2px solid var(--bd-outline); background: var(--bd-sun); color: var(--bd-outline);
  font: 700 13px var(--font-kalam), cursive; line-height: 18px; transform: rotate(-6deg); box-shadow: 1px 2px 0 rgba(90,58,34,0.3);
}
.basket-cell:disabled .qty { opacity: 0.6; }
.basket-cell:focus-visible { outline: 3px dashed var(--bd-sun); outline-offset: 2px; }
.step-mark {
  width: 26px; height: 26px; border-radius: 50%; box-sizing: border-box; flex: none;
  display: inline-flex; align-items: center; justify-content: center; font: 700 15px var(--font-kalam), cursive; line-height: 1;
}
.step-mark.done { background: var(--bd-leaf); color: var(--bd-rice); }
.step-mark.burnt { background: #3e2414; color: #fbe3b0; }
.step-mark.cooking { background: var(--bd-turmeric); color: var(--bd-outline); box-shadow: 0 0 0 3px rgba(232,163,61,0.35); }
.step-mark.now { background: var(--bd-rice); border: 3px solid var(--bd-chilli); color: var(--bd-chilli); }
.step-mark.todo { border: 2px dashed #c59a72; color: var(--bd-ink-soft); }
.step-keyword { font-weight: 700; color: var(--bd-chilli); }
.step-mark.mini { width: 16px; height: 16px; font-size: 11px; }
.step-mark.now.mini { border-width: 2px; }
.legend-item { display: inline-flex; align-items: center; gap: 4px; }
.kitchen-toast {
  position: absolute; left: 190px; top: 672px; width: 900px; z-index: 20; padding: 16px 20px; box-sizing: border-box;
  display: flex; align-items: center; gap: 14px; isolation: isolate; color: var(--bd-outline);
}
.kitchen-ghost { position: absolute; z-index: 10; pointer-events: none; transform: rotate(-6deg); filter: drop-shadow(4px 6px 0 rgba(90,58,34,0.35)); }
.drop-glow { border: 6px dashed var(--bd-sun); box-sizing: border-box; }
.basket-page {
  min-width: 44px; min-height: 36px; padding: 0 10px; border: 0; background: none; cursor: pointer;
  font: 700 20px var(--font-kalam), cursive; color: var(--bd-outline); position: relative; isolation: isolate;
}
.basket-page::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: #d9b48f; border-radius: 3px;
  filter: url(#rough); box-shadow: 2px 2px 0 rgba(90,58,34,0.3);
}
.basket-page[aria-current="page"] { color: var(--bd-rice); }
.basket-page[aria-current="page"]::before { background: var(--bd-chilli); }
.basket-page-dot { position: absolute; right: -4px; top: -4px; width: 12px; height: 12px; border-radius: 50%; background: var(--bd-sun); border: 2px solid var(--bd-outline); }
.basket-page:focus-visible { outline: 3px dashed var(--bd-sun); outline-offset: 3px; }
.tag.kitchen-btn { font-size: 22px; padding: 0 26px; }
.tag.off { color: var(--bd-outline); }
.tag.off::before { background: #d9b48f; box-shadow: 2px 3px 0 rgba(90,58,34,0.25); }
.tag.off:hover::before { background: #d9b48f; }
.tag.kitchen-btn:disabled { cursor: not-allowed; opacity: 0.6; }.kitchen-knife { animation: kitchen-chop 0.4s ease-in-out infinite alternate; transform-origin: 100% 20%; }
@keyframes kitchen-chop { from { transform: translateY(-14px) rotate(-8deg); } to { transform: translateY(46px) rotate(0deg); } }
.kitchen-stir { transform-box: view-box; transform-origin: 640px 452px; animation: kitchen-stir 2.4s linear infinite; }
@keyframes kitchen-stir { to { transform: rotate(360deg); } }
.kitchen-mix { transform-box: fill-box; transform-origin: 50% 70%; animation: kitchen-mix 0.5s ease-in-out infinite alternate; }
@keyframes kitchen-mix { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
.kitchen-steam { animation: kitchen-steam 1.6s ease-in-out infinite alternate; }
@keyframes kitchen-steam { from { opacity: 0.45; transform: translateY(4px); } to { opacity: 0.85; transform: translateY(-4px); } }
.kitchen-warn { animation: kitchen-warn 0.5s ease-in-out infinite alternate; }
@keyframes kitchen-warn { from { opacity: 0.45; } to { opacity: 1; } }
.tag.kitchen-hurry::before { background: var(--bd-turmeric); }
.tag.kitchen-hurry { color: var(--bd-outline); animation: kitchen-hurry 0.5s ease-in-out infinite alternate; }
@keyframes kitchen-hurry { from { scale: 1; } to { scale: 1.06; } }
.kitchen-smoke { animation: kitchen-steam 2.4s ease-in-out infinite alternate; }
@media (prefers-reduced-motion: reduce) {
  .kitchen-steam, .kitchen-stir, .kitchen-knife, .kitchen-mix, .kitchen-warn, .kitchen-smoke, .tag.kitchen-hurry { animation: none; }
  .basket-cell .dot { transition: none; }
}
`;
