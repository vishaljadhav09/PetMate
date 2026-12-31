import { useTranslation } from 'react-i18next';
import { SheetFrame } from '@/common/components';
import { PetForm } from '@/features/pets/components/PetForm';
import { useGoBack } from '@/hooks/useGoBack';

export default function AddPetScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();

  return (
    <PetForm mode="create" onSuccess={goBack}>
      {(body, footer) => (
        <SheetFrame onDismiss={goBack} title={t('petForm.addTitle')} footer={footer}>
          {body}
        </SheetFrame>
      )}
    </PetForm>
  );
}
