import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/common/components';
import type { MyProfile } from '../../types';
import { ProfileForm } from '../ProfileForm';

export interface EditProfileSheetProps {
  visible: boolean;
  profile: MyProfile;
  onDismiss: () => void;
}

/** Bottom sheet holding the owner's editable details. Closes itself after a successful save. */
export function EditProfileSheet({ visible, profile, onDismiss }: EditProfileSheetProps) {
  const { t } = useTranslation();
  if (!visible) return null;

  return (
    <ProfileForm profile={profile} onSaved={onDismiss}>
      {(body, footer) => (
        <BottomSheet visible onDismiss={onDismiss} title={t('profile.editTitle')} footer={footer}>
          {body}
        </BottomSheet>
      )}
    </ProfileForm>
  );
}
