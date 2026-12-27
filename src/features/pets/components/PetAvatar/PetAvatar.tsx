import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { rf } from '@/theme/metrics';
import { SPECIES_EMOJI } from '../../constants/species';
import type { PetSpecies } from '../../types/pet.types';
import { PET_AVATAR_SIZES, styles } from './PetAvatar.styles';
import { PetPortrait } from './PetPortrait';
import { PORTRAIT_TINTS, portraitVariantFor } from './petPortraitVariant';

export interface PetAvatarProps {
  petId: string;
  species: PetSpecies;
  /** Picks the breed illustration shown when there is no photo. */
  breed?: string;
  size?: keyof typeof PET_AVATAR_SIZES;
  /** Renders a circle of this width instead of a rounded tile (paired avatars on request cards). */
  diameter?: number;
  /** First pet photo. Replaces the illustration when present. */
  photoUrl?: string;
}

/** Pet photo, or a breed portrait (dogs, cats) / species emoji (others), in a rounded tinted tile. */
export function PetAvatar({
  petId,
  species,
  breed = '',
  size = 'lg',
  diameter,
  photoUrl,
}: PetAvatarProps) {
  const preset = PET_AVATAR_SIZES[size];
  const dimensions = diameter
    ? { size: diameter, radius: diameter / 2, emoji: Math.round(diameter * 0.45) }
    : preset;

  const variant = portraitVariantFor(species, breed, petId);
  const tint = PORTRAIT_TINTS[variant];

  let content = <Text style={styles.emoji(rf(dimensions.emoji))}>{SPECIES_EMOJI[species]}</Text>;
  if (photoUrl) {
    content = <Image source={{ uri: photoUrl }} style={styles.image} contentFit="cover" />;
  } else if (species === 'dog' || species === 'cat') {
    content = <PetPortrait variant={variant} size={dimensions.size} />;
  }

  return <View style={styles.box(dimensions.size, dimensions.radius, tint)}>{content}</View>;
}
