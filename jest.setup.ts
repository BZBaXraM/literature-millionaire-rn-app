jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    setItemAsync: jest.fn((key: string, value: string) => {
      store.set(key, value);
      return Promise.resolve();
    }),
    deleteItemAsync: jest.fn((key: string) => {
      store.delete(key);
      return Promise.resolve();
    }),
  };
});

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn().mockResolvedValue({ type: 'dismiss' }),
}));

jest.mock('expo-image', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Image } = require('react-native');
  return {
    Image: (props: Record<string, unknown>) => React.createElement(Image, props),
  };
});

jest.mock('nativewind', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  return {
    vars: (tokens: Record<string, string>) => tokens,
    styled: <T,>(Component: T) => Component,
    VariableContextProvider: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    useColorScheme: () => ({
      colorScheme: 'light',
      setColorScheme: jest.fn(),
      toggleColorScheme: jest.fn(),
    }),
  };
});

jest.mock('lucide-react-native', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        if (prop === '__esModule') return true;
        return (props: Record<string, unknown>) =>
          React.createElement(View, { accessibilityLabel: prop, ...props });
      },
    },
  );
});

jest.mock('@react-aria/utils', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  return {
    mergeProps: (...args: Record<string, unknown>[]) => Object.assign({}, ...args),
    useId: (defaultId?: string) => defaultId ?? 'mock-aria-id',
    useLayoutEffect: React.useEffect,
    useObjectRef: <T,>(forwardedRef: React.Ref<T>) => {
      const ref = React.useRef(null) as React.MutableRefObject<T | null>;
      React.useEffect(() => {
        if (typeof forwardedRef === 'function') {
          forwardedRef(ref.current);
        } else if (forwardedRef && 'current' in forwardedRef) {
          (forwardedRef as React.MutableRefObject<T | null>).current = ref.current;
        }
      });
      return ref;
    },
    mergeRefs:
      <T,>(...refs: (React.Ref<T> | undefined)[]) =>
      (value: T | null) => {
        refs.forEach((r) => {
          if (typeof r === 'function') r(value);
          else if (r && 'current' in r) (r as React.MutableRefObject<T | null>).current = value;
        });
      },
    chain:
      (...fns: ((...args: unknown[]) => void)[]) =>
      (...args: unknown[]) => {
        fns.forEach((fn) => {
          if (typeof fn === 'function') fn(...args);
        });
      },
    filterDOMProps: (props: Record<string, unknown>) => props,
    isMac: () => false,
    isIOS: () => false,
    isAndroid: () => false,
  };
});
