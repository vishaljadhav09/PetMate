import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import Toast from 'react-native-toast-message';
import { deleteMyAccount } from '@/features/auth/services/authService';
import { savePushLanguage } from '@/features/notifications/services/pushService';
import i18n from '@/i18n/config';
import { makeProfile, ME } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import { updateMyProfile } from '../services/profileService';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { LanguageSelector } from './LanguageSelector';
import { ProfileForm } from './ProfileForm';

jest.mock('../services/profileService');
jest.mock('@/features/auth/services/authService');
jest.mock('@/features/notifications/services/pushService');

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Toast, 'show').mockImplementation(() => undefined);
  signInAs(ME);
  jest.mocked(updateMyProfile).mockResolvedValue(undefined);
});

describe('ProfileForm', () => {
  const onSaved = jest.fn();
  const renderForm = (profile = makeProfile(), requireCity = false) =>
    renderWithProviders(
      <ProfileForm profile={profile} onSaved={onSaved} requireCity={requireCity}>
        {(body, footer) => (
          <>
            {body}
            {footer}
          </>
        )}
      </ProfileForm>
    );
  const save = () => fireEvent.press(screen.getByRole('button', { name: 'Save profile' }));

  it('saves without looking the address up when it did not change', async () => {
    renderForm();
    fireEvent.changeText(screen.getByLabelText('Name, required'), 'Asha K');
    save();
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(Location.geocodeAsync).not.toHaveBeenCalled();
    expect(jest.mocked(updateMyProfile).mock.lastCall?.[1]).not.toHaveProperty('homeLocation');
  });

  it('locates a new address', async () => {
    renderForm();
    fireEvent.changeText(screen.getByLabelText('Pincode'), '411001');
    save();
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(updateMyProfile).toHaveBeenCalledWith(
      ME,
      expect.objectContaining({ homeLocation: { lat: 18.52, lng: 73.85 } })
    );
  });

  it('rejects a bad phone number and a missing city', async () => {
    renderForm(makeProfile({ city: '', phone: '98765' }), true);
    save();
    expect(await screen.findByText(/country code/)).toBeTruthy();
    expect(screen.getByText('This field is required')).toBeTruthy();
    expect(updateMyProfile).not.toHaveBeenCalled();
  });

  // BUG-024
  it('says when saving failed because of the connection', async () => {
    jest.mocked(updateMyProfile).mockRejectedValue({ message: 'TypeError: Failed to fetch' });
    renderForm();
    save();
    await waitFor(() =>
      expect(Toast.show).toHaveBeenCalledWith({
        type: 'error',
        text1: 'Network error. Check your connection.',
      })
    );
    expect(onSaved).not.toHaveBeenCalled();
  });
});

describe('DeleteAccountDialog', () => {
  it('deletes only after confirmation, once', async () => {
    let finish: () => void = () => undefined;
    jest.mocked(deleteMyAccount).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const onDismiss = jest.fn();
    renderWithProviders(<DeleteAccountDialog visible onDismiss={onDismiss} />);
    expect(deleteMyAccount).not.toHaveBeenCalled();
    fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    // BUG-025: a second tap must not start a second deletion
    fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    expect(deleteMyAccount).toHaveBeenCalledTimes(1);
    finish();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled());
  });

  it('reports a failure', async () => {
    jest.mocked(deleteMyAccount).mockRejectedValue(new Error('no'));
    const onDismiss = jest.fn();
    renderWithProviders(<DeleteAccountDialog visible onDismiss={onDismiss} />);
    fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
    expect(Toast.show).toHaveBeenCalled();
  });
});

describe('LanguageSelector', () => {
  it('switches the app language, also for notifications, even offline', async () => {
    jest.mocked(savePushLanguage).mockRejectedValue(new Error('offline'));
    renderWithProviders(<LanguageSelector />);
    fireEvent.press(screen.getByText('मराठी'));
    await waitFor(() => expect(i18n.language).toBe('mr'));
    await waitFor(() => expect(savePushLanguage).toHaveBeenCalledWith(ME, 'mr'));
    await i18n.changeLanguage('en');
  });
});
