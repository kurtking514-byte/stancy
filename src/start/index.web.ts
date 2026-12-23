// The browser version needs the photo editing engine loaded before the app starts.
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

// eslint-disable-next-line @typescript-eslint/no-require-imports
LoadSkiaWeb({ locateFile: (file: string) => `/${file}` }).then(() => require('expo-router/entry'));
