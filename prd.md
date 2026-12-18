# Project Requirements: Happy Birthday, My Love

## 1. Project Overview

- **Project Name**: Happy Birthday, My Love
- **Website Type**: Brand display — personal celebration keepsake (one-page storytelling site)
- **Core Positioning**: A warm, artistic single-page birthday gift for Vellina Adhisty that greets her, walks her through shared photo memories, counts down to 20 December, and closes with a heartfelt wish, while inviting friends and family to leave birthday messages.
- **Target Users**: Vellina Adhisty as the birthday honoree and the main visitor; anyone holding the link, since the site is openly shareable. No login or membership.
- **Core Business Goals**: Deliver an intimate, memorable greeting that feels personal rather than like a generic e-card; give the couple a place to present shared memories; let a small circle of well-wishers add public birthday messages.
- **Website Primary Language**: English
- **Platform**: Web

## 2. Strategic Analysis

- **Core User Pain Points**:
  - Digital birthday greetings usually arrive as a single image or message and are forgotten quickly, with no sense of occasion.
  - Personal photos sit scattered across chat threads and camera rolls, with no shared place to view them as a story.
  - Friends and family have no easy, low-effort way to add their own wishes next to the celebration.
- **UVP**: One link that feels handmade — a designed greeting, a real photo story, a live countdown, and a wall of wishes gathered in one place.
- **Trust Anchors**: Genuine personal photos, handwritten-style messages, and real wishes from real visitors. No testimonials, ratings, or claims are invented; the site's credibility rests on authentic personal material supplied by the owner.
- **First-Screen Impression**: On opening, the visitor should immediately feel "this was made for someone" — a large script greeting, a celebratory but calm atmosphere, soft pink and cream tones, and a clear cue to scroll into the memories.
- **Conversion/Task Path**: Open the greeting → scroll through the photo story → see the countdown → read the closing note → optionally leave a short birthday wish. No purchase, booking, or account step exists.

## 3. Page Structure

The site is intentionally a **single page** with a continuous scroll, matching the requested flow from greeting to memories to closing note.

### 3.1 Hero — "Happy Birthday, My Love"

- **Purpose**: Set the celebratory, intimate tone within the first seconds.
- **Content**:
  - Large headline in an elegant script style: "Happy Birthday, My Love" (confirmed), addressing Vellina Adhisty by name in an immediately adjacent line or sub-line.
  - One short warm sentence of welcome, written by the owner; the exact wording is supplied or drafted with the owner before the day.
  - A quiet scroll cue leading into the album.
  - A small, always-visible background-music control.
- **Interaction**: A gentle initial entrance for the headline and sub-line; a soft, continuous ambient treatment in the background that does not compete with text. On mobile, the headline, name, and scroll cue are composed together in the first screen rather than stacked as a wall of text. Visitors who prefer reduced motion get the same layout without animation.
- **Visual direction (user-specified)**: Romantic and artistic; soft pastel pink (her favorite color), cream, and gentle gold; generous whitespace; script headings paired with clean sans-serif body text. No specific color values or font names are fixed here; final palette and type selection belong to the design step.

### 3.2 Memories — Photo Album

- **Purpose**: Turn personal photos into the emotional center of the page.
- **Content**: At least three personal photos (the owner is uploading them), each with an optional short caption (a place, a date, or one line of memory). Photo slots are laid out in a clean grid with generous spacing; thumbnail order is editable.
- **Interaction**:
  - Tapping or clicking any thumbnail opens a full-screen lightbox with the larger image and its caption.
  - The lightbox supports previous/next navigation, keyboard arrows on desktop, swipe on touch, and closing via a clear close control or Escape.
  - An optional "play" control starts an automatic slideshow that advances through the album at a relaxed pace; manual navigation always takes over.
  - Images fade/slide in gently as they enter the viewport while scrolling, without shifting surrounding layout or delaying content.
- **Responsive behavior**: Two-column thumbnail grid on phones with comfortable tap targets; three to four columns on desktop. Images keep their natural orientation and are never distorted; captions remain readable at both sizes.

### 3.3 Countdown — 20 December

- **Purpose**: Build anticipation and make the date itself part of the story.
- **Content**: A live countdown in days, hours, minutes, and seconds to 20 December, with a short line above it such as the number of days until the celebration and a short line below it.
- **Interaction**: The counter updates live and is clearly readable at a glance; the target date is a single editable setting (including year) rather than hard-coded text. Once 20 December has passed, the section switches to a celebration state ("Today is the day" / "Happy birthday") instead of showing negative time.
- **Note**: The confirmed date is 20 December; the displayed year is stored as an editable value so the page stays correct for the upcoming celebration.

### 3.4 Wishes — Guest Wishes Wall

- **Purpose**: Let friends and family add their own birthday messages and see each other's.
- **Content**:
  - A short invitation line ("Leave a birthday wish for Vellina").
  - A compact form with display name and message, plus an optional relationship field (friend, family, colleague).
  - A wall of submitted wishes showing name, message, and a relative timestamp, newest first.
  - A small, honest note that wishes are publicly visible to anyone with the link.
- **Interaction**: Submission validates required fields and length, shows a clear success state after the wish is saved, and adds the new wish to the wall without a page reload. Empty or overly long messages are rejected with inline guidance. Double-submission from repeated clicks is prevented. If the wall grows, it shows the most recent wishes with a "show more" control rather than endless scrolling.
- **Privacy**: No account, email address, or phone number is required from guests; only the display name and message are collected, and the form states this plainly.

