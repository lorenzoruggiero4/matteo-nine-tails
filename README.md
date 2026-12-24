# Matteo: The Nine Tails Awakening

**[Gioca subito](https://lorenzoruggiero4.github.io/matteo-nine-tails/)**

Un arcade 2D a scorrimento, gratuito, da giocare nel browser su PC e smartphone.
**L'acqua è veleno. La tequila è potere.** Tre livelli, tre poteri, una Volpe a Nove Code e, alla fine, il duello con Danilo l'egoista.

Progetto personale e ironico tra amici. Le bevande sono oggetti magici da cartone animato: nella vita vera bevete responsabilmente (e sì, anche acqua).

## Comandi

| | PC | Smartphone |
|---|---|---|
| Salto (due volte: doppio salto) | ↑ / Spazio | **Salta**, oppure tocco sullo schermo |
| Scivolata / discesa rapida | ↓ | **Scivola**, oppure trascina in giù |
| Potere | X | pulsante centrale |
| Pausa / audio | P o Esc / M | icone in alto |

**Poteri.** Ogni tequila riempie un terzo del cerchio; il pulsante usa il potere più forte disponibile.
33% *Tequila Blast* (un'onda che trasforma l'acqua in vino, 1 coda) · 66% *Fox Speed* (invulnerabile, 2 code) · 100% *Nine Tails Awakening* (trasformazione, colpi automatici, 3-4 code).
Vino = punti e combo, whisky = una vita, nove tequile = i nove simboli del sigillo.

**Duello finale.** Danilo lancia bicchieri, piatti, sedie (salta), cucchiaini, ciabatte e telefoni (scivola). Il suo *Balletto Incantatore* scambia salto e scivolata; un rutto spezza l'incantesimo. I poteri diventano: 33% *Super Rutto*, 66% *Mega Rutto*, 100% *Nani Mariachi*.

## Avviarlo in locale

Nessuna installazione e nessun passaggio di build. Serve solo Node:

    node tests/serve.mjs      # poi apri http://localhost:8080

(Aprire `index.html` con un doppio clic non basta: i moduli JavaScript richiedono un server.)

## Aggiornare il gioco

GitHub Pages pubblica direttamente il ramo `main`: modifica un file, fai commit e push, dopo un paio di minuti il link è aggiornato.

Se vuoi che tutti ricevano subito la novità, prima del commit lancia `node tests/bump.mjs <numero>`: aumenta la versione mostrata in alto a sinistra ed evita copie vecchie nei browser.

| Cosa vuoi cambiare | File |
|---|---|
| Colori e tratti di Matteo | `src/look.js` (forme: `src/matteo-art.js`) |
| Testi, battute, durata, difficoltà, ostacoli | `src/levels.js` |
| Attacchi della Volpe | `src/boss.js` |
| Duello con Danilo | `src/duel.js` (disegni: `src/danilo-art.js`) |
| Regole, poteri, scene e finale | `src/game.js` |
| Scenari | `src/worlds.js` |
| Oggetti ed effetti | `src/art.js` |
| Musica e suoni | `src/audio.js` |
| Schermate e pulsanti | `index.html`, `css/style.css`, `src/ui.js` |

`tests/bot.js` è un bot che gioca da solo: dalla console del browser, dopo averlo incollato, `__bot()`.

## Costi, dati, licenze

Costo zero: nessun server, API, database, account, pubblicità o tracciamento. Record e preferenza audio restano nel browser di chi gioca.
Grafica, musica ed effetti sono originali e generati dal codice. Componenti inclusi: [Phaser 3](https://phaser.io) (MIT), font Dela Gothic One e Zen Maru Gothic (SIL OFL 1.1, licenze in `fonts/`).
Nessuna fotografia è contenuta nel repository.
