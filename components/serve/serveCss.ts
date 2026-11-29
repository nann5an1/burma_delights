export const SERVE_CSS = `
.topping {
  display: flex; align-items: center; gap: 8px; min-height: 46px; padding: 0 14px; width: 100%; box-sizing: border-box;
  font: 400 21px var(--font-kalam), cursive; color: var(--bd-outline); background: none; border: 0; cursor: pointer;
  position: relative; isolation: isolate; text-align: left;
}
.topping::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--bd-rice); border-radius: 3px;
  filter: url(#rough); box-shadow: 2px 3px 0 rgba(90,58,34,0.25);
}
.topping:hover::before { background: #fbf1de; }
.topping[aria-pressed="true"]::before { background: #B9C98A; }
.topping .tick { width: 18px; flex: none; font-weight: 700; }
.topping:focus-visible { outline: 3px dashed var(--bd-chilli); outline-offset: 3px; }
`;
