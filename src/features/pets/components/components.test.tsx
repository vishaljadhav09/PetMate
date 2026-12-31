import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import Toast from 'react-native-toast-message';
import { makeOwner, makePet, makeRequest, ME, OTHER } from '@/test-utils/factories';
import { renderWithProviders, signInAs } from '@/test-utils/render';
import { addFavorite, fetchFavoritePetIds } from '../services/favoritesService';
import {
  cancelMatchRequest,
  completeMatchRequest,
  createMatchRequest,
  fetchMatchContact,
  respondToMatchRequest,
} from '../services/matchRequestsService';
import { fetchPetById, fetchPetOwner, updatePet } from '../services/petsService';
import { pickImage, uploadPetPhoto } from '../services/photoService';
import { createRating, fetchRatingsForMatchRequest } from '../services/ratingsService';
import { createReport } from '../services/reportsService';
import { DEFAULT_DISCOVER_FILTERS } from '../utils/discoverFilters';
import { FilterSheet } from './FilterSheet';
import { MyPetCard } from './MyPetCard';
import { PetCard } from './PetCard';
import { PhotoPicker } from './PhotoPicker';
import { RatingStars } from './RatingStars';
import { ReportPetCard } from './ReportPetCard';
import { RequestCard } from './RequestCard';
import { SendMatchRequestForm } from './SendMatchRequestForm';

jest.mock('../services/favoritesService');
jest.mock('../services/matchRequestsService');
jest.mock('../services/petsService');
jest.mock('../services/photoService');
jest.mock('../services/ratingsService');
jest.mock('../services/reportsService');

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const toastText = () => jest.mocked(Toast.show).mock.lastCall?.[0].text1;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Toast, 'show').mockImplementation(() => undefined);
  signInAs(ME);
  jest.mocked(fetchPetOwner).mockResolvedValue(makeOwner());
  jest.mocked(fetchPetById).mockImplementation(async (id) => makePet({ id }));
  jest.mocked(fetchRatingsForMatchRequest).mockResolvedValue([]);
  jest.mocked(fetchMatchContact).mockResolvedValue({ name: 'Ravi', phone: '+911234567890' });
  jest.mocked(respondToMatchRequest).mockResolvedValue(makeRequest());
  jest.mocked(cancelMatchRequest).mockResolvedValue(makeRequest());
  jest.mocked(completeMatchRequest).mockResolvedValue(makeRequest());
});

describe('RequestCard', () => {
  it('lets the recipient accept or decline, and hides the phone until then', async () => {
    renderWithProviders(<RequestCard request={makeRequest()} direction="inbox" />);
    await screen.findByText('Ravi Kumar');
    expect(fetchMatchContact).not.toHaveBeenCalled();
    fireEvent.press(button('Accept request'));
    await waitFor(() => expect(respondToMatchRequest).toHaveBeenCalledWith('req-1', 'accepted'));
  });

  it('declines', async () => {
    renderWithProviders(<RequestCard request={makeRequest()} direction="inbox" />);
    fireEvent.press(button('Decline'));
    await waitFor(() => expect(respondToMatchRequest).toHaveBeenCalledWith('req-1', 'declined'));
  });

  it('lets the sender only cancel', async () => {
    const request = makeRequest({ senderOwnerId: ME, recipientOwnerId: OTHER });
    renderWithProviders(<RequestCard request={request} direction="sent" />);
    expect(screen.queryByRole('button', { name: 'Accept request' })).toBeNull();
    fireEvent.press(button(/cancel/i));
    await waitFor(() => expect(cancelMatchRequest).toHaveBeenCalledWith('req-1'));
  });

  it('reveals the phone after acceptance and can be completed', async () => {
    renderWithProviders(
      <RequestCard request={makeRequest({ status: 'accepted' })} direction="inbox" />
    );
    expect(await screen.findByText('+911234567890')).toBeTruthy();
    fireEvent.press(button(/complete/i));
    await waitFor(() => expect(completeMatchRequest).toHaveBeenCalledWith('req-1'));
  });

  it('offers a rating once, after completion', async () => {
    jest.mocked(createRating).mockResolvedValue({
      id: 'x',
      matchRequestId: 'req-1',
      raterUserId: ME,
      ratedUserId: OTHER,
      stars: 5,
      createdAt: '',
    });
    renderWithProviders(
      <RequestCard request={makeRequest({ status: 'completed' })} direction="inbox" />
    );
    fireEvent.press(await screen.findByRole('button', { name: /rate ravi/i }));
    fireEvent.press(await screen.findByRole('button', { name: /submit/i }));
    await waitFor(() =>
      expect(createRating).toHaveBeenCalledWith({
        matchRequestId: 'req-1',
        stars: 5,
        comment: undefined,
      })
    );
  });

  it('shows the database reason when an action is refused', async () => {
    jest
      .mocked(respondToMatchRequest)
      .mockRejectedValue({ code: 'P0001', message: 'That status change is not allowed' });
    renderWithProviders(<RequestCard request={makeRequest()} direction="inbox" />);
    fireEvent.press(button('Accept request'));
    await waitFor(() => expect(toastText()).toBe('That status change is not allowed.'));
  });

  it('warns about possible relatives', () => {
    renderWithProviders(
      <RequestCard request={makeRequest({ relativeWarning: true })} direction="inbox" />
    );
    expect(screen.getByText(/litter|related|relative/i)).toBeTruthy();
  });
});

