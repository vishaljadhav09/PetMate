import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Icon, SearchBar, Text, PressableSurface } from '@/common/components';
import { touchSlop } from '@/theme/metrics';
import { styles } from './DiscoverSearchRow.styles';

export interface DiscoverSearchRowProps {
  query: string;
  onChangeQuery: (value: string) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
}

/** Breed/area search field next to the filter button, which shows how many filters are on. */
export function DiscoverSearchRow({
  query,
  onChangeQuery,
  activeFilterCount,
  onOpenFilters,
}: DiscoverSearchRowProps) {
  const { t } = useTranslation();
  const active = activeFilterCount > 0;
  const { theme } = useUnistyles();

  return (
    <View style={styles.row}>
      <View style={styles.search}>
        <SearchBar
          value={query}
          onChangeText={onChangeQuery}
          placeholder={t('discover.searchPlaceholder')}
        />
      </View>
      <PressableSurface
        onPress={onOpenFilters}
        accessibilityRole="button"
        accessibilityLabel={
          active
            ? t('discover.filters.buttonWithCount', { count: activeFilterCount })
            : t('discover.filters.button')
        }
        hitSlop={touchSlop(42)}
        style={styles.button}
      >
        <Icon name="options-outline" size={16} color={theme.colors.text.primary} />
        {active && (
          <View style={styles.badge} aria-hidden>
            <Text style={styles.count}>{activeFilterCount}</Text>
          </View>
        )}
      </PressableSurface>
    </View>
  );
}
