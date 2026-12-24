# Ikatz & Euri

A side-scrolling platformer starring two cats, set in one connected house. No dependencies, no build step.

    npm start     # then open http://localhost:5173
    npm test      # walks every route and climbs every ledge with each cat, and checks the rules

| Key | Does |
| --- | --- |
| ← → or A D | walk |
| Space | jump |
| X or J | pounce |
| ↓ or S | get down from a ledge |
| ↑ or W | go through a door (jumps when there isn't one) |
| C or K | switch cat (once Euri has been found) |
| M | meow |
| P / N | pause / all sound (music and FX also have their own buttons) |

    entrance hall <-> hallway <-> living room
                        |              |
                        |              sliding door: balcony
              doors: toilet, bureau, bedroom, kitchen (you start here)

Ikatz pounces further and holds what he catches for 5 seconds. Euri can't hold on, but jumps 1.5 times
as high. The numbers are in `CATS` in `src/sim.js`.

- `src/house.js`: the map: rooms, connections, and where the furniture is. Start here to change a room.
- `src/lang.js`: every text, in 8 languages. The browser's language picks one, or the player does from the menu; `?lang=es` tries another.
- `src/story.js`: the script: scenes as lists of steps, with what the cats think.
- `src/pixelcook.js`: the man at the stove, painted the same way as the pixel cats.
- `src/rooms.js`: how walls, floors and furniture look.
- `src/sim.js`: movement and rules, independent of the browser.
- `src/pixelcats.js`: the pixel-art cats (colours are the `RAMPS` at the top). `src/cats.js`: smooth ones, not used at the moment.
- `src/audio.js`: synthesised sound. `src/main.js`: input, camera, room changes, menus.
- `src/levels.js`: the earlier obstacle levels. Not in the game now; the tests use them to check the rules.
- `src/scenery.js`: furniture and creatures shared by both.
