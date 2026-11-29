/**
 * CategoryIcon.js
 * Quadratische Kachel mit dem Icon einer Kategorie (Figma 06 Liste, Figma 07 Kopf).
 */
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getCategory } from '../theme/categories';
import { colors } from '../theme/colors';

export default function CategoryIcon({ category, size = 44, onDark = false }) {
  const { icon, color } = getCategory(category);
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size * 0.3,
          backgroundColor: onDark ? colors.glass : colors.iconBackground,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={size * 0.5}
        color={onDark ? colors.onDark : color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
