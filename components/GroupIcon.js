// Gruppen-Icon zeichnen
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { getGroupIcon } from '../theme/groupIcons';

export default function GroupIcon({ icon, size = 26, color }) {
  const info = getGroupIcon(icon);
  const Icon = info.set === 'mci' ? MaterialCommunityIcons : Feather;
  return <Icon name={info.glyph} size={info.set === 'mci' ? size + 2 : size} color={color ?? info.color} />;
}
