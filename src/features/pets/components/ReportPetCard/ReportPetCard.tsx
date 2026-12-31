import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Button, FormField, Select, Text, TextArea } from '@/common/components';
import { friendlyError } from '@/utils/friendlyError';
import { useCreateReport } from '../../hooks/useReports';
import { reportSchema } from '../../schemas/reportSchema';
import type { ReportFormData } from '../../schemas/reportSchema';
import type { ReportReason } from '../../types';
import { styles } from './ReportPetCard.styles';

export interface ReportPetCardProps {
  petId: string;
  onClose: () => void;
}

const REPORT_REASONS: ReportReason[] = [
  'underage_pet',
  'no_health_docs',
  'spam',
  'scam',
  'abuse_concern',
];

/** Inline report form shown inside the pet sheet. */
export function ReportPetCard({ petId, onClose }: ReportPetCardProps) {
  const { t } = useTranslation();
  const createReport = useCreateReport();
  const { control, handleSubmit, reset } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: 'no_health_docs', details: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createReport.mutateAsync({
        petId,
        reason: values.reason,
        details: values.details?.trim() || undefined,
      });
      Toast.show({ type: 'success', text1: t('petDetail.report.success') });
      reset();
      onClose();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: friendlyError(error, t, 'petDetail.report.duplicate'),
      });
    }
  });

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>{t('petDetail.report.title')}</Text>
        <Pressable onPress={onClose} hitSlop={16} accessibilityRole="button">
          <Text style={styles.cancel}>{t('common.cancel')}</Text>
        </Pressable>
      </View>
      <Controller
        name="reason"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Select
            label={t('petDetail.report.reasonLabel')}
            required
            value={value}
            onChange={(next) => onChange(next as ReportReason)}
            options={REPORT_REASONS.map((reason) => ({
              label: t(`petDetail.report.reasons.${reason}`),
              value: reason,
            }))}
          />
        )}
      />
      <FormField name="details" control={control} label={t('petDetail.report.detailsLabel')}>
        <TextArea placeholder={t('petDetail.report.detailsPlaceholder')} />
      </FormField>
      <Button
        title={t('petDetail.report.submit')}
        style={styles.submit}
        fullWidth
        loading={createReport.isPending}
        onPress={onSubmit}
      />
    </View>
  );
}
