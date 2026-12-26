import { Image, StyleSheet, Text, View } from 'react-native';

import { PoseOutline } from '@/components/PoseOutline';
import { getPose } from '@/data/poses';
import type { SpotView } from '@/lib/spots';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

/** The official shot, or the pose outline while there is no photo yet. */
export function SpotPicture({ spot, width, height, caption }: { spot: SpotView; width: number; height: number; caption?: boolean }) {
  const t = useT();
  if (spot.photo) {
    return <Image source={spot.photo} style={[styles.box, { width, height }]} resizeMode={caption ? 'contain' : 'cover'} resizeMethod="resize" accessibilityLabel={spot.name} />;
  }
  return (
    <View style={[styles.box, { width, height }]}>
      <PoseOutline pose={getPose(spot.poseId)} width={width * 0.8} height={height * (caption ? 0.72 : 0.82)} color={colors.muted} />
      {caption ? <Text style={styles.caption}>{t(L('Suggested pose. No photo of this shot yet.', 'Suggested na pose. Wala pang photo ng shot na ito.'))}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 14, backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'hidden' },
  caption: { color: colors.muted, fontSize: 14 },
});
