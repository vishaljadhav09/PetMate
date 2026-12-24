import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Chip, Dialog, SegmentedControl, Switch, Text } from '@/common/components';
import {
  DEFAULT_DISCOVER_FILTERS,
  DISCOVER_SORT_OPTIONS,
  RADIUS_PRESETS_KM,
  STUD_TERMS_FILTER_OPTIONS,
} from '../../utils/discoverFilters';
import type { DiscoverFilters } from '../../utils/discoverFilters';

export interface FilterSheetProps {
  visible: boolean;
  filters: DiscoverFilters;
  /** Breed of the pet being matched for, shown in the "same breed" row. */
  myBreed: string;
  onApply: (filters: DiscoverFilters) => void;
  onDismiss: () => void;
}

type ToggleKey = 'sameBreedOnly' | 'verifiedOnly' | 'vaccinatedOnly' | 'pedigreeOnly';

const TOGGLE_KEYS: ToggleKey[] = [
  'sameBreedOnly',
  'verifiedOnly',
  'vaccinatedOnly',
  'pedigreeOnly',
];

/** Bottom sheet with every Discover filter. Changes apply only when "Show results" is pressed. */
export function FilterSheet({ visible, filters, myBreed, onApply, onDismiss }: FilterSheetProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<DiscoverFilters>(filters);

  useEffect(() => {
    if (visible) setDraft(filters);
  }, [visible, filters]);

  return (
    <Dialog
      visible={visible}
      onDismiss={onDismiss}
      title={t('discover.filters.title')}
      actions={[
        {
          label: t('discover.filters.reset'),
          variant: 'outline',
          onPress: () => setDraft(DEFAULT_DISCOVER_FILTERS),
        },
        {
          label: t('discover.filters.apply'),
          variant: 'primary',
          onPress: () => onApply(draft),
        },
      ]}
    >
      <View className="gap-5">
        <View className="gap-1.5">
          <Text variant="label" color="secondary">
            {t('discover.radiusLabel')}
          </Text>
          <SegmentedControl
            value={String(draft.radiusKm)}
            onChange={(next) => setDraft({ ...draft, radiusKm: Number(next) })}
            options={RADIUS_PRESETS_KM.map((km) => ({
              label: t('discover.radiusOption', { km }),
              value: String(km),
            }))}
          />
        </View>

        <View>
          {TOGGLE_KEYS.map((key) => (
            <Switch
              key={key}
              label={t(`discover.filters.${key}.title`, { breed: myBreed })}
              description={t(`discover.filters.${key}.description`)}
              value={draft[key]}
              onValueChange={(value) => setDraft({ ...draft, [key]: value })}
            />
          ))}
        </View>

        <View className="gap-2">
          <Text variant="label" color="secondary">
            {t('discover.filters.studTermsLabel')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {STUD_TERMS_FILTER_OPTIONS.map((option) => (
              <Chip
                key={option}
                label={
                  option === 'all' ? t('discover.filters.anyTerms') : t(`pets.studTerms.${option}`)
                }
                selected={draft.studTerms === option}
                onPress={() => setDraft({ ...draft, studTerms: option })}
              />
            ))}
          </View>
        </View>

        <View className="gap-2">
          <Text variant="label" color="secondary">
            {t('discover.filters.sortLabel')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {DISCOVER_SORT_OPTIONS.map((option) => (
              <Chip
                key={option}
                label={t(`discover.filters.sort.${option}`)}
                selected={draft.sortBy === option}
                onPress={() => setDraft({ ...draft, sortBy: option })}
              />
            ))}
          </View>
        </View>
      </View>
    </Dialog>
  );
}
