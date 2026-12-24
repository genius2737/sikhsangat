// The top of a Guru page when feat_guru_images is on: an approved, licensed picture (src/credits/records.ts). With no
// approved picture nothing is shown: the page starts with the Guru's name (M43, 24 December 2026: the Khanda with "No
// picture is shown for this Guru" is gone; a sacred symbol is never a stand-in). No picture is approved, so today every
// Guru page is the same with the switch on or off.
import { useContent } from '@/content';
import { guruImageFor } from '@/credits/records';

export function GuruPortrait({ id }: { name: string; id: string }) {
  const { on } = useContent();
  if (!on('guru_images') || !guruImageFor(id)) return null;
  // An approved picture is bundled by hand next to its record, and drawn here then; none exists yet.
  return null;
}
