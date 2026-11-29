export interface MemoryItem {
  id: string;
  /** Short category or date label shown above the title (editable placeholder). */
  eyebrow: string;
  /** Memory heading (editable placeholder). */
  title: string;
  /** Short personal note or shared memory (editable placeholder). */
  text: string;
  /**
   * Temporary placeholder image path in `public/images/placeholders/`.
   * Replace with your own photo in `public/images/memories/` and update `alt`.
   */
  image: string;
  /** Neutral descriptive alt text — update when replacing with your real photo. */
  alt: string;
  /** Optional subtle keepsake tilt in degrees for the scrapbook layout. */
  tilt?: number;
}

/**
 * ============================================================================
 * EDITABLE MEMORIES & NOTES DATA
 * Replace the placeholder titles, text, image paths, and alt descriptions
 * below with your own shared memories, dates, and personal photos.
 * ============================================================================
 */
export const MEMORIES: MemoryItem[] = [
  {
    id: "memory-1",
    eyebrow: "A little moment",
    title: "One of my favorite days",
    text: "Replace this with a real shared memory—maybe a quiet morning, a favorite walk, or a small moment you still smile about.",
    image: "/images/placeholders/memory-01.jpg",
    alt: "Temporary placeholder photo of two coffee cups and flowers on a sunlit wooden table",
    tilt: -1.6,
  },
  {
    id: "memory-2",
    eyebrow: "Something I love about you",
    title: "The way you make ordinary days brighter",
    text: "Replace this with a specific, genuine note about her in your own voice—the little things she does that mean the most to you.",
    image: "/images/placeholders/memory-02.jpg",
    alt: "Temporary placeholder photo of pastel roses and chamomile resting on a linen blanket",
    tilt: 1.4,
  },
  {
    id: "memory-3",
    eyebrow: "A quiet favorite",
    title: "Little moments I keep close",
    text: "Replace this with a favorite evening, inside joke, or a detail you never want to forget.",
    image: "/images/placeholders/memory-03.jpg",
    alt: "Temporary placeholder photo of an open cream journal, pressed flower, and warm fairy lights",
    tilt: -1.1,
  },
  {
    id: "memory-4",
    eyebrow: "A wish for the year ahead",
    title: "More little adventures together",
    text: "Replace this with a personal birthday wish for her and the year ahead of you both.",
    image: "/images/placeholders/memory-04.jpg",
    alt: "Temporary placeholder photo of a pastel pink sunset reflected over calm water",
    tilt: 1.5,
  },
];

