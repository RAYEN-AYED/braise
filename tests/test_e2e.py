"""Tests de bout en bout Braise — lancer : python tests/test_e2e.py (Playwright requis)."""
import pathlib, re, datetime
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
VIEWPORTS = {
    "Desktop 1440×900": dict(viewport={"width": 1440, "height": 900}),
    "Mobile 390×844": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
}
results = []


def open_page(ctx):
    pg = ctx.new_page()
    pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.on("console", lambda m: pg.errs.append(m.text) if m.type == "error" else None)
    pg.goto(URL)
    pg.wait_for_timeout(1600)
    return pg


def no_overflow(pg):
    w = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    assert w <= 0, f"débordement horizontal de {w}px"


def table(pg, tid):
    return pg.locator(f'.table[data-id="{tid}"]')


def resa(pg, name):
    return pg.locator(".resa", has_text=name)


# ---------- Tests ----------
def t_kpis(pg, mobile):
    expect(pg.locator("#kpiCovers")).to_have_text("31")
    expect(pg.locator("#kpiOccupancy")).to_have_text("41")
    assert re.sub(r"\D", "", pg.inner_text("#kpiRevenue")) == "4860"
    expect(pg.locator("#kpiTickets")).to_have_text("5")
    label = pg.text_content("#todayLabel")
    assert "Service du soir" in label


def t_nav_and_hint(pg, mobile):
    for a in ["#salle", "#cuisine", "#carte", "#chiffres"]:
        assert pg.locator(a).count() == 1
    if mobile:
        expect(pg.locator(".only-touch")).to_be_visible()
        expect(pg.locator(".only-desk")).to_be_hidden()
    else:
        expect(pg.locator(".nav a")).to_have_count(4)
        pg.click('.nav a[href="#carte"]')
        pg.wait_for_timeout(900)
        assert pg.evaluate("document.querySelector('#carte').getBoundingClientRect().top") < 200


def t_legend(pg, mobile):
    expect(pg.locator('#legend li[data-status="free"] b')).to_have_text("10")
    expect(pg.locator('#legend li[data-status="busy"] b')).to_have_text("5")
    expect(pg.locator(".table")).to_have_count(17)


def t_zone_filter(pg, mobile):
    pg.click('#zoneFilter [data-zone="terrasse"]')
    expect(pg.locator(".table:visible")).to_have_count(4)
    expect(pg.locator('#zoneFilter [data-zone="terrasse"]')).to_have_attribute("aria-pressed", "true")
    pg.click('#zoneFilter [data-zone="bar"]')
    expect(pg.locator(".table:visible")).to_have_count(3)
    pg.click('#zoneFilter [data-zone="all"]')
    expect(pg.locator(".table:visible")).to_have_count(17)


def t_table_modal(pg, mobile):
    table(pg, "T3").click()
    expect(pg.locator("#tableModal")).to_be_visible()
    expect(pg.locator("#tmTitle")).to_have_text("Table T3")
    expect(pg.locator("#tmGuest")).to_contain_text("Famille Aubert")
    no_overflow(pg)
    pg.click('#tmStatus [data-status="bill"]')
    expect(pg.locator("#tableModal")).to_be_hidden()
    expect(table(pg, "T3")).to_have_attribute("data-status", "bill")
    expect(pg.locator(".toast").last).to_contain_text("addition")


def t_modal_escape_and_close(pg, mobile):
    table(pg, "T1").click()
    expect(pg.locator("#tableModal")).to_be_visible()
    expect(pg.locator("#tmFree")).to_be_disabled()
    pg.keyboard.press("Escape")
    expect(pg.locator("#tableModal")).to_be_hidden()
    table(pg, "T1").click()
    pg.locator("#tableModal .modal-x").click()
    expect(pg.locator("#tableModal")).to_be_hidden()


