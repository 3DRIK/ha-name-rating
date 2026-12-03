"""Hodnotenie mien – HACS integrácia pre Home Assistant."""
from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .api import NameRatingStore, async_register_commands
from .const import CARD_URL, DOMAIN, PANEL_URL_PATH, VERSION

_FLAG = f"{DOMAIN}_static_registered"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    store = NameRatingStore(hass)
    await store.async_load()
    hass.data[DOMAIN] = store

    if not hass.data.get(_FLAG):
        async_register_commands(hass)
        js = Path(__file__).parent / "frontend" / "name-rating-card.js"
        await hass.http.async_register_static_paths(
            [StaticPathConfig(CARD_URL, str(js), cache_headers=False)]
        )
        frontend.add_extra_js_url(hass, f"{CARD_URL}?v={VERSION}")
        hass.data[_FLAG] = True

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="name-rating-panel",
        frontend_url_path=PANEL_URL_PATH,
        module_url=f"{CARD_URL}?v={VERSION}",
        sidebar_title="Hodnotenie mien",
        sidebar_icon="mdi:baby-face-outline",
        require_admin=False,
        config={},
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL_URL_PATH)
    hass.data.pop(DOMAIN, None)
    return True
