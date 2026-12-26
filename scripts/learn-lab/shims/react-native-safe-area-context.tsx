import React from 'react';
declare const globalThis: any;
export const useSafeAreaInsets = () => globalThis.__lab.insets ?? { top: 0, bottom: 0, left: 0, right: 0 };
export const SafeAreaProvider = ({ children }: any) => children;
export const SafeAreaView = (p: any) => React.createElement('RnView', p);
export const useSafeAreaFrame = () => ({ x: 0, y: 0, ...globalThis.__lab.size });
export const SafeAreaInsetsContext = React.createContext(null);
export const initialWindowMetrics = null;
