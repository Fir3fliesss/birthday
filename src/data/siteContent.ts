import { HERO_IMAGE_URL, SITE_MEDIA } from "@/components/pack/shared/heroAsset";

export interface PhotoMemory {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export interface BirthdayDate {
  year: number;
  month: number;
  day: number;
  label: string;
}

export interface SiteContent {
  brand: string;
  honoree: string;
  headlineFirst: string;
  headlineSecond: string;
  welcome: string;
  heroImage: string;
  heroImageAlt: string;
  birthday: BirthdayDate;
  albumTitle: string;
  albumIntro: string;
  albumNote: string;
  photos: PhotoMemory[];
  albumQuote: string;
  countdownTitle: string;
  countdownNote: string;
  countdownTodayTitle: string;
  countdownTodayNote: string;
  countdownAfterTitle: string;
  countdownAfterNote: string;
  wishesTitle: string;
  wishesIntro: string;
  wishesPrivacyNote: string;
  closingTitle: string;
  closingLines: string[];
  closingSignature: string;
  footerNote: string;
}

export const siteContent: SiteContent = {
  brand: "For Vellina",
  honoree: "Vellina Adhisty",
  headlineFirst: "Happy Birthday,",
  headlineSecond: "My Love",
  welcome:
    "For the person who makes ordinary days feel like celebrations.",
  heroImage: HERO_IMAGE_URL,
  heroImageAlt:
    "Soft pink peonies resting beside a handwritten love letter on cream linen",
  birthday: {
    year: 2026,
    month: 12,
    day: 20,
    label: "20 December",
  },
  albumTitle: "Our little museum of moments",
  albumIntro:
    "A few frames from the life we are building. Open any photo, or let the album play on its own.",
  albumNote:
    "Sample images for now. They will be swapped for our own photos before the day.",
  photos: [
    {
      id: "morning",
      src: SITE_MEDIA.album_1,
      alt: "Two hands held together on a beach at golden hour",
      caption: "A quiet walk by the sea",
    },
    {
      id: "coffee",
      src: SITE_MEDIA.album_2,
      alt: "Two cups of coffee on a cafe table beside a sunny window",
      caption: "Slow mornings, always two cups",
    },
    {
      id: "roses",
      src: SITE_MEDIA.album_3,
      alt: "Pink roses wrapped in cream paper on a wooden table",
      caption: "Roses in your favourite colour",
    },
    {
      id: "cake",
      src: SITE_MEDIA.album_4,
      alt: "A small birthday cake with one lit candle on a pastel table",
      caption: "One candle, one wish",
    },
    {
      id: "garden",
      src: SITE_MEDIA.album_5,
      alt: "A picnic blanket with strawberries and flowers in a sunlit garden",
      caption: "A long afternoon in the sun",
    },
  ],
  albumQuote: "Every day with you, kept.",
  countdownTitle: "Counting down to you",
  countdownNote:
    "Candles, flowers, and one very happy birthday are almost here.",
  countdownTodayTitle: "Today is the day",
  countdownTodayNote: "Happy birthday, Vellina. This whole page is yours.",
  countdownAfterTitle: "Happy birthday, my love",
  countdownAfterNote: "The celebration continues all year long.",
  wishesTitle: "Leave a wish for Vellina",
  wishesIntro:
    "A few words from the people who love her. It only takes a moment, and every message becomes part of the page.",
  wishesPrivacyNote:
    "Wishes are public. Anyone with this link can read them.",
  closingTitle: "With all my love",
  closingLines: [
    "If I could gather every ordinary moment we have shared, it would still not be enough to tell you how much you are loved.",
    "Happy birthday, Vellina. Here is to another year of slow mornings, long walks, and a thousand small reasons to smile.",
  ],
  closingSignature: "Forever yours",
  footerNote:
    "Photos and wishes are shared with everyone who has this link.",
};