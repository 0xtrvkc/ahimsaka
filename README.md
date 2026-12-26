# Ahimsaka

A three-lane chase game. Ahimsaka (Aṅgulimāla) runs after the Buddha, who walks at an easy pace and is never caught.

**To play:** double-click `Ahimsaka.html`. It is one file and works offline.

## Controls
Left and right to change lane, up to jump, down to slide, Space to swing the sword, E for the special move when its ring is full, P to pause, M for sound. On a phone, swipe to move and tap to swing. (WASD works too.)

## How it works
- The monk always walks the safe lane, and lotuses mark his steps. Fingers mostly lie over obstacles.
- Two hits cost the shield, then the bow and quiver, and crows take 10 fingers each time. The third hit ends the run.
- Collecting fingers fills the E ring. Lohitapāṇi ("bloody-handed") then cuts through everything for 4 seconds.
- Narrowly missing an obstacle gives a bonus.
- At 999 fingers the ending starts. To finish it, stop pressing anything.
- The background music is monks chanting the Aṅgulimāla Paritta, the words Ahimsaka speaks after he stops. They fall silent when the Buddha tells him to stop.
- On a phone the picture softens slightly before the game ever slows down. The pause screen shows the frame rate. To try phone mode on a computer, open `/?phone` in dev.

## Changing it
    npm install
    npm run dev      # http://localhost:5186, rebuilds on refresh
    npm run build    # writes Ahimsaka.html

On Vercel, import the repo and deploy. `vercel.json` already has the settings.

| File | What is in it |
|---|---|
| `src/builder.js` | Shape builder and the photo-textured surfaces |
| `src/scan/` | The surface scans |
| `src/lore.js` | All story text, everything the characters say, power-ups, hindrances, defeat messages |
| `src/pack/` | The people, animals, props, plants and their pictures, packed small |
| `src/people.js` | Reads the packed people and plays their movements |
| `src/plants.js` | Trees, palms, grass, vines and scanned props |
| `src/maps.js` | The six maps |
| `src/obstacles.js` | Obstacles |
| `src/characters.js` | Ahimsaka, the Buddha, Mantāṇī, animals |
| `src/main.js` | Game rules, camera, controls |
| `src/audio.js` | Music and sound, all generated in code |
| `src/chant.js` | The monks: code that sings the Aṅgulimāla Paritta. No recording is used |
| `tools/` | Scripts that made `src/pack/` from the free source models. Not needed to build the game |
| `test/bot.js` | Play-testing bot, loaded at `/?bot` in dev |

## Credits
Everything borrowed is CC0 (free to use without conditions):

- **Bodies, hair, eyes, eyebrows:** [MakeHuman](http://www.makehumancommunity.org). The beard and moustache are by RehmanPolanski, listed as CC0 in MakeHuman's body parts pack.
- **Movement:** Universal Animation Library by [Quaternius](https://quaternius.com).
- **Surface scans, plants, rocks, pots and baskets:** [Poly Haven](https://polyhaven.com), and some surfaces from ambientCG by way of the spacemarun repo.

The clothes, animals, buildings, weapons, fire, music and sounds are made by this project's own code.

## Sources and liberties
The chase, the farmers' warning, the king's 500 horsemen and "I have stopped" come from the Aṅgulimāla Sutta (MN 86). The teacher at Takkasilā, the thousand fingers, the crows and his mother come from the later commentary tradition. The route through Takkasilā, Sāvatthī, Avīci and Jetavana is the game's invention: in the sutta the chase happens on one road.
