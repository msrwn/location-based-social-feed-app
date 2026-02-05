import 'react-native-gesture-handler/jestSetup';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => { };
  return Reanimated;
});

// Mock react-native-permissions
jest.mock('react-native-permissions', () => {
  return {
    check: jest.fn(),
    request: jest.fn(),
    PERMISSIONS: {
      IOS: { LOCATION_WHEN_IN_USE: 'ios.location' },
      ANDROID: { ACCESS_FINE_LOCATION: 'android.location' },
    },
    RESULTS: {
      UNAVAILABLE: 'unavailable',
      DENIED: 'denied',
      BLOCKED: 'blocked',
      GRANTED: 'granted',
      LIMITED: 'limited',
    },
  };
});

// Mock react-native-screens
jest.mock('react-native-screens', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    enableScreens: jest.fn(),
    ScreenContainer: View,
    Screen: View,
    NativeScreen: View,
    NativeScreenContainer: View,
    ScreenStack: View,
    ScreenStackHeaderConfig: View,
    ScreenStackHeaderSubset: View,
    ScreenStackHeaderRightView: View,
    ScreenStackHeaderLeftView: View,
    ScreenStackHeaderTitleView: View,
    ScreenStackHeaderCenterView: View,
    ScreenStackHeaderSearchBarView: View,
  };
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };

  return {
    SafeAreaProvider: ({ children }) => children,
    SafeAreaConsumer: ({ children }) => children(inset),
    SafeAreaView: ({ children }) => children,
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
  };
});

// Mock I18nManager
jest.mock('react-native/Libraries/ReactNative/I18nManager', () => ({
  allowRTL: jest.fn(),
  forceRTL: jest.fn(),
  swapLeftAndRightInRTL: jest.fn(),
  getConstants: () => ({
    isRTL: false,
    doLeftAndRightSwapInRTL: true,
  }),
}));

// Mock RootNavigator to avoid complex navigation testing in App.test.tsx
jest.mock('./src/navigation', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    RootNavigator: () => React.createElement(View),
  };
});
