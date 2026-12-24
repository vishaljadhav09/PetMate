import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Text } from '@/common/components';
import { RatingStars } from '@/features/pets/components/RatingStars';
import { usePetOwner } from '@/features/pets/hooks/usePets';
import { useRatingsForUser } from '@/features/pets/hooks/useRatings';
import type { Rating } from '@/features/pets/types';

const MAX_REVIEWS = 5;
const STAR_SIZE = 14;

function ReviewItem({ rating }: { rating: Rating }) {
  const { t } = useTranslation();
  const { data: reviewer } = usePetOwner(rating.raterUserId);
  const date = new Date(rating.createdAt).toLocaleDateString();

  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between">
        <Text variant="label">{reviewer?.name ?? t('profile.reviews.anonymous')}</Text>
        <Text variant="caption" color="muted">
          {date}
        </Text>
      </View>
      <RatingStars value={rating.stars} size={STAR_SIZE} />
      {rating.comment ? (
        <Text variant="bodySmall" color="secondary">
          {rating.comment}
        </Text>
      ) : null}
    </View>
  );
}

/** The latest reviews other owners left for this user after completed matches. */
export function ReviewsList({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const { data: ratings } = useRatingsForUser(userId);

  return (
    <Card variant="surface">
      <View className="gap-3">
        <Text variant="title">{t('profile.reviews.title')}</Text>
        {ratings && ratings.length > 0 ? (
          ratings
            .slice(0, MAX_REVIEWS)
            .map((rating) => <ReviewItem key={rating.id} rating={rating} />)
        ) : (
          <Text variant="bodySmall" color="secondary">
            {t('profile.reviews.empty')}
          </Text>
        )}
      </View>
    </Card>
  );
}
