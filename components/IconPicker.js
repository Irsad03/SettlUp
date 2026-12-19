// Auswahl der sechs Gruppen-Icons
import { Pressable, StyleSheet, View } from 'react-native';
import GroupIcon from './GroupIcon';
import { GROUP_ICONS } from '../theme/groupIcons';
import { colors } from '../theme/colors';
import { radius } from '../theme/typography';

export default function IconPicker({ value, onChange }) {
  return (
    <View style={styles.icons}>
      {GROUP_ICONS.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            style={[styles.option, selected && styles.selected]}
            accessibilityRole="button"
            accessibilityLabel={`${option.label} icon`}
            accessibilityState={{ selected }}
          >
            <GroupIcon
              icon={option.id}
              size={22}
              color={selected ? colors.primary : colors.textSecondary}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  icons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  option: {
    width: 48,
    height: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
});
