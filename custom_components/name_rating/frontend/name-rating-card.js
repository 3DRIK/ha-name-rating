/* Hodnotenie mien – karta (custom:name-rating-card) + panel (name-rating-panel) */

const TABS = { rate: "Hodnotiť", search: "Hľadať", top: "Rebríček" };
const GENDERS = { all: "Všetky", f: "Ženské", m: "Mužské" };
const CATS = { trad: "Tradičné", rare: "Netradičné", foreign: "Zahraničné", custom: "Vlastné" };
const SYMBOL = { f: "♀", m: "♂", u: "⚥" };
const MIN_ALL = 5; // filter: všetky hlasy aspoň toľko
const MEDALS = ["🥇", "🥈", "🥉"];

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const color = (s) => `hsl(${s * 12} 70% 55%)`;
const votesWord = (n) => (n === 1 ? "hlas" : n >= 2 && n <= 4 ? "hlasy" : "hlasov");

const STYLE = `
:host{display:block}
*{box-sizing:border-box}
.wrap{background:linear-gradient(145deg,#1a1f2e,#1e2438);border-radius:16px;padding:16px;color:#e5e9f5;
  font-family:var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif);box-shadow:0 4px 18px rgba(0,0,0,.25)}
.tabs{display:flex;gap:4px;background:rgba(255,255,255,.05);padding:4px;border-radius:12px}
.tab{flex:1;border:0;background:transparent;color:#9aa4bf;padding:10px 6px;border-radius:9px;font:inherit;font-weight:500;cursor:pointer}
.tab.on{background:#60a5fa;color:#0b1220}
.chips{display:flex;gap:6px;margin:12px 0 4px}
.chip{border:1px solid rgba(255,255,255,.12);background:transparent;color:#9aa4bf;padding:5px 12px;border-radius:999px;font:inherit;font-size:13px;cursor:pointer}
.chip.on{border-color:#60a5fa;color:#60a5fa;background:rgba(96,165,250,.12)}
.hint{text-align:center;color:#9aa4bf;padding:36px 8px;line-height:1.6}
.name{font-size:42px;font-weight:700;text-align:center;margin:22px 0 8px;letter-spacing:.5px;word-break:break-word}
.tags{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.tag{font-size:12px;padding:3px 10px;border-radius:999px;background:rgba(96,165,250,.15);color:#60a5fa;white-space:nowrap}
.progress{height:4px;background:rgba(255,255,255,.08);border-radius:4px;margin:18px 0 4px;overflow:hidden}
.progress>i{display:block;height:100%;background:#60a5fa;transition:width .3s}
.pinfo{font-size:12px;color:#7b86a3;text-align:right}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:14px 0 8px}
.sc{aspect-ratio:1;border-radius:12px;border:1px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);
  color:#fff;font:inherit;font-size:18px;font-weight:600;cursor:pointer;padding:0;transition:transform .08s}
.sc:active{transform:scale(.92)}
.sc.cur{background:var(--c);color:#0b1220}
.busy .sc{opacity:.5;pointer-events:none}
.scale{display:flex;justify-content:space-between;font-size:11px;color:#7b86a3;padding:0 2px}
.actions{display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:13px;color:#9aa4bf;gap:8px;flex-wrap:wrap}
.link{background:none;border:0;color:#60a5fa;font:inherit;cursor:pointer;padding:4px 0}
.search{width:100%;margin:12px 0 8px;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.12);
  background:rgba(255,255,255,.05);color:#e5e9f5;font:inherit;font-size:16px;outline:none}
.search:focus{border-color:#60a5fa}
.row{border-radius:12px;background:rgba(255,255,255,.04);margin-bottom:6px;padding:0 12px}
.row.open{background:rgba(96,165,250,.08)}
.rowtop{display:flex;align-items:center;gap:10px;padding:11px 0;cursor:pointer}
.rn{font-weight:600;font-size:16px}
.meta{margin-left:auto;font-size:12px;color:#9aa4bf;text-align:right}
.pill{min-width:30px;text-align:center;padding:3px 8px;border-radius:999px;font-weight:700;font-size:14px;border:1px solid var(--c,rgba(255,255,255,.2));color:var(--c,#9aa4bf);margin-left:auto}
.meta+.sum,.sum{font-size:20px;font-weight:700;color:#60a5fa;min-width:34px;text-align:right}
.rank{width:30px;text-align:center;font-size:18px;color:#9aa4bf;font-weight:600}
.voters{display:flex;flex-wrap:wrap;gap:6px;padding:0 0 12px}
.vchip{font-size:12px;padding:3px 10px;border-radius:999px;border:1px solid var(--c);color:#e5e9f5}
.vchip b{color:var(--c)}
.star{background:none;border:0;padding:2px 4px;font-size:20px;line-height:1;color:#5b6480;cursor:pointer}
.star.on{color:#fbbf24}
.nm{display:flex;align-items:center;justify-content:center;gap:8px}
.addbox{margin-top:10px;padding:14px;border-radius:12px;border:1px dashed rgba(96,165,250,.5);font-size:14px;color:#9aa4bf}
.addbox b{color:#e5e9f5}
.gbtns{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.gbtn{flex:1;min-width:90px;padding:9px 6px;border-radius:10px;border:1px solid #60a5fa;background:rgba(96,165,250,.12);color:#60a5fa;font:inherit;cursor:pointer}
.toolbar{display:flex;justify-content:flex-end;gap:16px;flex-wrap:wrap;margin-top:8px}
.err{color:#f87171;text-align:center;padding:8px;font-size:13px}
`;

class NameRatingCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._cfg = { top: 25, default_tab: "rate", show_tabs: true, show_gender_filter: true };
    this._tab = "rate";
    this._gender = "all";
    this._cur = null;
    this._last = null;
    this._busy = false;
    this._err = null;
    this._q = "";
    this._results = [];
    this._open = null;
    this._board = null;
    this._boardOpen = null;
    this._onlyFav = false;
    this._allMin = false;
    this._addErr = null;
    this._timer = null;
    this._built = false;
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("input", (e) => {
      if (e.target.id === "q") this._onQuery(e.target.value);
    });
  }

  setConfig(config) {
    this._cfg = { ...this._cfg, ...(config || {}) };
    this._tab = TABS[this._cfg.default_tab] ? this._cfg.default_tab : "rate";
    this._build();
    if (this._hass) this._enterTab();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first && this._built) this._enterTab();
  }

  getCardSize() {
    return 7;
  }
  static getStubConfig() {
    return {};
  }

  /* ---------- shell ---------- */
  _build() {
    const tabs = this._cfg.show_tabs
      ? `<div class="tabs">${Object.entries(TABS)
          .map(([k, v]) => `<button class="tab" data-act="tab" data-tab="${k}">${v}</button>`)
          .join("")}</div>`
      : "";
    const chips = this._cfg.show_gender_filter
      ? `<div class="chips">${Object.entries(GENDERS)
          .map(([k, v]) => `<button class="chip" data-act="gender" data-g="${k}">${v}</button>`)
          .join("")}</div>`
      : "";
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="wrap">${tabs}${chips}<div id="body"></div></div>`;
    this._built = true;
    this._sync();
  }

  _sync() {
    this.shadowRoot.querySelectorAll(".tab").forEach((el) => el.classList.toggle("on", el.dataset.tab === this._tab));
    this.shadowRoot.querySelectorAll(".chip").forEach((el) => el.classList.toggle("on", el.dataset.g === this._gender));
  }

  get _body() {
    return this.shadowRoot.getElementById("body");
  }

  _ws(type, extra = {}) {
    return this._hass.callWS({ type: `name_rating/${type}`, ...extra });
  }

  _enterTab() {
    this._sync();
    if (this._tab === "rate") this._loadNext();
    else if (this._tab === "search") this._paintSearch();
    else this._loadBoard();
  }

  /* ---------- events ---------- */
  _click(e) {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const d = t.dataset;
    switch (d.act) {
      case "tab":
        this._tab = d.tab;
        this._enterTab();
        break;
      case "gender":
        this._gender = d.g;
        this._cur = null;
        this._sync();
        if (this._tab === "search") this._runSearch();
        else this._enterTab();
        break;
      case "score":
        this._score(d.name, d.score, d.ctx);
        break;
      case "skip":
        this._loadNext(this._cur && this._cur.name);
        break;
      case "redo":
        if (this._last) {
          this._cur = { ...this._cur, ...this._last, my: this._last.score };
          this._paintRate();
        }
        break;
      case "toggle":
        this._open = this._open === d.name ? null : d.name;
        this._paintResults();
        break;
      case "fav":
        this._fav(d.name, d.ctx);
        break;
      case "addname":
        this._addName(d.g);
        break;
      case "remname":
        this._removeName(d.name);
        break;
      case "allmin":
        this._allMin = !this._allMin;
        this._loadBoard();
        break;
      case "onlyfav":
        this._onlyFav = !this._onlyFav;
        this._loadBoard();
        break;
      case "btoggle":
        this._boardOpen = this._boardOpen === d.name ? null : d.name;
        this._paintBoard();
        break;
    }
  }

  /* ---------- favourites + custom names ---------- */
  _star(name, fav, ctx) {
    return `<button class="star ${fav ? "on" : ""}" title="Obľúbené" data-act="fav" data-ctx="${ctx}" data-name="${esc(name)}">${fav ? "★" : "☆"}</button>`;
  }

  async _fav(name, ctx) {
    const find = () =>
      ctx === "rate" ? this._cur : (ctx === "search" ? this._results : this._board || []).find((x) => x.name === name);
    const row = find();
    if (!row) return;
    const value = !row.fav;
    try {
      await this._ws("favorite", { name, value });
    } catch (e) {
      return;
    }
    row.fav = value;
    if (ctx === "rate") this._paintRate();
    else if (ctx === "search") this._paintResults();
    else {
      if (this._onlyFav && !value) this._board = this._board.filter((x) => x.name !== name);
      this._paintBoard();
    }
  }

  async _addName(gender) {
    try {
      const r = await this._ws("add_name", { name: this._q, gender });
      this._addErr = null;
      this._q = r.name;
      this._open = r.name;
      this._gender = "all";
      this._sync();
      const input = this.shadowRoot.getElementById("q");
      if (input) input.value = r.name;
      await this._runSearch();
    } catch (e) {
      this._addErr = (e && e.message) || "Meno sa nepodarilo pridať";
      this._paintResults();
    }
  }

  async _removeName(name) {
    if (!confirm(`Odstrániť vlastné meno „${name}“ vrátane všetkých hodnotení?`)) return;
    try {
      await this._ws("remove_name", { name });
      this._results = this._results.filter((x) => x.name !== name);
      this._open = null;
      this._paintResults();
    } catch (e) {
      this._addErr = (e && e.message) || "Chyba";
      this._paintResults();
    }
  }

  /* ---------- rate mode ---------- */
  async _loadNext(exclude) {
    this._busy = true;
    this._err = null;
    if (!this._cur) this._paintRate();
    try {
      this._cur = await this._ws("next", { gender: this._gender, ...(exclude ? { exclude } : {}) });
    } catch (e) {
      this._err = (e && e.message) || "Chyba spojenia";
    }
    this._busy = false;
    if (this._tab === "rate") this._paintRate();
  }

  async _score(name, raw, ctx) {
    if (this._busy) return;
    const score = raw === "clear" ? null : Number(raw);
    if (ctx === "rate") {
      this._busy = true;
      this._paintRate();
      try {
        this._last = await this._ws("rate", { name, score });
      } catch (e) {
        this._err = (e && e.message) || "Chyba";
        this._busy = false;
        this._paintRate();
        return;
      }
      this._busy = false;
      await this._loadNext();
    } else {
      try {
        const r = await this._ws("rate", { name, score });
        const row = this._results.find((x) => x.name === name);
        if (row) row.my = r.score;
        this._paintResults();
      } catch (e) {
        /* ignore */
      }
    }
  }

  _grid(name, ctx, current) {
    return `<div class="grid">${Array.from({ length: 11 }, (_, i) =>
      `<button class="sc ${current === i ? "cur" : ""}" style="--c:${color(i)}" data-act="score" data-ctx="${ctx}" data-name="${esc(name)}" data-score="${i}">${i}</button>`
    ).join("")}</div>`;
  }

  _tags(m) {
    return `<span class="tag">${SYMBOL[m.gender] || ""} ${CATS[m.category] || ""}</span>`;
  }

  _paintRate() {
    const b = this._body;
    if (!b) return;
    const c = this._cur;
    if (!c) {
      b.innerHTML = this._err ? `<div class="err">${esc(this._err)}</div>` : `<div class="hint">Načítavam…</div>`;
      return;
    }
    if (!c.name) {
      b.innerHTML = `<div class="hint">🎉 Všetky mená v tomto zozname máš ohodnotené.<br>Hodnotenie môžeš zmeniť cez „Hľadať“.</div>`;
      return;
    }
    const pct = c.total ? Math.round((c.rated / c.total) * 100) : 0;
    const last = this._last
      ? `<span>Naposledy: <b>${esc(this._last.name)}</b> ${this._last.score === null ? "–" : this._last.score}
         <button class="link" data-act="redo">zmeniť</button></span>`
      : "<span></span>";
    b.innerHTML = `
      <div class="${this._busy ? "busy" : ""}">
        <div class="nm"><div class="name">${esc(c.name)}</div>${this._star(c.name, c.fav, "rate")}</div>
        <div class="tags">${this._tags(c)}</div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="pinfo">${c.rated} / ${c.total} ohodnotených</div>
        ${this._grid(c.name, "rate", c.my ?? null)}
        <div class="scale"><span>0 = nepáči sa</span><span>10 = super</span></div>
        <div class="actions">${last}<button class="link" data-act="skip">Preskočiť ›</button></div>
        ${this._err ? `<div class="err">${esc(this._err)}</div>` : ""}
      </div>`;
  }

  /* ---------- search mode ---------- */
  _paintSearch() {
    const b = this._body;
    b.innerHTML = `<input id="q" class="search" type="search" placeholder="Hľadaj meno…" autocomplete="off" value="${esc(this._q)}"><div id="results"></div>`;
    this._paintResults();
    if (this._q.trim() && !this._results.length) this._runSearch();
  }

  _onQuery(v) {
    this._q = v;
    this._addErr = null;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._runSearch(), 180);
  }

  async _runSearch() {
    if (!this._q.trim()) {
      this._results = [];
      return this._paintResults();
    }
    try {
      this._results = await this._ws("search", { query: this._q, gender: this._gender });
    } catch (e) {
      this._results = [];
    }
    this._paintResults();
  }

  _paintResults() {
    const el = this.shadowRoot.getElementById("results");
    if (!el) return;
    const q = this._q.trim();
    if (!q) {
      el.innerHTML = `<div class="hint">Začni písať meno…</div>`;
      return;
    }
    const rows = this._results
      .map((r) => {
        const open = this._open === r.name;
        const my = r.my === null || r.my === undefined ? null : r.my;
        return `<div class="row ${open ? "open" : ""}">
          <div class="rowtop" data-act="toggle" data-name="${esc(r.name)}">
            <span class="rn">${esc(r.name)}</span>${this._tags(r)}${this._star(r.name, r.fav, "search")}
            <span class="pill" ${my !== null ? `style="--c:${color(my)}"` : ""}>${my === null ? "–" : my}</span>
          </div>
          ${open ? this._grid(r.name, "search", my) +
            `<div class="actions" style="margin:0 0 10px">${
              my !== null ? `<button class="link" data-act="score" data-ctx="search" data-name="${esc(r.name)}" data-score="clear">Odstrániť hodnotenie</button>` : "<span></span>"
            }${r.removable ? `<button class="link" style="color:#f87171" data-act="remname" data-name="${esc(r.name)}">Odstrániť meno</button>` : ""}</div>` : ""}
        </div>`;
      })
      .join("");
    const exact = this._results.some((r) => r.name.toLowerCase() === q.toLowerCase());
    const add = exact
      ? ""
      : `<div class="addbox">${this._results.length ? "Nenašlo sa tvoje meno?" : "Nič sa nenašlo."}
          Pridaj <b>${esc(q)}</b> ako:
          <div class="gbtns">
            <button class="gbtn" data-act="addname" data-g="f">♀ Ženské</button>
            <button class="gbtn" data-act="addname" data-g="m">♂ Mužské</button>
            <button class="gbtn" data-act="addname" data-g="u">⚥ Oboje</button>
          </div>
          ${this._addErr ? `<div class="err">${esc(this._addErr)}</div>` : ""}
        </div>`;
    el.innerHTML = rows + add;
  }

  /* ---------- leaderboard ---------- */
  async _loadBoard() {
    this._board = null;
    this._paintBoard();
    const top = Number(this._cfg.top) || 25;
    try {
      // pri filtri "všetky hlasy >= MIN_ALL" stiahneme viac riadkov a orežeme až po filtrovaní
      const rows = await this._ws("leaderboard", {
        gender: this._gender,
        limit: this._allMin ? 500 : top,
        only_fav: this._onlyFav,
      });
      this._board = this._allMin
        ? rows.filter((r) => r.count > 0 && r.votes.every((v) => v.score >= MIN_ALL)).slice(0, top)
        : rows;
    } catch (e) {
      this._board = [];
    }
    if (this._tab === "top") this._paintBoard();
  }

  _paintBoard() {
    const b = this._body;
    if (!b) return;
    const tool = `<div class="toolbar"><button class="link" data-act="allmin">${this._allMin ? "✓" : "○"} Všetky hlasy ≥ ${MIN_ALL}</button><button class="link" data-act="onlyfav">${this._onlyFav ? "★ Len obľúbené" : "☆ Len obľúbené"}</button></div>`;
    if (this._board === null) {
      b.innerHTML = tool + `<div class="hint">Načítavam…</div>`;
      return;
    }
    if (!this._board.length) {
      b.innerHTML = tool + `<div class="hint">${
        this._onlyFav ? "Zatiaľ nemáš žiadne obľúbené – označ meno hviezdičkou ★." : this._allMin ? `Žiadne meno nemá všetky hlasy aspoň ${MIN_ALL}.` : "Zatiaľ nikto nič neohodnotil."
      }</div>`;
      return;
    }
    b.innerHTML = tool + this._board
      .map((r, i) => {
        const open = this._boardOpen === r.name;
        const meta = r.count ? `ø ${r.avg} · ${r.count} ${votesWord(r.count)}` : "bez hlasov";
        return `<div class="row ${open ? "open" : ""}">
          <div class="rowtop" data-act="btoggle" data-name="${esc(r.name)}">
            <span class="rank">${MEDALS[i] || i + 1}</span>
            <span class="rn">${esc(r.name)}</span>${this._star(r.name, r.fav, "top")}
            <span class="meta">${meta}${r.fav_count > 1 ? ` · ★ ${r.fav_count}×` : ""}</span>
            <span class="sum">${r.sum}</span>
          </div>
          ${open ? `<div class="voters">${r.votes
            .map((v) => `<span class="vchip" style="--c:${color(v.score)}">${esc(v.user)} <b>${v.score}</b></span>`)
            .join("") || "<span class='meta'>Bez hodnotení</span>"}</div>` : ""}
        </div>`;
      })
      .join("");
  }
}

class NameRatingPanel extends HTMLElement {
  connectedCallback() {
    if (this._card) return;
    this.style.cssText = "display:block;min-height:100%;background:var(--primary-background-color)";
    this.innerHTML = `
      <div style="display:flex;align-items:center;height:56px;padding:0 8px;background:var(--app-header-background-color,var(--primary-color));color:var(--app-header-text-color,#fff)">
        <ha-menu-button></ha-menu-button>
        <div style="font-size:20px;margin-left:8px">Hodnotenie mien</div>
      </div>
      <div id="host" style="max-width:640px;margin:0 auto;padding:16px"></div>`;
    this._menu = this.querySelector("ha-menu-button");
    this._card = document.createElement("name-rating-card");
    this._card.setConfig({});
    this.querySelector("#host").appendChild(this._card);
    this._apply();
  }
  _apply() {
    if (!this._card) return;
    if (this._hass) {
      this._card.hass = this._hass;
      if (this._menu) this._menu.hass = this._hass;
    }
    if (this._menu) this._menu.narrow = this._narrow;
  }
  set hass(h) {
    this._hass = h;
    this._apply();
  }
  set narrow(n) {
    this._narrow = n;
    this._apply();
  }
  set panel(_) {}
  set route(_) {}
}

if (!customElements.get("name-rating-card")) customElements.define("name-rating-card", NameRatingCard);
if (!customElements.get("name-rating-panel")) customElements.define("name-rating-panel", NameRatingPanel);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "name-rating-card")) {
  window.customCards.push({
    type: "name-rating-card",
    name: "Hodnotenie mien",
    description: "Hodnotenie mien 0–10, vyhľadávanie a rebríček.",
  });
}