def t_free_table(pg, mobile):
    table(pg, "T6").click()
    pg.click("#tmFree")
    expect(table(pg, "T6")).to_have_attribute("data-status", "free")
    expect(pg.locator("#kpiOccupancy")).to_have_text("35")


def t_free_booked_table_unplaces_resa(pg, mobile):
    table(pg, "T8").click()
    pg.click("#tmFree")
    expect(resa(pg, "Hugo Lambert").locator('[data-act="place"]')).to_be_visible()


def t_place_with_button(pg, mobile):
    r = resa(pg, "Sofia Benali")
    r.locator('[data-act="place"]').click()
    expect(pg.locator("#placingBanner")).to_be_visible()
    expect(pg.locator("#placingText")).to_contain_text("Sofia Benali")
    assert pg.locator(".table.can-place").count() == 10
    table(pg, "T7").click()
    expect(pg.locator("#placingBanner")).to_be_hidden()
    expect(table(pg, "T7")).to_have_attribute("data-status", "booked")
    expect(table(pg, "T7")).to_contain_text("Sofia Benali")
    expect(resa(pg, "Sofia Benali").locator(".resa-tag")).to_have_text("T7")
    expect(pg.locator("#kpiOccupancy")).to_have_text("47")


def t_place_refused(pg, mobile):
    resa(pg, "Nadia Ferhat").locator('[data-act="place"]').click()
    assert pg.locator(".table.can-place").count() == 1  # seule T5 (6 places) convient
    table(pg, "T1").click()
    expect(pg.locator(".toast.bad").last).to_contain_text("trop petite")
    expect(table(pg, "T1")).to_have_attribute("data-status", "free")
    expect(pg.locator("#placingBanner")).to_be_visible()
    pg.click("#cancelPlacing")
    expect(pg.locator("#placingBanner")).to_be_hidden()


def t_place_escape(pg, mobile):
    resa(pg, "Elsa Vidal").locator('[data-act="place"]').click()
    expect(pg.locator("#placingBanner")).to_be_visible()
    pg.keyboard.press("Escape")
    expect(pg.locator("#placingBanner")).to_be_hidden()
    table(pg, "T11").click()
    expect(pg.locator("#tableModal")).to_be_visible()  # hors placement : la fiche s'ouvre


def t_unplace(pg, mobile):
    resa(pg, "Hugo Lambert").locator('[data-act="unplace"]').click()
    expect(table(pg, "T8")).to_have_attribute("data-status", "free")
    expect(resa(pg, "Hugo Lambert").locator('[data-act="place"]')).to_be_visible()


def t_drag_resa(pg, mobile):
    if mobile:
        return "remplacé par « Placer » sur mobile (testé)"
    resa(pg, "Thomas Girard").drag_to(table(pg, "T10"))
    expect(table(pg, "T10")).to_have_attribute("data-status", "booked")
    expect(table(pg, "T10")).to_contain_text("Thomas Girard")
    resa(pg, "Karim Haddad").drag_to(table(pg, "T3"))  # occupée : refusé
    expect(table(pg, "T3")).to_have_attribute("data-status", "busy")
    expect(pg.locator(".toast.bad").last).to_contain_text("pas libre")


def t_kitchen_advance(pg, mobile):
    expect(pg.locator('[data-count-for="todo"]')).to_have_text("2")
    pg.locator('.ticket[data-id="k1"] .advance').click()
    expect(pg.locator('[data-drop="cooking"] .ticket[data-id="k1"]')).to_be_visible()
    pg.locator('.ticket[data-id="k1"] .advance').click()
    expect(pg.locator('[data-drop="ready"] .ticket[data-id="k1"]')).to_be_visible()
    expect(pg.locator('.ticket[data-id="k1"] .advance')).to_contain_text("Envoyer")
    pg.locator('.ticket[data-id="k1"] .advance').click()
    expect(pg.locator('.ticket[data-id="k1"]')).to_have_count(0)
    expect(pg.locator("#kpiServed")).to_have_text("15 envoyés ce soir")
    expect(pg.locator("#kpiTickets")).to_have_text("4")


