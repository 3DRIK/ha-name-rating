"""Úložisko a WebSocket API pre Hodnotenie mien."""
from __future__ import annotations

import random
import unicodedata
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import DOMAIN, STORAGE_KEY, STORAGE_VERSION
from .names import CATALOG

GENDER = vol.In(["all", "f", "m"])
MAX_NAME_LEN = 30


def _norm(text: str) -> str:
    """Bez diakritiky a malými písmenami (pre vyhľadávanie)."""
    decomposed = unicodedata.normalize("NFD", text.casefold())
    return "".join(c for c in decomposed if unicodedata.category(c) != "Mn")


def _gender_ok(meta: dict[str, Any], gender: str) -> bool:
    return gender == "all" or meta["gender"] in (gender, "u")


class NameRatingStore:
    """Hodnotenia, vlastné mená a obľúbené."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.ratings: dict[str, dict[str, int]] = {}  # meno -> {uid: 0-10}
        self.users: dict[str, str] = {}  # uid -> zobrazované meno
        self.custom: dict[str, dict[str, str]] = {}  # meno -> {gender, added_by}
        self.favorites: dict[str, list[str]] = {}  # uid -> [mená]

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        self.ratings = data.get("ratings", {})
        self.users = data.get("users", {})
        self.custom = data.get("custom", {})
        self.favorites = data.get("favorites", {})

    def _data(self) -> dict[str, Any]:
        return {
            "ratings": self.ratings,
            "users": self.users,
            "custom": self.custom,
            "favorites": self.favorites,
        }

    def _save(self) -> None:
        self._store.async_delay_save(self._data, 2)

    # --- katalóg ---
    def catalog(self) -> dict[str, dict[str, Any]]:
        merged: dict[str, dict[str, Any]] = dict(CATALOG)
        for name, c in self.custom.items():
            merged[name] = {"gender": c["gender"], "category": "custom"}
        return merged

    def public(self, name: str, uid: str, is_admin: bool) -> dict[str, Any]:
        """Verejné metadáta mena pre frontend."""
        meta = self.catalog()[name]
        custom = name in self.custom
        return {
            "gender": meta["gender"],
            "category": meta["category"],
            "removable": custom and (is_admin or self.custom[name].get("added_by") == uid),
            "fav": self.is_fav(name, uid),
        }

    @callback
    def add_name(self, name: str, gender: str, uid: str) -> None:
        self.custom[name] = {"gender": gender, "added_by": uid}
        self._save()

    @callback
    def remove_name(self, name: str) -> None:
        self.custom.pop(name, None)
        self.ratings.pop(name, None)
        for favs in self.favorites.values():
            if name in favs:
                favs.remove(name)
        self._save()

    # --- hodnotenia ---
    @callback
    def set_score(self, name: str, uid: str, user_name: str, score: int | None) -> None:
        self.users[uid] = user_name
        if score is None:
            self.ratings.get(name, {}).pop(uid, None)
            if name in self.ratings and not self.ratings[name]:
                del self.ratings[name]
        else:
            self.ratings.setdefault(name, {})[uid] = score
        self._save()

    def score_of(self, name: str, uid: str) -> int | None:
        return self.ratings.get(name, {}).get(uid)

    # --- obľúbené ---
    def is_fav(self, name: str, uid: str) -> bool:
        return name in self.favorites.get(uid, [])

    def fav_count(self, name: str) -> int:
        return sum(1 for favs in self.favorites.values() if name in favs)

    @callback
    def set_fav(self, name: str, uid: str, value: bool) -> None:
        favs = self.favorites.setdefault(uid, [])
        if value and name not in favs:
            favs.append(name)
        elif not value and name in favs:
            favs.remove(name)
        self._save()


def _store(hass: HomeAssistant) -> NameRatingStore:
    return hass.data[DOMAIN]


@websocket_api.websocket_command(
    {
        vol.Required("type"): "name_rating/next",
        vol.Optional("gender", default="all"): GENDER,
        vol.Optional("exclude"): str,
    }
)
@callback
def ws_next(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    cat = store.catalog()
    pool = [n for n, m in cat.items() if _gender_ok(m, msg["gender"])]
    unrated = [n for n in pool if store.score_of(n, uid) is None]
    candidates = [n for n in unrated if n != msg.get("exclude")] or unrated
    result: dict[str, Any] = {"name": None, "rated": len(pool) - len(unrated), "total": len(pool)}
    if candidates:
        name = random.choice(candidates)
        result.update(name=name, my=None, **store.public(name, uid, connection.user.is_admin))
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "name_rating/rate",
        vol.Required("name"): str,
        vol.Required("score"): vol.Any(None, vol.All(int, vol.Range(min=0, max=10))),
    }
)
@callback
def ws_rate(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    name = msg["name"]
    if name not in store.catalog():
        connection.send_error(msg["id"], "unknown_name", "Neznáme meno")
        return
    store.set_score(name, uid, connection.user.name or "?", msg["score"])
    connection.send_result(
        msg["id"],
        {"name": name, "score": msg["score"], **store.public(name, uid, connection.user.is_admin)},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "name_rating/search",
        vol.Required("query"): str,
        vol.Optional("gender", default="all"): GENDER,
        vol.Optional("limit", default=40): vol.All(int, vol.Range(min=1, max=200)),
    }
)
@callback
def ws_search(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    q = _norm(msg["query"]).strip()
    starts: list[str] = []
    contains: list[str] = []
    cat = store.catalog()
    if q:
        for name, meta in cat.items():
            if not _gender_ok(meta, msg["gender"]):
                continue
            nn = _norm(name)
            if nn.startswith(q):
                starts.append(name)
            elif q in nn:
                contains.append(name)
    names = (sorted(starts, key=_norm) + sorted(contains, key=_norm))[: msg["limit"]]
    connection.send_result(
        msg["id"],
        [
            {"name": n, "my": store.score_of(n, uid), **store.public(n, uid, connection.user.is_admin)}
            for n in names
        ],
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "name_rating/leaderboard",
        vol.Optional("gender", default="all"): GENDER,
        vol.Optional("limit", default=25): vol.All(int, vol.Range(min=1, max=500)),
        vol.Optional("only_fav", default=False): bool,
    }
)
@callback
def ws_leaderboard(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    cat = store.catalog()
    names = set(store.ratings)
    if msg["only_fav"]:
        names = set(store.favorites.get(uid, []))
    rows = []
    for name in names:
        meta = cat.get(name)
        if not meta or not _gender_ok(meta, msg["gender"]):
            continue
        votes = store.ratings.get(name, {})
        if not votes and not msg["only_fav"]:
            continue
        total = sum(votes.values())
        rows.append(
            {
                "name": name,
                "gender": meta["gender"],
                "category": meta["category"],
                "sum": total,
                "count": len(votes),
                "avg": round(total / len(votes), 2) if votes else 0,
                "fav": store.is_fav(name, uid),
                "fav_count": store.fav_count(name),
                "votes": sorted(
                    ({"user": store.users.get(u, "?"), "score": s} for u, s in votes.items()),
                    key=lambda v: -v["score"],
                ),
            }
        )
    rows.sort(key=lambda r: (-r["sum"], -r["avg"], _norm(r["name"])))
    connection.send_result(msg["id"], rows[: msg["limit"]])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "name_rating/favorite",
        vol.Required("name"): str,
        vol.Required("value"): bool,
    }
)
@callback
def ws_favorite(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    if msg["name"] not in store.catalog():
        connection.send_error(msg["id"], "unknown_name", "Neznáme meno")
        return
    store.set_fav(msg["name"], uid, msg["value"])
    connection.send_result(msg["id"], {"name": msg["name"], "fav": msg["value"]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "name_rating/add_name",
        vol.Required("name"): str,
        vol.Required("gender"): vol.In(["f", "m", "u"]),
    }
)
@callback
def ws_add_name(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    name = " ".join(msg["name"].strip().split())
    if not (2 <= len(name) <= MAX_NAME_LEN) or not name[0].isalpha() or not all(
        c.isalpha() or c in " -'" for c in name
    ):
        connection.send_error(msg["id"], "invalid_name", "Neplatné meno (len písmená, 2–30 znakov)")
        return
    name = name[0].upper() + name[1:]
    existing = next((n for n in store.catalog() if _norm(n) == _norm(name)), None)
    if existing:
        connection.send_error(msg["id"], "exists", f"Meno „{existing}“ už v zozname je")
        return
    store.add_name(name, msg["gender"], uid)
    connection.send_result(msg["id"], {"name": name, **store.public(name, uid, connection.user.is_admin)})


@websocket_api.websocket_command(
    {vol.Required("type"): "name_rating/remove_name", vol.Required("name"): str}
)
@callback
def ws_remove_name(hass: HomeAssistant, connection, msg) -> None:
    store, uid = _store(hass), connection.user.id
    name = msg["name"]
    if name not in store.custom:
        connection.send_error(msg["id"], "not_custom", "Odstrániť sa dajú len vlastné mená")
        return
    if not (connection.user.is_admin or store.custom[name].get("added_by") == uid):
        connection.send_error(msg["id"], "forbidden", "Meno môže odstrániť len ten, kto ho pridal")
        return
    store.remove_name(name)
    connection.send_result(msg["id"], {"name": name})


def async_register_commands(hass: HomeAssistant) -> None:
    for handler in (
        ws_next, ws_rate, ws_search, ws_leaderboard, ws_favorite, ws_add_name, ws_remove_name,
    ):
        websocket_api.async_register_command(hass, handler)
