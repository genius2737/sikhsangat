# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

One Expo (React Native) codebase: an Android phone app, the same app on the web (phone and wide screens), and a
separate admin dashboard (`backend/admin.html`, web only). A TV page lives in `tv/` with its own rules.

## Users

Sikh families and learners who keep a daily practice: the Hukamnama and Nitnem in the early morning (Amritvela, often
in a dim room), Simran with a counter, kirtan while travelling or working, stories and Gurmukhi lessons with children.
They read Gurmukhi, Hindi or English. Ages run from children to elders. One owner and a few helpers run the dashboard.

## Product Purpose

A daily companion for reading, listening, remembering and learning. Success is that someone opens it in the morning,
finds today's reading at once, reads comfortably for a long time, and is not pulled anywhere else.

## Positioning

Daily practice in three scripts in one place, with no feed, no pressure and nothing that opens outside the app.

## Operating Context

Morning and evening routines, gurdwara and home, patchy networks (screens keep an offline state). Content is edited in
the dashboard and appears in the app after a refresh. Features are switched on one at a time with `feat_*` flags.

## Capabilities and Constraints

- Gurbani text is shown exactly as BaniDB gives it.
- Features behind `feat_*` switches keep working; the look never changes what a feature does.
- Nothing autoplays. Nothing is copied from another app or website.
- Content, audio and pictures need permission.

## Brand Commitments

- Name: Sangat Saathi. Voice: plain, gentle, respectful.
- Owner's words (9 December): calm and sacred, together with warm and traditional heritage: a gurdwara in the early
  morning, the warmth of a manuscript. Not a tech dashboard.
- No emoji. No Khanda or Ik Onkar as decoration. No picture of a Guru or Sikh historical figure. No Guru Granth Sahib
  drawn as a decorative or playful object. No photographs of real people. No mascot.

## Evidence on Hand

Real content from BaniDB and the dashboard collections. No testimonials, user numbers or endorsements: do not invent
any.

## Product Principles

1. The text comes first; controls wait at the edge.
2. One thing to do now, then everything else.
3. Quiet over clever: nothing celebrates or nags. A gentle streak (a lit diya) and points are for encouragement only,
   on the Seva and streak screens, Simran and Learn; a missed day is never punished.
4. Punjabi, Hindi and English get equal care.

## Accessibility & Inclusion

WCAG AA contrast, touch targets 48 px (never under 44), text follows the person's size setting, Gurmukhi vowel signs
never clipped, reduced motion respected, every control named for screen readers.