def t_kitchen_late_and_empty(pg, mobile):
    expect(pg.locator('.ticket[data-id="k3"] .timer')).to_have_class(re.compile("late"))
    pg.locator('.ticket[data-id="k5"] .advance').click()
    expect(pg.locator('[data-drop="ready"] .col-empty')).to_be_visible()


def t_kitchen_drag(pg, mobile):
    if mobile:
        return "remplacé par « Avancer » sur mobile (testé)"
    pg.locator('.ticket[data-id="k2"]').drag_to(pg.locator('[data-drop="ready"]'))
    expect(pg.locator('[data-drop="ready"] .ticket[data-id="k2"]')).to_be_visible()
    expect(pg.locator('[data-count-for="ready"]')).to_have_text("2")


def t_menu_tabs(pg, mobile):
    expect(pg.locator(".dish")).to_have_count(16)
    pg.click('#menuTabs [data-cat="dessert"]')
    expect(pg.locator(".dish")).to_have_count(3)
    expect(pg.locator("#menuCount")).to_have_text("3 plats")
    pg.focus('#menuTabs [data-cat="dessert"]')
    pg.keyboard.press("ArrowRight")
    expect(pg.locator('#menuTabs [data-cat="vin"]')).to_have_attribute("aria-selected", "true")
    expect(pg.locator(".dish")).to_have_count(4)
    pg.keyboard.press("Home")
    expect(pg.locator(".dish")).to_have_count(16)


def t_menu_search(pg, mobile):
    pg.fill("#menuSearch", "cepes")
    expect(pg.locator(".dish")).to_have_count(1)
    expect(pg.locator(".dish h3")).to_have_text("Risotto aux cèpes")
    pg.fill("#menuSearch", "zzz")
    expect(pg.locator("#menuEmpty")).to_be_visible()
    pg.fill("#menuSearch", "")
    expect(pg.locator(".dish")).to_have_count(16)


def t_menu_filters(pg, mobile):
    pg.locator("#fVeg + span").click()
    pg.click('#menuTabs [data-cat="plat"]')
    expect(pg.locator(".dish")).to_have_count(2)
    pg.locator("#fGf + span").click()
    expect(pg.locator(".dish")).to_have_count(2)
    pg.locator("#fVeg + span").click()
    expect(pg.locator(".dish")).to_have_count(4)


def t_menu_availability(pg, mobile):
    expect(pg.locator("#menuCount")).to_have_text("16 plats · 1 épuisé")
    sw = pg.locator('.dish[data-id="m5"] .switch')
    sw.click()
    expect(pg.locator('.dish[data-id="m5"]')).to_have_class(re.compile("off"))
    expect(pg.locator('.dish[data-id="m5"] .switch')).to_have_attribute("aria-checked", "false")
    expect(pg.locator("#menuCount")).to_have_text("16 plats · 2 épuisés")
    pg.locator('.dish[data-id="m8"] .switch').click()
    expect(pg.locator('.dish[data-id="m8"] .sold')).to_have_count(0)


def t_booking_validation(pg, mobile):
    pg.click("#openBooking")
    expect(pg.locator("#bookingModal")).to_be_visible()
    pg.click('#bookingForm [type="submit"]')
    expect(pg.locator("#bkNameErr")).to_contain_text("nom")
    expect(pg.locator("#bkPhoneErr")).to_contain_text("invalide")
    expect(pg.locator("#bkTimeErr")).to_contain_text("heure")
    expect(pg.locator("#bkName")).to_have_attribute("aria-invalid", "true")
    expect(pg.locator("#bkName")).to_be_focused()
    pg.fill("#bkName", "Camille Rivière")
    expect(pg.locator("#bkNameErr")).to_be_empty()
    pg.fill("#bkPhone", "1234")
    expect(pg.locator("#bkPhoneErr")).not_to_be_empty()
    no_overflow(pg)
    pg.keyboard.press("Escape")
    expect(pg.locator("#bookingModal")).to_be_hidden()


