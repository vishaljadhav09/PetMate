import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import Toast from 'react-native-toast-message';
import { makePet, ME } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import { createPet, savePetAddress, updatePet } from '../../services/petsService';
import { removePetPhotos } from '../../services/photoService';
import { PetForm } from './PetForm';

jest.mock('../../services/petsService');
jest.mock('../../services/photoService');

const filled = {
  name: 'Simba',
  breed: 'Beagle',
  dateOfBirth: '2020-01-01',
  addressLine: '12 MG Road',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411001',
  ownerAttestsBreedingReady: true,
};

describe('PetForm', () => {
  const onSuccess = jest.fn();
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Toast, 'show').mockImplementation(() => undefined);
    signInAs(ME);
    jest.mocked(createPet).mockResolvedValue(makePet({ id: 'new-pet' }));
    jest.mocked(updatePet).mockResolvedValue(makePet({ id: 'new-pet' }));
    jest.mocked(savePetAddress).mockResolvedValue(undefined);
    jest.mocked(removePetPhotos).mockResolvedValue(undefined);
  });

  const renderForm = (defaultValues: object = filled) =>
    renderWithProviders(
      <PetForm mode="create" defaultValues={defaultValues} onSuccess={onSuccess}>
        {(body, footer) => (
          <>
            {body}
            {footer}
          </>
        )}
      </PetForm>
    );
  const submit = () => fireEvent.press(screen.getByRole('button', { name: /^(add|save).*pet/i }));

  it('saves the pet, then its private address', async () => {
    renderForm();
    submit();
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(createPet).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Simba', location: { lat: 18.52, lng: 73.85 } })
    );
    expect(savePetAddress).toHaveBeenCalledWith('new-pet', {
      addressLine: '12 MG Road',
      state: 'Maharashtra',
      pincode: '411001',
    });
  });

  it('shows required errors and saves nothing', async () => {
    renderForm({});
    submit();
    expect((await screen.findAllByText('This field is required')).length).toBeGreaterThan(1);
    expect(createPet).not.toHaveBeenCalled();
  });

  // BUG-004
  it('does not add the pet twice when the address fails and the owner tries again', async () => {
    jest.mocked(savePetAddress).mockRejectedValueOnce(new Error('Network request failed'));
    renderForm();
    submit();
    await waitFor(() => expect(Toast.show).toHaveBeenCalled());
    expect(onSuccess).not.toHaveBeenCalled();

    submit();
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(createPet).toHaveBeenCalledTimes(1);
    expect(savePetAddress).toHaveBeenCalledTimes(2);
  });

  // BUG-058
  it('deletes removed photos only once the pet is saved, and saves even if that fails', async () => {
    jest.mocked(createPet).mockRejectedValueOnce(new Error('Network request failed'));
    jest.mocked(removePetPhotos).mockRejectedValue(new Error('offline'));
    renderForm({ ...filled, photos: ['old', 'kept'] });
    fireEvent.press(screen.getAllByRole('button', { name: 'Remove photo' })[0]);
    submit();
    await waitFor(() => expect(Toast.show).toHaveBeenCalled());
    expect(removePetPhotos).not.toHaveBeenCalled();

    submit();
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(createPet).toHaveBeenLastCalledWith(expect.objectContaining({ photos: ['kept'] }));
    expect(removePetPhotos).toHaveBeenCalledWith(['old']);
  });

  // BUG-031
  it('ignores a second tap while the address is being looked up', async () => {
    let found: (value: Location.LocationGeocodedLocation[]) => void = () => undefined;
    jest
      .mocked(Location.geocodeAsync)
      .mockReturnValueOnce(new Promise((resolve) => (found = resolve)));
    renderForm();
    submit();
    await waitFor(() => expect(Location.geocodeAsync).toHaveBeenCalled());
    submit();
    found([{ latitude: 18.5, longitude: 73.8 }]);
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(createPet).toHaveBeenCalledTimes(1);
  });
});
