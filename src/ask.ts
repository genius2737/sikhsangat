// Messages and yes/no questions that work on phones and on the web. React Native web's Alert.alert does nothing at all
// (no box, no buttons), so on the web the browser's own alert / confirm box is used instead (C-1 tester, 30 Nov 2026:
// Reset reading progress and the reminder help did nothing on the web).
import { Alert, Platform } from 'react-native';

export function tell(title: string, message?: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.alert === 'function') window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

// One question with Cancel and one action. onOk runs only if the person chose the action.
export function confirmAction(title: string, message: string, okText: string, onOk: () => void, opts: { destructive?: boolean; cancelText?: string } = {}) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: opts.cancelText || 'Cancel', style: 'cancel' },
    { text: okText, style: opts.destructive ? 'destructive' : 'default', onPress: onOk },
  ]);
}
