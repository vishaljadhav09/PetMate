import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { Icon, Text, PressableSurface } from '@/common/components';
import type { DiscoverFilters } from '../../utils/discoverFilters';
import { styles } from './QuickFilterBar.styles';

type PillTone = 'static' | 'off' | 'on';

interface PillProps {
  label: string;
  tone: PillTone;
  icon?: 'location-outline' | 'heart-outline' | 'map-outline';
  onPress: () => void;
}

function Pill({ label, tone, icon, onPress }: PillProps) {
  styles.useVariants({ tone });
  let iconVariant: 'inverse' | 'primary' | 'secondary' = 'secondary';
  if (tone === 'on') iconVariant = 'inverse';
  if (tone === 'static') iconVariant = 'primary';

  return (
    <PressableSurface
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: tone === 'on' }}
      hitSlop={{ top: 5, bottom: 5 }}
      style={styles.pill}
    >
      {icon && <Icon name={icon} size={13} variant={iconVariant} />}
      <Text style={styles.label}>{label}</Text>
    </PressableSurface>
  );
}

export interface QuickFilterBarProps {
  filters: DiscoverFilters;
  savedOnly: boolean;
  mapOpen: boolean;
  onToggle: (key: 'verifiedOnly' | 'vaccinatedOnly' | 'sameBreedOnly') => void;
  onToggleSaved: () => void;
  onToggleMap: () => void;
  onOpenFilters: () => void;
}

/** One-tap shortcuts for the most used filters, as a horizontally scrolling row of pills. */
export function QuickFilterBar({
  filters,
  savedOnly,
  mapOpen,
  onToggle,
  onToggleSaved,
  onToggleMap,
  onOpenFilters,
}: QuickFilterBarProps) {
  const { t } = useTranslation();
  const tone = (isOn: boolean): PillTone => (isOn ? 'on' : 'off');

  return (
    <ScrollView
      horizontal
      style={styles.scroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pill
        label={t('discover.radiusOption', { km: filters.radiusKm })}
        icon="location-outline"
        tone="static"
        onPress={onOpenFilters}
      />
      <Pill
        label={t('discover.quick.verified')}
        tone={tone(filters.verifiedOnly)}
        onPress={() => onToggle('verifiedOnly')}
      />
      <Pill
        label={t('discover.quick.vaccinated')}
        tone={tone(filters.vaccinatedOnly)}
        onPress={() => onToggle('vaccinatedOnly')}
      />
      <Pill
        label={t('discover.quick.sameBreed')}
        tone={tone(filters.sameBreedOnly)}
        onPress={() => onToggle('sameBreedOnly')}
      />
      <Pill
        label={t('discover.quick.saved')}
        icon="heart-outline"
        tone={tone(savedOnly)}
        onPress={onToggleSaved}
      />
      <Pill
        label={t('discover.view.map')}
        icon="map-outline"
        tone={tone(mapOpen)}
        onPress={onToggleMap}
      />
    </ScrollView>
  );
}
