// Where a small dialog stands: along the bottom edge on a phone, where the thumb is, and in the middle of a tablet or
// computer window, where a panel stuck to the bottom edge is far from what was pressed. One rule for every such dialog.
import { useWindowDimensions } from 'react-native';
import { sheetCentred } from '@/layout';
import { radius } from '@/theme';

export function useSheet() {
  const { width } = useWindowDimensions();
  const centred = sheetCentred(width);
  return {
    centred,
    // For the dim layer behind it, and for the panel's corners.
    place: centred ? ({ justifyContent: 'center', padding: 24 } as const) : ({ justifyContent: 'flex-end' } as const),
    corners: centred ? { borderRadius: radius.sheet } : { borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet },
  };
}
