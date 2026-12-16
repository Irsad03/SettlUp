// Runder Avatar mit Anfangsbuchstabe
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export default function MemberAvatar({ name, color, size = 24, overlap = false }) {
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          marginLeft: overlap ? -size / 4 : 0,
        },
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.45 }]}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  initial: {
    color: colors.onDark,
    fontWeight: '700',
  },
});
