# Notes & Memories Section — Implementation Plan

This plan is for the next website section after the animated bouquet opening. It is intended as a handoff to another coding model. Implement the complete section with temporary images and editable sample copy first; the user will replace those with personal photos and writing later.

## Goal

Add a loving, personal-feeling section with short notes and shared memories. It should flow naturally from the bouquet and folded birthday note, feel warm and visually rich, and work well on phones and desktop.

Do not start the 3D cat or cake in this task. The user wants the non-3D sections completed before taking on the more difficult 3D assets and interactions.

## Order in the experience

1. Keep the existing bouquet intro, moving bead garland, song control, bouquet chooser behavior, and full-screen note working.
2. When the visitor continues from the opening note, transition or scroll into the memories section.
3. Start with a short heading and warm introduction, then show the memory/photo cards.
4. End with a small transition cue toward the later birthday surprise; do not implement the 3D cat/cake yet.

The butterfly splash is intended to happen once on the first page load, after the bouquet opening appears. The user will provide the butterfly images. The sparkle sound will arrive later; make it easy to add and do not block the memories section on it.

## Section content and layout

- Use about **3–5 memory cards** and **3–6 temporary photos** as starter content.
- Each memory should contain:
  - A short editable title or date label.
  - A few lines of editable sample text.
  - One temporary image, or a small image paired with the memory.
- Mix memories about the couple with affectionate notes about her, so the section can later use both photos of them together and photos of her.
- Use generic, warm placeholder copy. Do not invent specific relationship events, dates, names, or personal facts.
- Mark sample text clearly in code (for example, a centralized `memories` data array with comments saying to replace the text). The user should be able to update all titles and copy without searching through presentation markup.
- Keep image references in one editable data array or a clearly named placeholder-assets folder. Make it obvious which images the user should replace.
- Use publicly available placeholder photos only during development. Pick suitable images from a source with clear permitted use, and do not imply the people pictured are the user or recipient. If attribution is required, add it in code comments or a small credits note outside the birthday recipient’s experience.
- The personal photos and text are intentionally deferred until the user supplies them.

## Visual direction

- Match the existing warm paper-like look: cream, blush, coral, soft sage, subtle paper grain, and romantic typography.
- Keep the composition lively with gentle entrance motion, drifting petals, or small decorative accents, but keep text and faces readable.
- Let the photos feel like keepsakes (for example, print-like edges or a scrapbook arrangement) without making the section look like a generic template or rigid grid.
- Keep the opening hero’s animated bead garland and bouquet intact.
- Use restrained motion and honor `prefers-reduced-motion`.
- Make the section responsive and touch-friendly. Avoid clipping images, overlapping text, or forcing horizontal scrolling.

## Interaction and accessibility

- The visitor should be able to reach the section by an obvious continuation action from the opening note; native scroll behavior is fine.
- Keep all controls keyboard accessible and use semantic headings, buttons, and image alt text.
- Give placeholder images neutral descriptive alt text. Update those descriptions when real images are supplied.
- Ensure the section remains understandable with animation disabled.
- Keep audio controls from the opening available and functional; do not start a new sound effect in this task.

## Editing boundaries

- Build only the notes/memories section and the transition needed to reach it.
- Use placeholders for both images and writing so the complete layout can be reviewed before personalization.
- Do not wait for the user’s real photos or wording before implementing the section.
- Do not implement the 3D cat, 3D cake, candle blowing/cutting, confetti sequence, or funny birthday sound in this step. Those belong to a later stage after the non-3D sections are complete.

## Suggested editable sample data

Use temporary generic entries like these, clearly labeled as placeholders:

```ts
const memories = [
  {
    eyebrow: "A little moment",
    title: "One of my favorite days",
    text: "Replace this with a real shared memory and a few words about why it matters.",
    image: "/images/placeholders/memory-01.jpg",
    alt: "Temporary placeholder photo for a shared memory",
  },
  {
    eyebrow: "Something I love about you",
    title: "The way you make ordinary days brighter",
    text: "Replace this with a specific, genuine note in your own voice.",
    image: "/images/placeholders/memory-02.jpg",
    alt: "Temporary placeholder photo for a birthday memory",
  },
  {
    eyebrow: "A wish for the year ahead",
    title: "More little adventures together",
    text: "Replace this with a personal birthday wish.",
    image: "/images/placeholders/memory-03.jpg",
    alt: "Temporary placeholder photo for a future plan",
  },
];
```

These are layout copy only, not claims about the couple. Keep them easy to replace.

## Acceptance checklist

- The bouquet opening and its existing interactions still work.
- The folded note has a clear way to continue into the memory section.
- At least three memory/photo cards render from centralized editable data.
- Placeholder images use valid, permitted sources and load reliably.
- The layout looks intentional on mobile and desktop.
- Text is visibly placeholder/generic and easy to replace.
- Motion respects reduced-motion preferences.
- No 3D cat/cake work is included in this implementation stage.

## Later stages (after this section)

1. Add the user-provided butterfly assets and animate the butterfly splash on first page load; add the sparkle sound when supplied.
2. Finish any other non-3D story sections and personal copy.
3. Then plan and implement the 3D cat bringing in the 3D cake, cake/candle interaction, confetti, and funny birthday sound.
4. End on a gentle, personal birthday wish after the celebration.

