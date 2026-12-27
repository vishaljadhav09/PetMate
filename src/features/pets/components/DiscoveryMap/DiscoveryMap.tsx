import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text as RNText, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';
import { Text } from '@/common/components';
import { SPECIES_EMOJI } from '../../constants/species';
import type { Pet } from '../../types';
import { projectToRadius } from '../../utils/mapProjection';
import type { LatLng } from '../../utils/mapProjection';
import { styles } from './DiscoveryMap.styles';

export interface DiscoveryMapProps {
  pets: Pet[];
  origin: LatLng;
  radiusKm: number;
  selectedPetId?: string;
  onSelectPet: (pet: Pet) => void;
}

/** Share of the shorter canvas side taken by the search-radius circle. */
const RING_SHARE = 0.42;
const HALO_RADIUS = 26;

/**
 * Stylized neighbourhood map: the search radius around you with a pin per nearby pet. Pet
 * locations are the server's approximate (about 500 m) coordinates, never exact addresses.
 */
export function DiscoveryMap({
  pets,
  origin,
  radiusKm,
  selectedPetId,
  onSelectPet,
}: DiscoveryMapProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const [size, setSize] = useState({ width: 0, height: 0 });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const centerX = size.width / 2;
  const centerY = size.height / 2;
  const ringRadius = Math.min(size.width, size.height) * RING_SHARE;
  const { width, height } = size;
  const tertiaryTone = theme.colors.background.surfaceAlt;
  const roadTone = theme.colors.background.surface;

  return (
    <View
      style={styles.canvas}
      onLayout={handleLayout}
      accessibilityLabel={t('discover.map.label', { count: pets.length })}
    >
      {width > 0 && (
        <>
          <Svg width={width} height={height} style={styles.svg}>
            <Rect width={width} height={height} fill={tertiaryTone} />
            <Path
              d={`M0 ${height * 0.33} L${width} ${height * 0.27}`}
              stroke={roadTone}
              strokeWidth={9}
            />
            <Path
              d={`M0 ${height * 0.62} L${width} ${height * 0.68}`}
              stroke={roadTone}
              strokeWidth={7}
            />
            <Path
              d={`M${width * 0.31} 0 L${width * 0.37} ${height}`}
              stroke={roadTone}
              strokeWidth={9}
            />
            <Path
              d={`M${width * 0.7} 0 L${width * 0.64} ${height}`}
              stroke={roadTone}
              strokeWidth={7}
            />
            <Circle
              cx={centerX}
              cy={centerY}
              r={ringRadius}
              fill={theme.colors.brand.primary}
              fillOpacity={0.06}
              stroke={theme.colors.brand.primary}
              strokeOpacity={0.4}
              strokeDasharray="6 5"
              strokeWidth={1.5}
            />
            <Circle
              cx={centerX}
              cy={centerY}
              r={HALO_RADIUS}
              fill={theme.colors.brand.primary}
              fillOpacity={0.14}
            />
            <Circle
              cx={centerX}
              cy={centerY}
              r={7}
              fill={theme.colors.brand.primary}
              stroke={theme.colors.background.surface}
              strokeWidth={3}
            />
          </Svg>

          {pets.map((pet) => {
            if (pet.lat === undefined || pet.lng === undefined) return null;
            const offset = projectToRadius(origin, { lat: pet.lat, lng: pet.lng }, radiusKm);
            const selected = pet.id === selectedPetId;
            return (
              <View
                key={pet.id}
                style={styles.pin(
                  centerX + offset.x * ringRadius,
                  centerY + offset.y * ringRadius,
                  selected
                )}
              >
                <Pressable
                  onPress={() => onSelectPet(pet)}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={pet.name}
                  accessibilityState={{ selected }}
                >
                  <RNText style={styles.pinEmoji}>{SPECIES_EMOJI[pet.species]}</RNText>
                </Pressable>
              </View>
            );
          })}

          <View style={styles.caption} pointerEvents="none">
            <Text variant="caption" color="secondary">
              {t('discover.map.radiusCaption', { km: radiusKm })}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}
