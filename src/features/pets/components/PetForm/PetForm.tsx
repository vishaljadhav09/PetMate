import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import {
  Button,
  Checkbox,
  DateInput,
  FormField,
  Icon,
  Input,
  Notice,
  SegmentedControl,
  Select,
  Switch,
  Text,
  TextArea,
  PressableSurface,
  RequiredMark,
} from '@/common/components';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import type { Coordinates } from '@/hooks/useCurrentLocation';
import { translateDynamicKey } from '@/i18n/translateKey';
import { useAuthStore } from '@/providers/auth/authStore';
import { todayIso } from '@/utils/dateInput';
import { friendlyError } from '@/utils/friendlyError';
import { useCreatePet, useSavePetAddress, useUpdatePet } from '../../hooks/usePets';
import { petSchema } from '../../schemas/petSchema';
import type { PetFormData } from '../../schemas/petSchema';
import {
  pickImage,
  removeCertificate,
  removePetPhotos,
  uploadCertificate,
} from '../../services/photoService';
import type {
  BreedingStatus,
  CreatePetData,
  PetGender,
  PetSpecies,
  StudTermsType,
} from '../../types';
import {
  ageLabel,
  isBreedingEligible,
  minBreedingAgeMonths,
} from '../../utils/breedingEligibility';
import { BreedField } from '../BreedField';
import { PhotoPicker } from '../PhotoPicker';
import { ChoiceGroup } from './ChoiceGroup';
import { styles } from './PetForm.styles';

const SPECIES_OPTIONS: PetSpecies[] = ['dog', 'cat', 'rabbit', 'bird', 'horse', 'other'];
const GENDER_OPTIONS: PetGender[] = ['male', 'female'];
const STUD_TERMS_OPTIONS: StudTermsType[] = ['fixedFee', 'negotiable', 'pickOfLitter', 'free'];

const EMPTY_DEFAULTS: PetFormData = {
  name: '',
  species: 'dog',
  breed: '',
  gender: 'male',
  dateOfBirth: '',
  vaccinationUpToDate: true,
  pedigreeCertified: false,
  registrationNumber: '',
  description: '',
  studTermsType: 'negotiable',
  studFeeAmount: '',
  weightKg: '',
  coatColor: '',
  certificateShared: false,
  addressLine: '',
  city: '',
  state: '',
  pincode: '',
  photos: [],
  lastVetCheckup: '',
  hipScore: '',
  litterRef: '',
  ownerAttestsBreedingReady: false,
  availableForMatching: true,
};

export interface PetFormProps {
  mode: 'create' | 'edit';
  petId?: string;
  defaultValues?: Partial<PetFormData>;
  /** The certificate already stored for this pet (edit mode). */
  certificatePath?: string;
  /** The stored status (edit mode), so turning matching off keeps "resting" or "matched". */
  breedingStatus?: BreedingStatus;
  onSuccess: () => void;
  /** Places the fields and the pinned submit button, e.g. in a sheet. */
  children: (body: ReactElement, footer: ReactElement) => ReactElement;
}

