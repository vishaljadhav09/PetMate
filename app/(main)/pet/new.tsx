import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SheetFrame } from '@/common/components';
import { PetForm } from '@/features/pets/components/PetForm';

export default function AddPetScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <PetForm mode="create" onSuccess={() => router.back()}>
      {(body, footer) => (
        <SheetFrame onDismiss={() => router.back()} title={t('petForm.addTitle')} footer={footer}>
          {body}
        </SheetFrame>
      )}
    </PetForm>
  );
}