def t_booking_stepper(pg, mobile):
    pg.click("#openBooking")
    for _ in range(12):
        pg.click('.step[data-step="1"]')
    expect(pg.locator("#bkGuests")).to_have_value("10")
    for _ in range(12):
        pg.click('.step[data-step="-1"]')
    expect(pg.locator("#bkGuests")).to_have_value("1")


def t_booking_success(pg, mobile):
    pg.click("#openBooking")
    pg.fill("#bkName", "Camille Rivière")
    pg.fill("#bkPhone", "06 12 34 56 78")
    pg.select_option("#bkTime", "19:30")
    pg.click('.step[data-step="1"]')
    pg.fill("#bkNote", "Terrasse")
    pg.click('#bookingForm [type="submit"]')
    expect(pg.locator("#bookingModal")).to_be_hidden()
    expect(pg.locator(".resa").first).to_contain_text("Camille Rivière")
    expect(pg.locator(".resa").first).to_contain_text("3 pers.")
    expect(pg.locator("#resaCount")).to_have_text("9")
    expect(pg.locator("#kpiCovers")).to_have_text("34")
    expect(pg.locator(".toast").last).to_contain_text("Réservation confirmée")
    resa(pg, "Camille Rivière").locator('[data-act="place"]').click()
    table(pg, "T13").click()
    expect(table(pg, "T13")).to_contain_text("Camille Rivière")


def t_theme(pg, mobile):
    assert pg.get_attribute("html", "data-theme") == "dark"
    pg.click("#themeToggle")
    assert pg.get_attribute("html", "data-theme") == "light"
    expect(pg.locator("#themeToggle")).to_have_attribute("aria-label", "Passer en thème sombre")
    pg.reload(); pg.wait_for_timeout(400)
    assert pg.get_attribute("html", "data-theme") == "light", "thème non mémorisé"
    bg = pg.evaluate("getComputedStyle(document.body).backgroundColor")
    assert bg == "rgb(247, 241, 232)", bg
    pg.click("#themeToggle")
    pg.reload(); pg.wait_for_timeout(400)
    assert pg.get_attribute("html", "data-theme") == "dark"


def t_chart(pg, mobile):
    pg.locator("#chiffres").scroll_into_view_if_needed()
    pg.wait_for_timeout(900)
    expect(pg.locator("#chart")).to_have_class(re.compile("in"))
    expect(pg.locator(".bar")).to_have_count(7)
    assert re.sub(r"\D", "", pg.inner_text("#chartTotal")) == "29430"
    expect(pg.locator("#chartPeak")).to_contain_text("Samedi")
    pg.click('[data-metric="couverts"]')
    pg.wait_for_timeout(800)
    assert re.sub(r"\D", "", pg.inner_text("#chartTotal")) == "643"
    expect(pg.locator("#chartUnit")).to_have_text(" couverts")
    expect(pg.locator('[data-metric="couverts"]')).to_have_attribute("aria-pressed", "true")
    pg.locator(".bar").nth(4).focus()
    expect(pg.locator("#chartTip")).to_be_visible()
    expect(pg.locator("#chartTip")).to_have_text("Vendredi · 128 couverts")
    w = pg.evaluate("document.querySelector('#topList .track i').style.width")
    assert w == "100%", w


def t_keyboard(pg, mobile):
    pg.locator('.table[data-id="T2"]').focus()
    pg.keyboard.press("Enter")
    expect(pg.locator("#tableModal")).to_be_visible()
    for _ in range(8):
        pg.keyboard.press("Tab")
    inside = pg.evaluate("document.querySelector('#tableModal').contains(document.activeElement)")
    assert inside, "le focus sort de la modale"
    pg.keyboard.press("Escape")
    expect(pg.locator('.table[data-id="T2"]')).to_be_focused()