### 3.5 Closing Note

- **Purpose**: End the journey on a personal, heartfelt note rather than an abrupt stop.
- **Content**: A final message of a few lines in the same script/sans-serif pairing, a signature from the owner, and a small decorative closing mark. Optionally, a short line inviting the visitor back to the album or the wishes.
- **Interaction**: Fades in gently on scroll; no further calls to action beyond a quiet return link to the top or the album.

### 3.6 Footer

- **Purpose**: Close the page cleanly.
- **Content**: A short personal line ("Made with love for Vellina"), the date, and a discreet note that photos and wishes belong to the family. No copyright claims, registrations, or legal boilerplate are invented.

## 4. Features in This Release

1. **One-page greeting and scroll storytelling**
   - The visitor opens the link and moves through hero → album → countdown → wishes → closing note in a single continuous scroll.
   - Each section reveals itself gently on scroll, so the page feels like a story being told rather than a static block of content.
   - Trigger: page load and scroll. Feedback: readable content immediately, with motion layered on and disabled for reduced-motion visitors.

2. **Photo album with lightbox and slideshow**
   - Solves the "our photos are scattered" problem by presenting at least three photos as a curated set.
   - Trigger: tap/click a thumbnail → full-screen view; previous/next, swipe, or keyboard navigation; optional autoplay slideshow.
   - Feedback: image and caption enlarge clearly, controls stay visible on dark or light imagery, and closing returns the visitor to the same scroll position.

3. **Birthday countdown to 20 December**
   - Makes the upcoming date tangible and keeps the page alive in the days before the celebration.
   - Trigger: page load; the counter ticks live. Feedback: accurate remaining time, then a celebration state after the date passes.

4. **Guest wishes wall**
   - Gives friends and family a two-field way to add a birthday message and see others' wishes.
   - Trigger: complete name and message → submit. Feedback: saved wish appears publicly at the top of the wall with a success confirmation; invalid entries receive inline guidance.
   - Persistence: each wish is saved in the site database and read back for public display; wishes survive reloads and visits from different devices. Real saving is required in this release — no browser-only storage or mock entries.

5. **Background music control**
   - Supports the romantic mood without hijacking the visit.
   - Audio never plays automatically at full volume; the page starts muted with a visible play/pause control in the hero and a persistent small control while scrolling.
   - The track is supplied by the owner or chosen from material they have the right to use; no song is assumed or embedded without confirmation. If no track is supplied, the control is hidden rather than filled with unlicensed audio.

**Cross-cutting requirement — simple updates**: all headline text, messages, closing note, photo list with captions, countdown date, and music reference live in one clearly organized content source. Swapping a photo or editing a sentence must be a small, localized change that does not disturb layout, styling, or other sections. No login, CMS, or database console is involved in editing content.

## 5. Deferred Features

- **Self-service editing panel**: a private page where the owner swaps photos and edits text without asking for a change. Deferred because the confirmed direction is a simple, no-login keepsake; content is centralized for quick edits in the meantime.
- **RSVP or party details**: date, venue, dress code, and guest responses. Not requested; can be added later if a celebration is planned.
- **Gift wishlist or registry links**: not requested and would introduce external commerce flows.
- **Video or voice-note message**: a short recorded greeting could extend the closing note; deferred to keep this release fast and focused on photos and text.
- **Multi-language version**: not requested; the site is English-only for now.

## 6. Data / Integrations

- **Database**: enabled in this release, solely to store guest wishes and display them publicly. Activation is a one-time setting for this application and cannot be reversed later.
  - **Wish record**: display name, message, optional relationship, created time, and a visibility flag. Written when a guest submits; read to render the wishes wall, newest first.
  - No accounts, profiles, emails, or phone numbers are stored for guests, and there is no login.
  - Basic safeguards: required-field and length validation, duplicate-submit prevention, and simple rate limiting to keep the wall usable.
- **Media**: photos and the optional music track are site assets, not database records. Photos are supplied by the owner; until they arrive, the album is built with clearly marked placeholder imagery that is easy to replace.
- **Integrations**: none. No payments, maps, analytics accounts, third-party login, or external APIs.
- **Notifications**: none required. Wishes are public on the wall; the owner is not emailed or messaged on each submission.

## 7. Special Requirements

- **Confirmed personal content**: honoree name Vellina Adhisty; birthday 20 December; her favorite color is pink, which informs the palette direction.
- **Visual direction (user-specified)**: romantic, artistic, cozy; pastel pink, cream, and gentle gold; elegant script headings with clean sans-serif body text; ample whitespace so photos and words breathe. Exact typefaces and color values are chosen in design, not fixed in this document.
- **Motion**: subtle scroll-triggered reveals are requested; motion must stay gentle, never block reading, and respect reduced-motion preferences.
- **Responsiveness**: mobile-first layout with a two-column album on phones and a wider grid on desktop; lightbox, swipe, and tap targets must work comfortably on touch screens.
- **Simplicity**: no forms beyond the two-field wish form, no login, no checkout, no account area.
- **Content integrity**: no invented photos, memories, quotes, or wishes. Placeholder imagery is clearly identified until the owner's real photos are uploaded. The headline is confirmed as "Happy Birthday, My Love" and can still be personalized with the honoree's name.
- **Open sharing**: the site is publicly accessible to anyone with the link, and the wishes section states this so guests know their message is visible.
- **Accessibility**: readable contrast against the soft palette, keyboard-operable lightbox and form, captions for photos, and a stable, fully readable page when animations are disabled.