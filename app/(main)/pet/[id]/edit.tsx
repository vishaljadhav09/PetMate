import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';
import { StyleSheet } from 'react-native-unistyles';
import {
  Dialog,
  EmptyState,
  Icon,
  LoadError,
  Loading,
  PressableSurface,
  SHEET_HEADER_SLOP,
  SheetFrame,
} from '@/common/components';
import { PetForm } from '@/features/pets/components/PetForm';
import { useDeletePet, usePet, usePetAddress } from '@/features/pets/hooks/usePets';
import { useGoBack } from '@/hooks/useGoBack';
import { hs } from '@/theme/metrics';
import { friendlyError, isNotFoundError } from '@/utils/friendlyError';

export default function EditPetScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const petQuery = usePet(id);
  const addressQuery = usePetAddress(id);
  const pet = petQuery.data;
  const address = addressQuery.data;

  const deletePet = useDeletePet();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const dismiss = useGoBack();

  const remove = async () => {
    setIsConfirmOpen(false);
    try {
      // Leave first: this screen would otherwise reload the pet it just deleted.
      dismiss();
      await deletePet.mutateAsync(id);
      Toast.show({ type: 'success', text1: t('petForm.deleteSuccess') });
    } catch (error) {
      Toast.show({ type: 'error', text1: friendlyError(error, t) });
    }
  };

  // `null` is a loaded, empty address. Without one loaded the form would look blank and overwrite it.
  if (!pet || address === undefined) {
    const error = petQuery.error ?? addressQuery.error;
    let placeholder = <Loading />;
    if (isNotFoundError(petQuery.error)) {
      placeholder = (
        <EmptyState
          title={t('petDetail.unavailableTitle')}
          message={t('petDetail.unavailableMessage')}
        />
      );
    } else if (error) {
      const retry = () => {
        if (petQuery.isError) petQuery.refetch();
        if (addressQuery.isError) addressQuery.refetch();
      };
      placeholder = <LoadError error={error} onRetry={retry} />;
    }
    return (
      <SheetFrame onDismiss={dismiss} title={t('petForm.editTitle', { name: pet?.name ?? '' })}>
        {placeholder}
      </SheetFrame>
    );
  }

  return (
    <PetForm
      mode="edit"
      petId={pet.id}
      certificatePath={pet.certificatePath}
      breedingStatus={pet.breedingStatus}
      defaultValues={{
        name: pet.name,
        species: pet.species,
        breed: pet.breed,
        gender: pet.gender,
        dateOfBirth: pet.dateOfBirth,
        vaccinationUpToDate: pet.vaccinationUpToDate,
        pedigreeCertified: pet.pedigreeCertified,
        registrationNumber: pet.registrationNumber ?? '',
        description: pet.description,
        studTermsType: pet.studTerms.type,
        studFeeAmount: pet.studTerms.feeAmount !== undefined ? String(pet.studTerms.feeAmount) : '',
        addressLine: address?.addressLine ?? '',
        city: pet.city,
        weightKg: pet.weightKg !== undefined ? String(pet.weightKg) : '',
        coatColor: pet.coatColor ?? '',
        certificateShared: pet.certificateShared,
        state: address?.state ?? '',
        pincode: address?.pincode ?? '',
        photos: pet.photos,
        lastVetCheckup: pet.lastVetCheckup ?? '',
        hipScore: pet.hipScore ?? '',
        litterRef: pet.litterRef ?? '',
        ownerAttestsBreedingReady: pet.ownerAttestsBreedingReady,
        availableForMatching: pet.availableForMatching,
      }}
      onSuccess={dismiss}
    >
      {(body, footer) => (
        <>
          <SheetFrame
            onDismiss={dismiss}
            title={t('petForm.editTitle', { name: pet.name })}
            footer={footer}
            headerActions={
              <PressableSurface
                onPress={() => setIsConfirmOpen(true)}
                hitSlop={SHEET_HEADER_SLOP}
                style={styles.trash}
                accessibilityRole="button"
                accessibilityLabel={t('petForm.deleteAction')}
              >
                <Icon name="trash-outline" size={17} variant="heart" />
              </PressableSurface>
            }
          >
            {body}
          </SheetFrame>
          <Dialog
            visible={isConfirmOpen}
            onDismiss={() => setIsConfirmOpen(false)}
            title={t('petForm.deleteTitle', { name: pet.name })}
            message={t('petForm.deleteMessage')}
            actions={[
              { label: t('common.cancel'), onPress: () => setIsConfirmOpen(false) },
              { label: t('common.delete'), variant: 'decline', onPress: remove },
            ]}
          />
        </>
      )}
    </PetForm>
  );
}

const styles = StyleSheet.create(() => ({
  trash: {
    width: hs(36),
    height: hs(36),
    borderRadius: hs(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
