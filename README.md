# Volleybal TurfApp — prototype v0.1

Klikbaar prototype van de turfapp voor de iPad (Safari). Gebouwd volgens het *Technisch functioneel ontwerp v3*, in de stijl van het design system *Volleybal TurfApp*.

**Live:** https://mrhaver.github.io/turven-volleybal/

## Wat werkt
- **Start**: zes tegels; Instellingen en Archief staan uit (komen later).
- **Teams en spelers**: Turfteam (blauw) en Tegenstander (oranje), uitrolmenu met teams, `+ Team toevoegen`, spelers toevoegen/wijzigen/verwijderen. Rugnummer verplicht (1–99), geen dubbele nummers, functies SV/PL/MA/DIA/LIB.
- **Wedstrijd voorbereiden**: gegevens, startopstelling per rotatiepositie, bank, turfkeuzes (aanvinkvakjes), setvorm, eerste service verplicht kiezen.
- **Wedstrijd**: scorebord (A links, B rechts), speelveld (B boven, A onder), UIT-zones en NET, serviceballetje, compact actiemenu na aantikken van een speler, ballocatie via menu of door een zone aan te tikken.
  - Servicefout → punt tegenstander. Ace, aanvalspunt, blokpunt → voorstel dat je bevestigt; Punt A/B hergebruikt dat voorstel (geen dubbel punt).
  - Serviceovername roteert alleen het team dat de service wint. Service A/B corrigeren zonder punt of rotatie.
  - Bescherming tegen een dubbele tik op Punt A/B.
  - Set-einde (25 en 2 verschil; beslissende set 15) wordt voorgesteld en pas na bevestiging afgesloten.
  - Wissel, libero (gaat automatisch eruit als hij naar voren zou roteren), time-out (als aangevinkt), Ongedaan (herstelt score, service, rotatie en acties).
- **Statistieken**: per speler en actie, afgeleid uit hetzelfde gebeurtenissenlog als de score.

## Nog niet
- **Opslaan**: alles staat alleen in het geheugen van het tabblad. Herladen = alles weg. De knop Opslaan zegt dat eerlijk.
- Archief, Excel-export, instellingen en regelprofielen, regelcontrole op wissels, dubbelfout, nieuwe opstelling per set.

## Opbouw
Statische site zonder build-stap:
- `index.html`
- `css/tokens.css` — tokens uit het design system
- `css/components.css` — componentstijlen uit het design system
- `css/app.css` — schermindeling
- `js/app.js` — toestand, puntentelling en schermen

Lokaal bekijken: `python3 -m http.server` in deze map en open http://localhost:8000.
