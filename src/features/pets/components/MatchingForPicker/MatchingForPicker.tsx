import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet, Icon, Text, PressableSurface } from '@/common/components';
import { hs } from '@/theme/metrics';
import type { Pet } from '../../types/pet.types';
import { ageLabel } from '../../utils/breedingEligibility';
import { PetAvatar } from '../PetAvatar';
import { styles } from './MatchingForPicker.styles';

export interface MatchingForPickerProps {
  pets: Pet[];
  selectedId: string;
  onSelect: (petId: string) => void;
}

/** "Matching for" card: shows the chosen own pet and opens a sheet to pick another. */
export function MatchingForPicker({ pets, selectedId, onSelect }: MatchingForPickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const selected = pets.find((pet) => pet.id === selectedId) ?? pets[0];
  if (!selected) return null;

  return (
    <>
      <PressableSurface
        onPress={() => setOpen(true)}
        accessibilityRole="combobox"
        accessibilityLabel={t('discover.matchingForLabel')}
        accessibilityState={{ expanded: open }}
        style={styles.trigger}
      >
        <PetAvatar
          petId={selected.id}
          species={selected.species}
          breed={selected.breed}
          diameter={hs(36)}
          photoUrl={selected.photos[0]}
        />
        <View style={styles.triggerText}>
          <Text style={styles.label}>{t('discover.matchingForLabel')}</Text>
          <Text style={styles.value} numberOfLines={1}>
            {`${selected.name} · ${selected.breed} (${t(`pets.gender.${selected.gender}`)})`}
          </Text>
        </View>
        <Icon name="chevron-down" size={18} variant="tertiary" />
      </PressableSurface>

      <BottomSheet
        visible={open}
        onDismiss={() => setOpen(false)}
        title={t('discover.matchingForLabel')}
        variant="picker"
      >
        {pets.map((pet) => {
          const isSelected = pet.id === selected.id;
          const age = ageLabel(pet.dateOfBirth);
          return (
            <PressableSurface
              key={pet.id}
              onPress={() => {
                onSelect(pet.id);
                setOpen(false);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected, checked: isSelected }}
              style={[styles.option, isSelected && styles.optionSelected]}
            >
              <PetAvatar
                petId={pet.id}
                species={pet.species}
                breed={pet.breed}
                size="sm"
                photoUrl={pet.photos[0]}
              />
              <View style={styles.triggerText}>
                <Text style={styles.optionName} numberOfLines={1}>
                  {pet.name}
                </Text>
                <Text style={styles.optionMeta} numberOfLines={1}>
                  {[
                    pet.breed,
                    t(`pets.gender.${pet.gender}`).toLowerCase(),
                    t('pets.age', { years: age.years, months: age.months }),
                  ].join(' · ')}
                </Text>
              </View>
              {isSelected && <Icon name="checkmark" size={18} variant="primary" />}
            </PressableSurface>
          );
        })}
      </BottomSheet>
    </>
  );
}
