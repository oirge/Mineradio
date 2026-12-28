# Desktop Lyrics Visual Baseline

Last updated 2026-12-14

## Approved Effect

- The approved desktop lyrics effect keeps the lyric fill color true to the in-app lyric color. Do not tint the glyph interior gray, yellow, green, or black for contrast.
- Apply the opacity preference once, on the composited page. Leave native window opacity at its default. Keep opacity in the state signature so changes arrive even when paused.
- Apply the neutral edge to the finished glyphs on `.lyric-viewport`. The two drop shadows use 0.85 px and 1.8 px blur. Light lettering gets a dark edge, and dark lettering gets a light edge. Preserve the selected fill and the clipped progress gradient. Avoid white strokes, text shadows on the fill, and stage-wide brightness filters.
- Stable mode uses an opacity-only entrance and no stage transform, including during beats. Floating mode retains movement. Keep the text in the DOM at display resolution.
- Desktop translations reuse the host lyric progress. Split the translation into word blocks and give each block its own fill fraction, so wrapped lines continue the highlight in reading order; the original line and its translation stay in sync without changing the original's width or scroll.
- Only the background light belongs on Canvas. Cache one blurred mask of the original rows, up to 3072 px wide, and reuse it while progress, position, color or intensity changes. Draw both rows at their own baselines. Zero strength disables the glow and particles. Small fonts get a lower light ceiling.
- Align the viewport to the window center, including at narrow widths. Measure the shaped original at its rounded font size. Scroll only the original from its first to its last glyph. A late subtitle keeps its own width and a minimum line height of 1.16 without restarting the song-line animation or sweep.
- When the host progress falls more than three percentage points below its peak, allow the same text to scroll back for a seek or a repeated line. Ignore smaller timing corrections and keep the cached glow and entrance animation.
- The dark/black background result must remain crisp: white lyric core, restrained glow, no gray fog covering the text.
- Highlight-follow may show a soft lyric-progress gold/cyan transition, but the non-highlighted glyph interior must not become dirty or split into gray/yellow bands.

## Interaction Baseline

- Locked desktop lyrics must not block operations behind the lyric window. In locked state, the Electron overlay should be mouse-through.
- The main-process mouse poller uses the lyric hot bounds for middle-click locking and unlocking, and for left-click unlocking. This works while the overlay is click-through.
- Renderer hover logic must not call pointer capture while locked. Locked hover may show the delayed hint, but it must keep `setPointerCapture(false)`.
- Unlocked state may capture pointer for dragging and the close button only.
- Unlocked hover exposes compact `− / current percentage / +` controls and wheel resizing that request the main renderer to persist `desktopLyricsSize`; the overlay must not become a second settings source. The shared supported range is `0.20–1.55`.
- Wheel resizing is active only while unlocked, not dragging, and the pointer is inside the visible lyric or its compact hint toolbar. It must not consume wheel input over the transparent stage.
- Dragging, hover capture, and the main-process middle-click hot bounds use the visible lyric scroller clipped to `.lyric-viewport`. Padding follows the rendered font size (`0.22×` horizontally and `0.13×` vertically, clamped to `2–16px` and `1–10px` before rounding), so the `0.20` size floor at about `12px` keeps only about `3px × 2px` per-side padding. Do not fall back to the padded `.stage` rectangle or include the fixed-size hint toolbar in the main-process hot bounds.
- Keep the interaction hint immediately above the rendered lyric so moving from the glyphs to the controls does not cross a large invisible capture area.

## Do Not Regress

- Do not restore `mix-blend-mode`, `difference`, `multiply`, `.line::before`, or `.line::after` contrast layers for lyric readability.
- Do not use dark pseudo text layers or heavy dark strokes that turn the glyph interior gray.
- Do not reintroduce magnet/snap behavior for dragging unless the user explicitly asks.
- Do not make the locked lyric window intercept background clicks in order to support middle-click; keep middle-click in the main-process poller.
- Verify both white and black backgrounds after changes. White should be readable without color pollution; black should stay clear and bright.