describe('SendMatchRequestForm', () => {
  const onSuccess = jest.fn();
  const renderForm = () =>
    renderWithProviders(
      <SendMatchRequestForm
        recipientPet={makePet()}
        eligibleSenderPets={[makePet({ id: 'mine', name: 'Bella' })]}
        onSuccess={onSuccess}
        onCancel={jest.fn()}
      />
    );

  it('needs the not-related confirmation and a message', async () => {
    renderForm();
    expect(button('Send match request')).toBeDisabled();
    fireEvent.press(screen.getByRole('checkbox'));
    fireEvent.press(button('Send match request'));
    expect(await screen.findByText('This field is required')).toBeTruthy();
    expect(createMatchRequest).not.toHaveBeenCalled();
  });

  it('sends the request', async () => {
    jest.mocked(createMatchRequest).mockResolvedValue(makeRequest());
    renderForm();
    fireEvent.press(screen.getByRole('checkbox'));
    fireEvent.changeText(screen.getByPlaceholderText(/happy to share/), ' Hello ');
    fireEvent.press(button('Send match request'));
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(createMatchRequest).toHaveBeenCalledWith({
      senderPetId: 'mine',
      recipientPetId: 'pet-1',
      message: 'Hello',
      proposedDate: undefined,
    });
  });
});

describe('FilterSheet', () => {
  it('applies a draft only when confirmed, and resets', () => {
    const onApply = jest.fn();
    renderWithProviders(
      <FilterSheet
        visible
        filters={{ ...DEFAULT_DISCOVER_FILTERS, pedigreeOnly: true }}
        myBreed="Beagle"
        resultCount={3}
        onDraftChange={jest.fn()}
        onApply={onApply}
        onDismiss={jest.fn()}
      />
    );
    fireEvent.press(screen.getByRole('switch', { name: 'Vaccinations up to date' }));
    fireEvent.press(screen.getByText('Top rated'));
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.press(button('Show 3 compatible pets'));
    expect(onApply).toHaveBeenLastCalledWith({
      ...DEFAULT_DISCOVER_FILTERS,
      pedigreeOnly: true,
      vaccinatedOnly: true,
      sortBy: 'rating',
    });
    fireEvent.press(button('Reset'));
    fireEvent.press(button('Show 3 compatible pets'));
    expect(onApply).toHaveBeenLastCalledWith(DEFAULT_DISCOVER_FILTERS);
  });
});

