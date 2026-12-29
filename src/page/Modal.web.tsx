// The app's Modal on the website. A FlatList inside another FlatList of the same direction is drawn without a scroller of its
// own, because the outer one scrolls it. React Native's Modal forgets the list it was opened from, so a list in it scrolls; the
// Modal of react-native-web does not, so on a page that is itself a FlatList (Library artists, Kirat, Katha) the open list was a
// tall plain box, cut off at the window's edge, that nothing could scroll (owner, 29 Dec 2026). This one forgets it too.
import React from 'react';
import { Modal as Base, type ModalProps } from 'react-native';
// @ts-expect-error react-native-web has no types for this part of it
import { VirtualizedListContextResetter } from 'react-native-web/dist/vendor/react-native/VirtualizedList/VirtualizedListContext';

export function Modal({ children, ...props }: ModalProps) {
  return <Base {...props}><VirtualizedListContextResetter>{children}</VirtualizedListContextResetter></Base>;
}
