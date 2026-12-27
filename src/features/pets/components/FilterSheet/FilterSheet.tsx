import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  BottomSheet,
  Button,
  Chip,
  Icon,
  SegmentedControl,
  Switch,
  Text,
  PressableSurface,
  SHEET_HEADER_SLOP,
} from '@/common/components';
import {
  DEFAULT_DISCOVER_FILTERS,
  DISCOVER_SORT_OPTIONS,
  RADIUS_MAX_KM,
  RADIUS_MIN_KM,
  RADIUS_PRESETS_KM,
  STUD_TERMS_FILTER_OPTIONS,
} from '../../utils/discoverFilters';
import type { DiscoverFilters } from '../../utils/discoverFilters';
import { RadiusSlider } from '../RadiusSlider';
import { styles } from './FilterSheet.styles';

export interface FilterSheetProps {
  visible: boolean;
  filters: DiscoverFilters;
  /** Breed of the pet being matched for, shown in the "same breed" row. */
  myBreed: string;
  /** How many pets the draft filters would show; `undefined` while that is still loading. */
  resultCount: number | undefined;
  /** Called on every draft change so the caller can recount results. */
  onDraftChange: (draft: DiscoverFilters) => void;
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

/** Bottom sheet with every Discover filter. Changes apply only when the footer button is pressed. */
export function FilterSheet({
  visible,
  filters,
  myBreed,
  resultCount,
  onDraftChange,
  onApply,
  onDismiss,
}: FilterSheetProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<DiscoverFilters>(filters);

  useEffect(() => {
    if (visible) setDraft(filters);
  }, [visible, filters]);

  useEffect(() => {
    onDraftChange(draft);
  }, [draft, onDraftChange]);

  const termsLabel = (option: DiscoverFilters['studTerms']) => {
    if (option === 'all') return t('discover.filters.anyTerms');
    if (option === 'fixedFee') return t('discover.filters.studFee');
    return t(`pets.studTerms.${option}`);
  };

  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      title={t('discover.filters.title')}
      variant="filter"
      headerActions={
        <PressableSurface
          onPress={() => setDraft(DEFAULT_DISCOVER_FILTERS)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: SHEET_HEADER_SLOP }}
          accessibilityRole="button"
          accessibilityLabel={t('discover.filters.reset')}
          style={styles.reset}
        >
          <Icon name="refresh-outline" size={13} variant="tertiary" />
          <Text style={styles.resetLabel}>{t('discover.filters.reset')}</Text>
        </PressableSurface>
      }
      footer={
        <Button
          title={
            resultCount === undefined
              ? t('discover.filters.apply')
              : t('discover.filters.showResults', { count: resultCount })
          }
          size="lg"
          fullWidth
          onPress={() => onApply(draft)}
        />
      }
    >
      <View style={styles.body}>
        <View style={styles.radiusBlock}>
          <View style={styles.radiusHead}>
            <Text style={styles.sectionLabel}>{t('discover.radiusLabel')}</Text>
            <Text style={styles.radiusValue}>
              {t('discover.filters.withinKm', { km: draft.radiusKm })}
            </Text>
          </View>
          <RadiusSlider
            value={draft.radiusKm}
            min={RADIUS_MIN_KM}
            max={RADIUS_MAX_KM}
            onChange={(radiusKm) => setDraft((current) => ({ ...current, radiusKm }))}
            accessibilityLabel={t('discover.radiusLabel')}
          />
          <SegmentedControl
            value={String(draft.radiusKm)}
            onChange={(next) => setDraft({ ...draft, radiusKm: Number(next) })}
            options={RADIUS_PRESETS_KM.map((km) => ({
              label: t('discover.radiusOption', { km }),
              value: String(km),
            }))}
          />
        </View>

        <View style={styles.toggles}>
          {TOGGLE_KEYS.map((key, index) => (
            <View key={key} style={[styles.toggleRow, index > 0 && styles.toggleRowDivider]}>
              <Switch
                label={t(`discover.filters.${key}.title`, { breed: myBreed })}
                description={t(`discover.filters.${key}.description`)}
                value={draft[key]}
                onValueChange={(value) => setDraft({ ...draft, [key]: value })}
              />
            </View>
          ))}
        </View>

        <View style={styles.group}>
          <Text style={styles.groupLabel}>{t('discover.filters.studTermsLabel')}</Text>
          <View style={styles.chips}>
            {STUD_TERMS_FILTER_OPTIONS.map((option) => (
              <Chip
                key={option}
                label={termsLabel(option)}
                selected={draft.studTerms === option}
                onPress={() => setDraft({ ...draft, studTerms: option })}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.groupLabel}>{t('discover.filters.sortLabel')}</Text>
          <SegmentedControl
            value={draft.sortBy}
            onChange={(next) => setDraft({ ...draft, sortBy: next as DiscoverFilters['sortBy'] })}
            options={DISCOVER_SORT_OPTIONS.map((option) => ({
              label: t(`discover.filters.sort.${option}`),
              value: option,
            }))}
          />
        </View>
      </View>
    </BottomSheet>
  );
}
