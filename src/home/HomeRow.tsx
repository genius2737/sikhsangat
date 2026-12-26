// One block of Home's "today" list: a drawn icon, the words, and what sits at the end, in a raised paper card
// (DESIGN.md, Shapes): 16 px corners, a thin line and a thicker bottom edge.
import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { raised, useA11yPass, useTheme } from '@/ui';
import { decorative } from '@/a11y';
import { Icon, IconName } from '@/art/Icon';
import { useAcross } from '@/display/across';

// Home's rows stand side by side in the wide column of a computer window (each row takes its share of the line, and a row
// that is not shown leaves no hole); on a phone they are one under the other.
const Across = createContext(false);
export function HomeRows({ children }: { children: React.ReactNode }) {
  const across = useAcross();
  return <Across.Provider value={across}><View style={across && styles.across}>{children}</View></Across.Provider>;
}

// Without `onPress` the row is plain information (no button, no arrow), for a fact whose screen is switched off.
export function HomeRow({ icon, onPress, accessibilityLabel, right, children }: {
  icon: IconName; onPress?: () => void; accessibilityLabel: string; right?: React.ReactNode; children: React.ReactNode;
}) {
  const t = useTheme();
  const a11y = useA11yPass();
  const share = useContext(Across) && styles.share;
  if (!onPress) {
    return (
      <View style={[styles.row, raised(t), share]}>
        <View accessible accessibilityLabel={accessibilityLabel} style={styles.press}>
          <View {...decorative(a11y)} style={styles.icon}><Icon name={icon} size={24} color={t.icon} /></View>
          <View style={{ flex: 1 }}>{children}</View>
        </View>
        {right}
      </View>
    );
  }
  return (
    // `right` sits beside the pressable, not inside it: a button inside a button cannot be reached on the web.
    <View style={[styles.row, raised(t), share]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.press, pressed && { backgroundColor: t.sand }]}
      >
        <View {...decorative(a11y)} style={styles.icon}><Icon name={icon} size={24} color={t.icon} /></View>
        <View style={{ flex: 1 }}>{children}</View>
        {right ? null : <View {...decorative(a11y)}><Icon name="chevron-forward" size={18} color={t.sub} /></View>}
      </Pressable>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  across: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  share: { flexGrow: 1, flexBasis: 380 },
  row: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden', marginBottom: 12 },
  press: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 72, paddingVertical: 12, paddingHorizontal: 16 },
  icon: { width: 28, alignItems: 'center' },
});
