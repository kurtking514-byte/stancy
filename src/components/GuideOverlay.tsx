import { Image, View } from 'react-native';

import { fileUri } from '@/lib/photos';
import type { Guide } from '@/lib/store';

/** The person's own photo as a guide: white lines, or a see-through picture. */
export function GuideOverlay({ guide, width, height, color }: { guide: Guide; width: number; height: number; color: string }) {
  const scale = Math.min(width / guide.width, height / guide.height);
  const size = { width: guide.width * scale, height: guide.height * scale };
  if (guide.mode === 'photo') {
    return <Image source={{ uri: fileUri(guide.photo) }} style={[size, { opacity: 0.42 }]} resizeMethod="resize" />;
  }
  const lines = { uri: fileUri(guide.lines) };
  return (
    <View style={size}>
      <Image source={lines} style={[size, { position: 'absolute', left: 1.5, top: 1.5, opacity: 0.6 }]} tintColor="#000000" />
      <Image source={lines} style={size} tintColor={color} />
    </View>
  );
}
