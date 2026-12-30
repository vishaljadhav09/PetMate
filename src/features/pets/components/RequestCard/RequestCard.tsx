import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Clipboard, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Button, Card, Icon, Notice, PressableSurface, Text } from '@/common/components';
import { useAuthStore } from '@/providers/auth/authStore';
import { hs } from '@/theme/metrics';
import { distanceBetweenKm } from '@/utils/distance';
import { formatDay } from '@/utils/formatDate';
import { friendlyError } from '@/utils/friendlyError';
import { timeAgo } from '@/utils/timeAgo';
import {
  useCancelMatchRequest,
  useCompleteMatchRequest,
  useMatchContact,
  useRespondToMatchRequest,
} from '../../hooks/useMatchRequests';
import { usePet, usePetOwner } from '../../hooks/usePets';
import { useRatingsForMatchRequest } from '../../hooks/useRatings';
import type { MatchRequest } from '../../types';
import { PetAvatar } from '../PetAvatar';
import { RateOwnerDialog } from '../RateOwnerDialog';
import { styles } from './RequestCard.styles';

export interface RequestCardProps {
  request: MatchRequest;
  direction: 'inbox' | 'sent';
}

export function RequestCard({ request, direction }: RequestCardProps) {
  const { t, i18n } = useTranslation();
  const userId = useAuthStore((s) => s.user?.id);
  const counterpartOwnerId =
    direction === 'inbox' ? request.senderOwnerId : request.recipientOwnerId;
  const counterpartPetId = direction === 'inbox' ? request.senderPetId : request.recipientPetId;
  const myPetId = direction === 'inbox' ? request.recipientPetId : request.senderPetId;
  const { data: counterpartOwner } = usePetOwner(counterpartOwnerId);
  const { data: counterpartPet } = usePet(counterpartPetId);
  const { data: myPet } = usePet(myPetId);
  const { data: existingRatings } = useRatingsForMatchRequest(request.id);
  const isContactVisible = request.status === 'accepted' || request.status === 'completed';
  const { data: contact } = useMatchContact(request.id, isContactVisible);
  const respond = useRespondToMatchRequest();
  const complete = useCompleteMatchRequest();
  const cancel = useCancelMatchRequest();
  const [isRateDialogOpen, setIsRateDialogOpen] = useState(false);

  const alreadyRated = (existingRatings ?? []).some((rating) => rating.raterUserId === userId);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (error) {
      Toast.show({ type: 'error', text1: friendlyError(error, t) });
    }
  };

  const counterpartName = counterpartOwner?.name ?? '';
  const counterpartFirstName = counterpartName.split(' ')[0];
  const hasRating = !!counterpartOwner && counterpartOwner.ratingCount > 0;
  const distanceKm = distanceBetweenKm(myPet, counterpartPet);
  const proposed = [
    request.proposedDate
      ? t('requests.proposed', { date: formatDay(request.proposedDate, i18n.language) })
      : '',
    counterpartPet?.city ?? '',
    distanceKm !== undefined ? t('discover.distanceAway', { distance: distanceKm }) : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card variant="surface" style={styles.card}>
      <View style={styles.body}>
        <View style={styles.top}>
          <View style={styles.headerLeft}>
            <View style={styles.pair}>
              {counterpartPet && (
                <PetAvatar
                  petId={counterpartPet.id}
                  species={counterpartPet.species}
                  breed={counterpartPet.breed}
                  diameter={hs(48)}
                  photoUrl={counterpartPet.photos[0]}
                />
              )}
              {myPet && (
                <View style={styles.secondaryAvatar}>
                  <PetAvatar
                    petId={myPet.id}
                    species={myPet.species}
                    breed={myPet.breed}
                    diameter={hs(22)}
                    photoUrl={myPet.photos[0]}
                  />
                </View>
              )}
            </View>
            <View style={styles.heading}>
              <View style={styles.nameRow}>
                <Text style={styles.ownerName} numberOfLines={1}>
                  {counterpartName}
                </Text>
                {counterpartOwner?.verifiedOwner && (
                  <Icon name="shield-checkmark-outline" size={13} variant="primary" />
                )}
                {hasRating && (
                  <>
                    <Text style={styles.dot}>·</Text>
                    <Icon name="star" size={12} variant="accent" />
                    <Text style={styles.rating}>{counterpartOwner.ratingAverage.toFixed(1)}</Text>
                  </>
                )}
              </View>
              {counterpartPet && myPet && (
                <Text style={styles.pairMeta} numberOfLines={1}>
                  {`${counterpartPet.name} → ${myPet.name} · ${counterpartPet.breed}`}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.statusBlock}>
            <Text style={styles.statusText(request.status)}>
              {t(`requests.status.${request.status}`)}
            </Text>
            <Text style={styles.timeAgo}>{timeAgo(request.createdAt, t)}</Text>
          </View>
        </View>

        {request.relativeWarning && (
          <Notice tone="warning" message={t('requests.relativeWarning')} />
        )}

        {!!request.message && <Text style={styles.messageText}>{request.message}</Text>}

        {!!proposed && (
          <View style={styles.dateRow}>
            <Icon name="calendar-outline" size={13} variant="secondary" />
            <Text style={styles.dateText}>{proposed}</Text>
          </View>
        )}

        {request.status === 'new' && direction === 'inbox' && (
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                title={t('requests.declineAction')}
                variant="neutral"
                size="sm"
                fullWidth
                style={styles.actionButton}
                onPress={() =>
                  run(() => respond.mutateAsync({ id: request.id, status: 'declined' }))
                }
                loading={respond.isPending}
              />
            </View>
            <View style={styles.action}>
              <Button
                title={t('requests.acceptAction')}
                variant="accept"
                leftIcon={<Icon name="checkmark" size={14} variant="inverse" />}
                size="sm"
                fullWidth
                style={styles.actionButton}
                onPress={() =>
                  run(() => respond.mutateAsync({ id: request.id, status: 'accepted' }))
                }
                loading={respond.isPending}
              />
            </View>
          </View>
        )}

        {request.status === 'new' && direction === 'sent' && (
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                title={t('requests.cancelAction')}
                variant="secondary"
                size="sm"
                fullWidth
                style={styles.actionButton}
                onPress={() => run(() => cancel.mutateAsync(request.id))}
                loading={cancel.isPending}
              />
            </View>
          </View>
        )}

        {isContactVisible && contact && (
          <View style={styles.phoneUnlock}>
            <View style={styles.phoneBlock}>
              <Text style={styles.unlockLabel}>{t('requests.contactUnlocked')}</Text>
              <Text style={styles.phone} selectable>
                {contact.phone}
              </Text>
            </View>
            <PressableSurface
              onPress={() => {
                // React Native's built-in clipboard, so no new native module (and no rebuild).
                Clipboard.setString(contact.phone);
                Toast.show({ type: 'success', text1: t('requests.copied') });
              }}
              hitSlop={6}
              style={styles.copy}
              accessibilityRole="button"
              accessibilityLabel={t('requests.copyNumber')}
            >
              <Icon name="call-outline" size={13} variant="primary" />
              <Text style={styles.copyText}>{t('requests.copyNumber')}</Text>
            </PressableSurface>
          </View>
        )}

        {request.status === 'accepted' && (
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                title={t('requests.completeAction')}
                variant="secondary"
                size="sm"
                fullWidth
                style={styles.actionButton}
                onPress={() => run(() => complete.mutateAsync(request.id))}
                loading={complete.isPending}
              />
            </View>
          </View>
        )}

        {request.status === 'completed' && !alreadyRated && counterpartOwner && (
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                title={t('requests.rateAction', { name: counterpartFirstName })}
                variant="secondary"
                size="sm"
                fullWidth
                style={styles.actionButton}
                onPress={() => setIsRateDialogOpen(true)}
              />
            </View>
          </View>
        )}

        {request.status === 'completed' && alreadyRated && (
          <Text style={styles.note}>{t('requests.rated')}</Text>
        )}

        {counterpartOwner && (
          <RateOwnerDialog
            visible={isRateDialogOpen}
            onDismiss={() => setIsRateDialogOpen(false)}
            matchRequestId={request.id}
            ratedUserName={counterpartFirstName}
          />
        )}
      </View>
    </Card>
  );
}
