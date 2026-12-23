import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Sheet } from '@/components/ui';
import { LIGHTING, STYLE_TIPS } from '@/data/tips';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export function TipsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet visible={visible} title={t(L('Photo tips', 'Photo tips'))} onClose={onClose}>
      {[...LIGHTING, ...STYLE_TIPS].map((card) => (
        <View key={card.id} style={styles.card}>
          <View style={styles.top}>
            <Ionicons name={card.icon} size={20} color={colors.accent} />
            <Text style={styles.title}>{t(card.title)}</Text>
          </View>
          {card.tips.map((tip) => (
            <Text key={tip.en} style={styles.tip}>
              {t(tip)}
            </Text>
          ))}
        </View>
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surfaceHigh, borderRadius: 14, padding: 14, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  tip: { color: colors.text, fontSize: 15, lineHeight: 21 },
});