def t_no_errors_no_overflow(pg, mobile):
    for y in range(0, pg.evaluate("document.body.scrollHeight"), 700):
        pg.evaluate(f"window.scrollTo(0,{y})")
        pg.wait_for_timeout(60)
    no_overflow(pg)
    assert not pg.errs, pg.errs


TESTS = [
    ("Indicateurs du service (compteurs animés)", t_kpis),
    ("Navigation et aide adaptée à l'appareil", t_nav_and_hint),
    ("Légende et plan de salle (17 tables)", t_legend),
    ("Filtre par zone", t_zone_filter),
    ("Fiche table + changement de statut", t_table_modal),
    ("Fermeture des modales (Échap, ×)", t_modal_escape_and_close),
    ("Libérer une table", t_free_table),
    ("Libérer une table réservée remet la réservation en attente", t_free_booked_table_unplaces_resa),
    ("Placer une réservation (bouton / tactile)", t_place_with_button),
    ("Placement refusé si table trop petite", t_place_refused),
    ("Annuler un placement avec Échap", t_place_escape),
    ("Retirer une réservation de sa table", t_unplace),
    ("Glisser-déposer réservation → table", t_drag_resa),
    ("Cuisine : avancer un ticket jusqu'à l'envoi", t_kitchen_advance),
    ("Cuisine : ticket en retard et colonne vide", t_kitchen_late_and_empty),
    ("Cuisine : glisser-déposer entre colonnes", t_kitchen_drag),
    ("Carte : onglets (clic + flèches clavier)", t_menu_tabs),
    ("Carte : recherche sans accents + état vide", t_menu_search),
    ("Carte : filtres végétarien / sans gluten", t_menu_filters),
    ("Carte : disponibilité d'un plat", t_menu_availability),
    ("Réservation : validation du formulaire", t_booking_validation),
    ("Réservation : compteur de couverts (1 à 10)", t_booking_stepper),
    ("Réservation : ajout puis placement", t_booking_success),
    ("Thème clair/sombre mémorisé", t_theme),
    ("Graphique animé, bascule et infobulle", t_chart),
    ("Clavier : ouverture de table et focus piégé", t_keyboard),
    ("Aucune erreur console, aucun débordement", t_no_errors_no_overflow),
]


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for vp_name, opts in VIEWPORTS.items():
            mobile = "Mobile" in vp_name
            for name, fn in TESTS:
                ctx = browser.new_context(**opts)
                pg = open_page(ctx)
                try:
                    note = fn(pg, mobile)
                    if pg.errs:
                        raise AssertionError("erreur console : " + pg.errs[0])
                    results.append((vp_name, name, True, note or ""))
                except Exception as e:
                    results.append((vp_name, name, False, ((str(e).strip().splitlines() or [type(e).__name__])[0][:220])))
                ctx.close()
        browser.close()

    ok = sum(r[2] for r in results)
    lines = [
        "# Résultats des tests — Braise", "",
        f"Date : {datetime.date.today().isoformat()}  ",
        "Outil : Playwright (Chromium), tests de bout en bout  ",
        f"**{ok}/{len(results)} tests réussis**", "",
    ]
    for vp in VIEWPORTS:
        sub = [r for r in results if r[0] == vp]
        lines += [f"## {vp} — {sum(r[2] for r in sub)}/{len(sub)}", "", "| Test | Résultat | Note |", "|---|---|---|"]
        lines += [f"| {r[1]} | {'✅' if r[2] else '❌'} | {r[3]} |" for r in sub]
        lines.append("")
    (ROOT / "tests" / "RESULTATS.md").write_text("\n".join(lines), encoding="utf-8")
    for r in results:
        print(("OK  " if r[2] else "FAIL"), r[0], "|", r[1], "|", r[3])
    print(f"{ok}/{len(results)}")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
