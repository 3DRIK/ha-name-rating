# Hodnotenie mien pre Home Assistant

HACS integrácia: katalóg ~450 slovenských mien (tradičné, netradičné, so zahraničným nádychom),
hodnotenie 0–10 pre každého používateľa HA, vyhľadávanie a rebríček podľa súčtu bodov.

## Inštalácia
1. HACS → ⋮ → *Custom repositories* → pridaj repozitár (kategória *Integration*) → nainštaluj.
2. Reštartuj Home Assistant.
3. *Nastavenia → Zariadenia a služby → Pridať integráciu → Hodnotenie mien*.
4. V bočnej lište sa objaví panel **Hodnotenie mien** (dostupný aj pre nie-adminov).

## Karta (voliteľné)
```yaml
type: custom:name-rating-card
default_tab: rate        # rate | search | top
top: 25                  # počet riadkov v rebríčku
show_tabs: true
show_gender_filter: true
```

## Režimy
- **Hodnotiť** – zobrazí sa náhodné meno, ktoré si ešte neohodnotil; klik na 0–10 uloží hodnotenie a hneď príde ďalšie. „Preskočiť“ ho vynechá, „zmeniť“ opraví posledné hodnotenie.
- **Hľadať** – vyhľadávanie bez ohľadu na diakritiku; klik na meno otvorí stupnicu, hodnotenie sa dá zmeniť alebo odstrániť.
- **Pridanie mena** – ak meno v zozname chýba, v „Hľadať“ sa pod výsledkami ponúkne jeho pridanie (♀ / ♂ / ⚥). Vlastné mená má v zozname každý; odstrániť ich môže ten, kto ich pridal, alebo admin.
- **Obľúbené** – hviezdička ★ pri mene (pri hodnotení, vo vyhľadávaní aj v rebríčku) je osobná; v rebríčku je prepínač „Len obľúbené“.
- **Rebríček** – mená zoradené podľa súčtu bodov všetkých používateľov (pri rovnosti podľa priemeru). Klik na riadok ukáže, kto koľko dal.

Hodnotenia sa ukladajú do `.storage/name_rating.ratings` (viazané na používateľa HA).
Zoznam mien upravíš v `custom_components/name_rating/names.py`.
