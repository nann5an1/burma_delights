export const MARKET_CSS = `
.market-item {
  display: flex; align-items: center; width: 100%; height: 38px; padding: 0 12px; box-sizing: border-box;
  font: 400 19px var(--font-kalam), cursive; line-height: 1; color: var(--bd-outline);
  white-space: nowrap; background: none; border: 0; cursor: pointer; position: relative; isolation: isolate; text-align: left;
}
.market-item > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.market-item.wrong { white-space: normal; line-height: 0.95; }
.market-item.wrong > span { overflow: visible; }
.market-item::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--bd-rice); border-radius: 3px;
  filter: url(#rough); box-shadow: 2px 3px 0 rgba(90,58,34,0.25);
}
.market-item:hover:not(:disabled):not(.got)::before { background: #fbf1de; }
.market-item.got::before { background: #b9c98a; }
.market-item.wrong::before { background: var(--bd-sun); }
.market-item:disabled { cursor: default; }
.market-item[aria-busy="true"] { cursor: progress; }
.market-item:focus-visible { outline: 3px dashed var(--bd-outline); outline-offset: 3px; }
.stall-page {
  min-width: 44px; min-height: 36px; padding: 0 10px; border: 0; background: none; cursor: pointer;
  font: 700 22px var(--font-kalam), cursive; color: var(--bd-rice); position: relative; isolation: isolate;
}
.stall-page::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--bd-ink-soft); border-radius: 3px;
  filter: url(#rough); box-shadow: 2px 2px 0 rgba(90,58,34,0.3);
}
.stall-page:disabled { cursor: default; opacity: 0.35; }
.stall-page:focus-visible { outline: 3px dashed var(--bd-outline); outline-offset: 3px; }
.tag.tag-off { color: var(--bd-outline); }
.tag.tag-off::before { background: #d9b48f; box-shadow: 2px 3px 0 rgba(90,58,34,0.25); }
.tag:disabled { cursor: not-allowed; opacity: 1; }
`;