describe('ReportPetCard', () => {
  it('sends the report and closes', async () => {
    jest.mocked(createReport).mockResolvedValue(undefined);
    const onClose = jest.fn();
    renderWithProviders(<ReportPetCard petId="pet-1" onClose={onClose} />);
    fireEvent.press(button('Submit report'));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(createReport).toHaveBeenCalledWith({
      petId: 'pet-1',
      reason: 'no_health_docs',
      details: undefined,
    });
  });

  // BUG-022
  it('explains a second report about the same pet correctly', async () => {
    jest.mocked(createReport).mockRejectedValue({ code: '23505', message: 'duplicate key' });
    renderWithProviders(<ReportPetCard petId="pet-1" onClose={jest.fn()} />);
    fireEvent.press(button('Submit report'));
    await waitFor(() => expect(toastText()).toBe('You already reported this pet.'));
  });
});

describe('PhotoPicker', () => {
  it('adds, removes and limits photos', async () => {
    const onChange = jest.fn();
    jest.mocked(pickImage).mockResolvedValue('file://new');
    jest.mocked(uploadPetPhoto).mockResolvedValue('https://img/new.jpg');
    const view = renderWithProviders(<PhotoPicker value={['a']} onChange={onChange} />);
    fireEvent.press(button(/add/i));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(['a', 'https://img/new.jpg']));
    fireEvent.press(button(/remove/i));
    expect(onChange).toHaveBeenLastCalledWith([]);
    view.rerender(<PhotoPicker value={['a', 'b', 'c', 'd']} onChange={onChange} />);
    expect(screen.queryByRole('button', { name: /add/i })).toBeNull();
  });

  it('reports a failed upload and keeps the other photos', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const onChange = jest.fn();
    jest.mocked(pickImage).mockResolvedValue('file://new');
    jest.mocked(uploadPetPhoto).mockRejectedValue(new Error('offline'));
    renderWithProviders(<PhotoPicker value={['a']} onChange={onChange} />);
    fireEvent.press(button(/add/i));
    await waitFor(() => expect(Toast.show).toHaveBeenCalled());
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('MyPetCard', () => {
  const open = async (pet = makePet()) => {
    renderWithProviders(<MyPetCard pet={pet} onEdit={jest.fn()} onViewMatches={jest.fn()} />);
    fireEvent.press(button(/simba/i));
  };

  it('changes the status', async () => {
    jest.mocked(updatePet).mockResolvedValue(makePet({ breedingStatus: 'resting' }));
    await open();
    fireEvent.press(await screen.findByRole('radio', { name: /resting/i }));
    await waitFor(() =>
      expect(updatePet).toHaveBeenCalledWith('pet-1', { breedingStatus: 'resting' })
    );
  });

  // BUG-023
  it('says why a pet that is too young was not made available', async () => {
    const young = makePet({
      dateOfBirth: new Date().toISOString().slice(0, 10),
      breedingStatus: 'not_available',
      availableForMatching: false,
    });
    // The database keeps the pet unavailable without raising an error.
    jest.mocked(updatePet).mockResolvedValue(young);
    await open(young);
    fireEvent.press(await screen.findByRole('radio', { name: /available/i }));
    await waitFor(() => expect(toastText()).toMatch(/breeding age/i));
  });
});

describe('PetCard', () => {
  // BUG-029
  it('says a pet was saved only once it really was', async () => {
    let finish: () => void = () => undefined;
    jest.mocked(fetchFavoritePetIds).mockResolvedValue([]);
    jest.mocked(addFavorite).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    renderWithProviders(<PetCard pet={makePet()} />);
    fireEvent.press(button('Save pet'));
    await waitFor(() => expect(addFavorite).toHaveBeenCalled());
    expect(Toast.show).not.toHaveBeenCalled();
    finish();
    await waitFor(() => expect(toastText()).toBe('Saved to shortlist'));
  });
});

describe('PetCard for screen readers', () => {
  // BUG-035
  it('is not one big button that hides the heart and the details', () => {
    renderWithProviders(<PetCard pet={makePet()} onPress={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Simba' })).toBeNull();
    expect(button('Save pet')).toBeTruthy();
    expect(button('View profile, Simba')).toBeTruthy();
  });
});

describe('RatingStars', () => {
  // BUG-030
  it('tells screen readers which rating is chosen', () => {
    renderWithProviders(<RatingStars value={3} onChange={jest.fn()} />);
    expect(screen.getByRole('radio', { name: '3/5' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '4/5' })).not.toBeChecked();
  });
});
