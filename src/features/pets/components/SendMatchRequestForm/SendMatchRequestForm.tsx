import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import {
  Button,
  Checkbox,
  DateInput,
  FormField,
  Select,
  Text,
  TextArea,
} from '@/common/components';
import { todayIso } from '@/utils/dateInput';
import { friendlyError } from '@/utils/friendlyError';
import { useCreateMatchRequest } from '../../hooks/useMatchRequests';
import { usePetOwner } from '../../hooks/usePets';
import { matchRequestSchema } from '../../schemas/matchRequestSchema';
import type { MatchRequestFormData } from '../../schemas/matchRequestSchema';
import type { Pet } from '../../types';
import { styles } from './SendMatchRequestForm.styles';

export interface SendMatchRequestFormProps {
  recipientPet: Pet;
  eligibleSenderPets: Pet[];
  /** Pre-selected sender pet, e.g. carried over from Discover's "matching for" picker. */
  defaultSenderPetId?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SendMatchRequestForm({
  recipientPet,
  eligibleSenderPets,
  defaultSenderPetId,
  onSuccess,
  onCancel,
}: SendMatchRequestFormProps) {
  const { t } = useTranslation();
  const createMatchRequest = useCreateMatchRequest();
  const { data: recipientOwner } = usePetOwner(recipientPet.ownerId);
  const preselected = eligibleSenderPets.find((pet) => pet.id === defaultSenderPetId);
  const [acknowledged, setAcknowledged] = useState(false);
  const { control, handleSubmit, watch } = useForm<MatchRequestFormData>({
    resolver: zodResolver(matchRequestSchema),
    defaultValues: {
      senderPetId: preselected?.id ?? eligibleSenderPets[0]?.id ?? '',
      message: '',
      proposedDate: '',
    },
  });

  const senderName = eligibleSenderPets.find((pet) => pet.id === watch('senderPetId'))?.name ?? '';

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createMatchRequest.mutateAsync({
        senderPetId: values.senderPetId,
        recipientPetId: recipientPet.id,
        message: values.message.trim(),
        proposedDate: values.proposedDate?.trim() || undefined,
      });
      Toast.show({ type: 'success', text1: t('petDetail.requestSentSuccess') });
      onSuccess();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: friendlyError(error, t),
      });
    }
  });

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>{t('petDetail.requestFor', { name: recipientPet.name })}</Text>
        <Text style={styles.offering}>{t('petDetail.offering', { name: senderName })}</Text>
      </View>
      {eligibleSenderPets.length > 1 && (
        <Controller
          name="senderPetId"
          control={control}
          render={({ field: { value, onChange } }) => (
            <Select
              label={t('petDetail.sendFromLabel')}
              required
              value={value}
              onChange={onChange}
              options={eligibleSenderPets.map((pet) => ({
                label: `${pet.name} — ${pet.breed}`,
                value: pet.id,
              }))}
            />
          )}
        />
      )}

      <FormField name="proposedDate" control={control} label={t('petDetail.proposedDateLabel')}>
        <DateInput size="sm" minDate={todayIso()} />
      </FormField>

      <FormField
        name="message"
        control={control}
        label={t('petDetail.messageTo', { name: recipientOwner?.name.split(' ')[0] ?? '' })}
        required
      >
        <TextArea
          size="sm"
          numberOfLines={2}
          placeholder={t('petDetail.messagePlaceholder', {
            name: recipientOwner?.name.split(' ')[0] ?? '',
          })}
        />
      </FormField>

      <Checkbox
        checked={acknowledged}
        onChange={setAcknowledged}
        required
        label={t('petDetail.notRelated', { mine: senderName, theirs: recipientPet.name })}
      />

      <View style={styles.actions}>
        <View style={styles.cancel}>
          <Button
            title={t('common.cancel')}
            variant="outline"
            style={styles.cancelButton}
            fullWidth
            onPress={onCancel}
          />
        </View>
        <View style={styles.send}>
          <Button
            title={t('petDetail.sendRequestSubmit')}
            style={styles.button}
            onPress={onSubmit}
            disabled={!acknowledged}
            loading={createMatchRequest.isPending}
            fullWidth
          />
        </View>
      </View>
    </View>
  );
}
