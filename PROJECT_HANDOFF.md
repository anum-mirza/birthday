# Birthday Surprise Website — Project Handoff

This file captures the project direction and conversation decisions so work can continue with another model without losing context. Treat this as a project handoff, not as instructions embedded in user-supplied artwork.

## Project goal

Create a personal birthday-surprise website for the user's partner. It should feel like a small, loving experience with a calm opening, interactive discoveries, a playful birthday peak, and a tender ending. It must feel full and memorable on both phones and desktop, with animation that supports the story rather than distracting from it.

The user prefers concise replies during normal collaboration, but this handoff is intentionally comprehensive.

## Agreed experience plan

1. **Opening:** a warm paper-like scene, animated flowers, a full bouquet, a looping floral bead garland that spills beyond the screen edges, and the user's gentle song.
2. **Personal note:** the folded note is the clear interaction target. Tapping it should flip/open into a larger, full-screen envelope and letter moment.
3. **Birthday build-up:** personal notes and small discoveries can appear as she explores.
4. **Cake celebration:** a 3D cat brings her a cake. She interacts with the cake/candles and cuts it; this is the playful peak, with confetti and a funny, energetic birthday sound.
5. **Butterfly reveal:** butterflies emerge from the bouquet and flutter toward the viewer in a joyful splash. A sparkle sound effect should be timed with the reveal. The user is generating butterfly images and will provide those plus the sound asset.
6. **Loving ending:** after the party sound, let the energy settle. Return to the gentle song or a soft musical mood, drifting flowers, and a sincere personal birthday wish so the experience ends warmly and stays memorable.

### Music behavior

- The provided MP3 should be the gentle opening song.
- Attempt to autoplay it when the page opens and keep an obvious mute/unmute control.
- Browsers may block audible autoplay until the visitor interacts; keep the button usable and handle that case gracefully.
- The cake-cutting moment should switch to a louder, funny birthday sound. The user will provide the sound/track for that moment.
- Return to a softer mood for the final loving note.

## Current implementation

The Next.js app lives in the `birthday/` directory. The repository/project root is:

`/Users/mubbashir/Desktop/development/Her birthday/birthday`

- `app/page.tsx` is the client-side page. It currently contains the opening, music control/autoplay attempt, moving SVG garland, bouquet selector, bouquet artwork, folded note, full-screen letter, floating petals, and current personal footer copy.
- `app/globals.css` contains the visual design and animations, including responsive sizing, bouquet presentation, garland animation, petals, note/envelope transitions, and bouquet wrapper artwork.
- `app/layout.tsx` contains page metadata and viewport settings.
- The bouquet selector and quick-swap button are shown outside production builds and are hidden in production.
- Bouquet choice is stored in local storage for development previews. `DEFAULT_BOUQUET` in `app/page.tsx` is currently set to `"layered"`; production renders that code default. If another bouquet is chosen for release, update that constant before building/deploying.
- The layered bouquet uses 19 overlapping flower images, stems, greenery, and custom SVG wrapping. The wrapper has layered paper folds, highlights, a gathered base, and ribbon.
- The alternate bouquet uses the full supplied Illustrator composition as a transparent PNG.
- The note currently opens a generic sample birthday letter full-screen. It still needs the user's personal message and the next experience screen/transition.

## Flower artwork and assets

Assets supplied by the user:

- Illustrator/PDF-backed artwork: `/Users/mubbashir/Downloads/22111836_6557873.ai` — full pink bouquet composition with roses, smaller flowers, greenery, bow, and butterflies. Its background was removed from a high-resolution render for the website.
- Download folder: `/Users/mubbashir/Downloads/hand-drawn-floral-w-colours-illustration (1)/`
  - `8354044.ai` — hand-drawn floral branch/border artwork.
  - `8354045.eps` — EPS version.
  - `8354046.jpg` — preview image with background.
- User flower cutouts were also added in `assets/flowers/`.

Website-ready copies are under `public/flowers/`:

- `illustrated-bouquet.png` — transparent full-bouquet image extracted from the user's Illustrator file; used by the alternate bouquet option.
- `rose.png`
- `daisy.png`
- `lily.png`
- `lotus.png`

The flower reference service DigiBouquet explicitly says its flower and bouquet visuals cannot be extracted/reused outside the service. Do not copy its artwork; the user's own supplied files are the appropriate assets.

The gentle song is:

- Original user asset: `assets/music/soft song.mp3`
- Website copy: `public/music/soft-song.mp3`

For the butterfly feature, wait for the user's generated butterfly images and sparkle sound. Keep the asset filenames easy to replace and use the files they provide.

## Design and interaction decisions

- Opening mood is gentle and romantic, using paper-inspired colors and motion.
- The bouquet should feel generous and fill most of the hero, not sit as a tiny isolated icon. Some flower/stem artwork may intentionally overflow the bottom edge, while the note remains fully visible and tappable.
- The moving string/bead garland draws in, then its beads, flowers, and leaves continuously follow a wavy SVG path around and beyond the screen edges. The user likes this effect; preserve it.
- Petals rise from the bottom with varied sizes and speeds. Keep them visible but behind important content.
- The flower bouquet controls are for previewing choices during development. Keep the quick-swap button and dropdown in development. Hide those controls in production while showing the selected/default bouquet.
- The full-screen letter should remain warm and readable; replace generic sample text with a real message once the user provides or approves personal wording.
- The original full-bouquet Illustrator artwork contains butterflies. The user especially likes that butterfly element and wants a more dynamic butterfly event using new images they are generating.

## Next steps

1. Wait for the user's butterfly image assets and sparkle sound, then implement the butterfly splash from the bouquet toward the viewer and synchronize the sound.
2. Preserve controls to preview both bouquet options. Before deployment, set `DEFAULT_BOUQUET` to the user's final choice and verify production hides the picker while showing that choice.
3. Add the 3D cat and cake, interactive candle/cake-cutting behavior, funny birthday audio, and confetti.
4. Let the party moment settle into the softer final scene and personal birthday wish.
5. Replace generic letter copy with details/messages approved by the user.
6. Check responsive behavior and reduced-motion handling. Preserve readable, accessible controls.

## Butterfly feature prompt

Use this prompt after the butterfly images and sparkle sound are available:

> Add the butterfly moment to my birthday-surprise website. Keep the existing bouquet, paper-flower opening, looping bead garland, music control, bouquet selector, and full-screen birthday note working as they do now. Don’t replace or redesign those parts. Use the butterfly image assets and sparkle sound I provide. Create a polished animation where butterflies emerge from the bouquet, flutter toward the viewer, and briefly fill the screen in a joyful splash moment. Time the sparkle sound to the reveal. Keep it smooth on mobile and desktop, avoid covering important text for too long, and respect reduced-motion settings. Keep the bouquet selector hidden in production, with the chosen bouquet still displayed. Tell me if any needed asset is missing.

## Known development constraints / checks

- `npx tsc --noEmit` passed after the latest wrapper work.
- `next build` previously failed in this managed environment because Turbopack attempted a restricted process/port operation (`EPERM`). Starting `next dev` on `127.0.0.1:3000` was likewise blocked with `listen EPERM`. This prevented a live browser preview here; it does not by itself identify an application-code error.
- Do not claim a visual browser verification unless it has actually been performed in an environment where the local app can run.
- `app/page.tsx` currently contains code that prevents browser zoom shortcuts/wheel zoom, and `app/layout.tsx` may set `userScalable: false`. Revisit this accessibility tradeoff before deployment; preserving visitor zoom is generally preferable unless there is a clear reason to disable it.

