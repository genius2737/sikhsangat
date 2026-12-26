# Needs a human: desktop layout (feat_desktop_layout)

The layout rules are pure functions with tests (`src/layout.ts`, `src/layout.test.mjs`). On 26 Dec 2026 every screen was
opened in a real browser (Chromium) at 820, 1280 and 1920 px with sample content, looked at and corrected. What is left
is a person's own judgement, on the live website with its real content.

1. **1280 px, every main screen.** Home, Nitnem, Listen, Simran, More, Hukamnama, a Nitnem bani, an Ang of Sri Guru
   Granth Sahib Ji, Sakhis. The side menu at the left, no bottom bar, the text column centred in the space beside the
   menu, no large empty band that looks wrong.
2. **Hukamnama line wrapping.** The review saw a Gurbani line wrap so that its end stood on a line of its own. At
   1280 px the text is now 720 px wide with no Sections pane. Check today's Hukamnama (and a few saved ones) at the
   default text size and at the larger reader sizes: does any line still leave one or two words alone on the next
   line? If it does, that is a question of text size against line length for a Gurbani teacher or designer to
   decide; the app does not break or edit Gurbani lines.
3. **900 to 1023 px.** The side menu (248 px) leaves a 556 to 680 px text line, narrower than the 1280 px one. Is
   that comfortable, or should the menu be slimmer at these widths?
4. **The step at 900 px.** Drag the window across 900 px: the layout changes from the centred column with the
   bottom bar to the side menu. Check nothing jumps badly, the place in a long reader is kept, and the mini player
   moves to the bottom edge.
5. **Below 900 px.** Compare with the switch off at 390, 768 and 899 px: it should look exactly the same.
6. **Header line-up.** On the tab screens the header title and search button move in to line up with the column.
   Check this looks right at 1280 and 1920 px.
7. **Side menu words in Punjabi and Hindi.** The menu uses the same words as the bottom bar (`src/chrome/strings.ts`),
   which already wait for a native reader's check.
8. **Keyboard use.** Tab through the side menu and into the screen; the focus order and the lit entry should make
   sense.
9. **Dark mode** at 1280 px: the menu's edge line and background.