export function PetForm({
  mode,
  petId,
  defaultValues,
  certificatePath,
  breedingStatus = 'not_available',
  onSuccess,
  children,
}: PetFormProps) {
  const { t } = useTranslation();
  const userId = useAuthStore((s) => s.user?.id);
  const geocoder = useCurrentLocation();
  const device = useCurrentLocation();
  const [useDeviceLocation, setUseDeviceLocation] = useState(false);
  const [certificateUri, setCertificateUri] = useState<string | null>(null);
  // Set once the pet exists, so trying again after a later step failed doesn't add it twice.
  const createdPetId = useRef<string | undefined>(undefined);
  // Photos taken out of the form. Deleted only after saving, because the owner may still cancel.
  const removedPhotos = useRef<string[]>([]);
  const createPet = useCreatePet();
  const updatePet = useUpdatePet();
  const savePetAddress = useSavePetAddress();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PetFormData>({
    resolver: zodResolver(petSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const species = watch('species');
  const pedigreeCertified = watch('pedigreeCertified');
  const studTermsType = watch('studTermsType');
  const availableForMatching = watch('availableForMatching');

  const handlePickCertificate = async () => {
    const uri = await pickImage();
    if (uri) setCertificateUri(uri);
  };

  const onSubmit = handleSubmit(async (values) => {
    const pausedStatus = breedingStatus === 'available' ? 'not_available' : breedingStatus;
    const address = {
      addressLine: values.addressLine.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      pincode: values.pincode.trim(),
    };
    const addressChanged =
      mode === 'create' ||
      (['addressLine', 'city', 'state', 'pincode'] as const).some(
        (field) => address[field] !== (defaultValues?.[field] ?? '').trim()
      );
    // The listing sits at the address the owner entered, unless they chose their current
    // location. Edit mode keeps the stored location when neither changed.
    let coordinates: Coordinates | null = useDeviceLocation ? device.coordinates : null;
    if (!coordinates && addressChanged) {
      coordinates = await geocoder.setFromAddress(address);
      if (!coordinates) {
        Toast.show({ type: 'error', text1: t('petForm.addressNotFound') });
        return;
      }
    }

    const data: Omit<CreatePetData, 'location'> = {
      name: values.name,
      species: values.species,
      breed: values.breed,
      gender: values.gender,
      dateOfBirth: values.dateOfBirth,
      vaccinationUpToDate: values.vaccinationUpToDate,
      pedigreeCertified: values.pedigreeCertified,
      registrationNumber: values.pedigreeCertified
        ? values.registrationNumber?.trim() || undefined
        : undefined,
      description: values.description?.trim() ?? '',
      studTerms: {
        type: values.studTermsType,
        feeAmount:
          values.studTermsType === 'fixedFee' ? Number(values.studFeeAmount?.trim()) : undefined,
      },
      city: address.city,
      photos: values.photos,
      lastVetCheckup: values.lastVetCheckup || undefined,
      hipScore: values.hipScore?.trim() || undefined,
      litterRef: values.litterRef?.trim() || undefined,
      ownerAttestsBreedingReady: values.ownerAttestsBreedingReady,
      breedingStatus: values.availableForMatching ? 'available' : pausedStatus,
      weightKg: values.weightKg ? Number(values.weightKg) : undefined,
      coatColor: values.coatColor?.trim() || undefined,
      certificateShared: values.certificateShared,
    };

    try {
      let savedPetId = petId ?? createdPetId.current;
      if (!savedPetId && mode === 'create' && coordinates) {
        const created = await createPet.mutateAsync({ ...data, location: coordinates });
        savedPetId = created.id;
        createdPetId.current = created.id;
      } else if (savedPetId) {
        await updatePet.mutateAsync({
          id: savedPetId,
          data: coordinates ? { ...data, location: coordinates } : data,
        });
      }
      if (savedPetId && addressChanged) {
        await savePetAddress.mutateAsync({
          petId: savedPetId,
          address: {
            addressLine: address.addressLine,
            state: address.state,
            pincode: address.pincode,
          },
        });
      }

      // Best effort: a leftover photo must not fail the save.
      removePetPhotos(removedPhotos.current).catch(() => undefined);
      removedPhotos.current = [];

      let certificateFailed = false;
      if (certificateUri && userId && savedPetId) {
        try {
          const uploadedPath = await uploadCertificate(userId, savedPetId, certificateUri);
          await updatePet.mutateAsync({
            id: savedPetId,
            data: { certificatePath: uploadedPath },
          });
          if (certificatePath) {
            await removeCertificate(certificatePath).catch(() => undefined);
          }
        } catch (error) {
          if (__DEV__) console.error('[PetForm] certificate upload failed', error);
          certificateFailed = true;
        }
      }

      // One toast only: a second one would replace the certificate error before it could be read.
      if (certificateFailed) {
        Toast.show({ type: 'error', text1: t('petForm.certificateUploadFailed') });
      } else {
        Toast.show({
          type: 'success',
          text1: mode === 'create' ? t('petForm.createSuccess') : t('petForm.updateSuccess'),
        });
      }
      onSuccess();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: friendlyError(error, t),
      });
    }
  });

  let ageNotice = null;
  const dateOfBirth = watch('dateOfBirth');
  const breed = watch('breed');
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) && !Number.isNaN(Date.parse(dateOfBirth))) {
    const age = ageLabel(dateOfBirth);
    const eligible = isBreedingEligible({ species, breed, dateOfBirth });
    ageNotice = (
      <View style={[styles.age, !eligible && styles.ageWarning]}>
        <Icon
          name={eligible ? 'checkmark-circle-outline' : 'warning-outline'}
          size={15}
          variant={eligible ? 'primary' : 'accent'}
        />
        <Text style={[styles.ageText, !eligible && styles.ageTextWarning]}>
          <Text
            style={[styles.ageText, styles.ageLabel, !eligible && styles.ageTextWarning]}
          >{`${t('petForm.ageLabel', { years: age.years, months: age.months })} · `}</Text>
          {t(eligible ? 'petForm.ageOk' : 'petForm.ageTooYoung', {
            months: minBreedingAgeMonths(species, breed),
          })}
        </Text>
      </View>
    );
  }

  const studTermsField = (
    <Controller
      name="studTermsType"
      control={control}
      render={({ field: { value, onChange } }) => (
        <Select
          label={t('petForm.studTermsTypeLabel')}
          required
          value={value}
          onChange={(next) => onChange(next as StudTermsType)}
          options={STUD_TERMS_OPTIONS.map((option) => ({
            label: t(`pets.studTerms.${option}`),
            value: option,
          }))}
        />
      )}
    />
  );

  const body = (
    <View className="gap-3.5">
      <FormField name="name" control={control} label={t('petForm.nameLabel')} required>
        <Input placeholder={t('petForm.namePlaceholder')} />
      </FormField>

      <Controller
        name="species"
        control={control}
        render={({ field: { value, onChange } }) => (
          <ChoiceGroup
            label={t('petForm.speciesLabel')}
            required
            columns={3}
            value={value}
            onChange={(next) => {
              if (next === value) return;
              onChange(next);
              // A breed from the previous species no longer applies.
              setValue('breed', '');
            }}
            options={SPECIES_OPTIONS.map((option) => ({
              label: t(`pets.species.${option}`),
              value: option,
            }))}
            error={
              errors.species?.message ? translateDynamicKey(t, errors.species.message) : undefined
            }
          />
        )}
      />

      <BreedField key={species} control={control} species={species} />

      <View style={styles.pair}>
        <View style={styles.pairCell}>
          <Text style={styles.choiceLabel}>
            {t('petForm.genderLabel')}
            <RequiredMark />
          </Text>
          <Controller
            name="gender"
            control={control}
            render={({ field: { value, onChange } }) => (
              <SegmentedControl
                value={value}
                onChange={(next) => onChange(next as PetGender)}
                options={GENDER_OPTIONS.map((option) => ({
                  label: t(`pets.gender.${option}`),
                  value: option,
                }))}
              />
            )}
          />
        </View>
        <View style={styles.pairCell}>
          <FormField name="dateOfBirth" control={control} label={t('petForm.dobLabel')} required>
            <DateInput maxDate={todayIso()} />
          </FormField>
        </View>
      </View>

      {ageNotice}

      <View className="flex-row gap-2.5">
        <View className="flex-1">
          <FormField name="weightKg" control={control} label={t('petForm.weightLabel')}>
            <Input placeholder={t('petForm.weightPlaceholder')} keyboardType="decimal-pad" />
          </FormField>
        </View>
        <View className="flex-1">
          <FormField name="coatColor" control={control} label={t('petForm.coatLabel')}>
            <Input placeholder={t('petForm.coatPlaceholder')} autoCapitalize="words" />
          </FormField>
        </View>
      </View>

      <View style={styles.group}>
        <View style={styles.groupRow}>
          <Controller
            name="vaccinationUpToDate"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Switch
                compact
                label={t('petForm.vaccinationLabel')}
                value={value}
                onValueChange={onChange}
              />
            )}
          />
        </View>
        <View style={[styles.groupRow, styles.groupDivider]}>
          <Controller
            name="pedigreeCertified"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Switch
                compact
                label={t('petForm.pedigreeLabel')}
                value={value}
                onValueChange={onChange}
              />
            )}
          />
        </View>
      </View>

      {pedigreeCertified && (
        <FormField
          name="registrationNumber"
          control={control}
          label={t('petForm.registrationNumberLabel')}
          required
        >
          <Input placeholder={t('petForm.registrationNumberPlaceholder')} />
        </FormField>
      )}

      <View className="gap-1.5">
        <PressableSurface
          style={styles.upload}
          onPress={handlePickCertificate}
          accessibilityRole="button"
        >
          <Icon name="cloud-upload-outline" size={15} variant="primary" />
          <Text style={styles.uploadText} numberOfLines={1}>
            {t('petForm.certificateLabel')}
          </Text>
          <Text style={styles.uploadAction}>
            {certificateUri || certificatePath
              ? t('petForm.certificateReplace')
              : t('petForm.certificateAdd')}
          </Text>
        </PressableSurface>
        <Text variant="caption" color="secondary">
          {t('petForm.certificateHelp')}
        </Text>
        {certificateUri && <Notice message={t('petForm.certificateSelected')} tone="success" />}
        {!!(certificateUri || certificatePath) && (
          <Controller
            name="certificateShared"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Switch
                compact
                label={t('petForm.shareCertificateLabel')}
                description={t('petForm.shareCertificateHelp')}
                value={value}
                onValueChange={onChange}
              />
            )}
          />
        )}
      </View>

      <Controller
        name="photos"
        control={control}
        render={({ field: { value, onChange } }) => (
          <PhotoPicker
            value={value}
            onChange={(photos) => {
              removedPhotos.current.push(...value.filter((url) => !photos.includes(url)));
              onChange(photos);
            }}
          />
        )}
      />

      {studTermsType === 'fixedFee' ? (
        <View className="flex-row gap-2.5">
          <View className="flex-1">{studTermsField}</View>
          <View className="flex-1">
            <FormField
              name="studFeeAmount"
              control={control}
              label={t('petForm.studFeeAmountLabel')}
              required
            >
              <Input placeholder={t('petForm.studFeeAmountPlaceholder')} keyboardType="numeric" />
            </FormField>
          </View>
        </View>
      ) : (
        studTermsField
      )}

      <FormField name="description" control={control} label={t('petForm.descriptionLabel')}>
        <TextArea placeholder={t('petForm.descriptionPlaceholder')} />
      </FormField>

      <FormField name="lastVetCheckup" control={control} label={t('petForm.lastVetCheckupLabel')}>
        <DateInput maxDate={todayIso()} />
      </FormField>

      <FormField name="hipScore" control={control} label={t('petForm.hipScoreLabel')}>
        <Input placeholder={t('petForm.hipScorePlaceholder')} />
      </FormField>

      <FormField name="litterRef" control={control} label={t('petForm.litterRefLabel')}>
        <Input
          placeholder={t('petForm.litterRefPlaceholder')}
          helperText={t('petForm.litterRefHelp')}
        />
      </FormField>

      <FormField
        name="addressLine"
        control={control}
        label={t('petForm.addressLineLabel')}
        required
      >
        <Input
          placeholder={t('petForm.addressLinePlaceholder')}
          helperText={t('petForm.addressHelp')}
          autoCapitalize="words"
        />
      </FormField>

      <FormField name="city" control={control} label={t('petForm.cityLabel')} required>
        <Input placeholder={t('petForm.cityPlaceholder')} autoCapitalize="words" />
      </FormField>

      <View className="flex-row gap-2.5">
        <View className="flex-1">
          <FormField name="state" control={control} label={t('petForm.stateLabel')} required>
            <Input placeholder={t('petForm.statePlaceholder')} autoCapitalize="words" />
          </FormField>
        </View>
        <View className="flex-1">
          <FormField name="pincode" control={control} label={t('petForm.pincodeLabel')} required>
            <Input
              placeholder={t('petForm.pincodePlaceholder')}
              keyboardType="number-pad"
              maxLength={6}
            />
          </FormField>
        </View>
      </View>

      <View className="gap-1.5">
        <Text variant="label" color="secondary">
          {t('petForm.locationLabel')}
        </Text>
        <Text variant="caption" color="secondary">
          {t('petForm.locationHelp')}
        </Text>
        <Button
          title={
            useDeviceLocation ? t('petForm.locationCaptured') : t('petForm.locationUseCurrent')
          }
          variant="secondary"
          size="sm"
          loading={device.status === 'loading'}
          onPress={async () => {
            if (useDeviceLocation) setUseDeviceLocation(false);
            else setUseDeviceLocation((await device.request()) !== null);
          }}
        />
        {(device.status === 'denied' || device.status === 'error') && (
          <Notice message={t('petForm.locationDenied')} tone="warning" />
        )}
      </View>

      <View>
        <Controller
          name="availableForMatching"
          control={control}
          render={({ field: { value, onChange } }) => (
            <Switch
              label={t('petForm.availableForMatchingLabel')}
              value={value}
              onValueChange={onChange}
            />
          )}
        />
      </View>

      <View>
        {availableForMatching && (
          <Controller
            name="ownerAttestsBreedingReady"
            control={control}
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <View className="gap-1">
                <Checkbox
                  label={t('petForm.attestLabel')}
                  checked={value}
                  onChange={onChange}
                  required
                />
                {error?.message && (
                  <Notice tone="error" message={translateDynamicKey(t, error.message)} />
                )}
              </View>
            )}
          />
        )}
      </View>
    </View>
  );

  return children(
    body,
    <Button
      title={mode === 'create' ? t('petForm.submit') : t('petForm.submitEdit')}
      size="lg"
      onPress={onSubmit}
      // Covers looking up the address and uploading too, so a second tap can't save twice.
      loading={isSubmitting}
      fullWidth
    />
  );
}
