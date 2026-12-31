import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as ImagePicker from 'expo-image-picker';
import {
  fetchMyProfile,
  setMatchAlerts,
  updateMyProfile,
} from '@/features/profile/services/profileService';
import * as supabaseModule from '@/integrations/supabase';
import { makePetRow, ME, OTHER } from '@/test-utils/factories';
import { argsOf } from '@/test-utils/fakeSupabase';
import type * as FakeSupabase from '@/test-utils/fakeSupabase';
import { DEFAULT_DISCOVER_FILTERS } from '../../utils/discoverFilters';
import { addFavorite, fetchFavoritePetIds, removeFavorite } from '../favoritesService';
import {
  cancelMatchRequest,
  completeMatchRequest,
  createMatchRequest,
  fetchMatchContact,
  fetchMatchRequests,
  respondToMatchRequest,
} from '../matchRequestsService';
import {
  createPet,
  deletePet,
  fetchNearbyPets,
  fetchPetAddress,
  fetchPetById,
  fetchPetOwner,
  fetchPets,
  savePetAddress,
  updatePet,
} from '../petsService';
import {
  createCertificateUrl,
  pickImage,
  removeCertificate,
  removePetPhotos,
  uploadCertificate,
  uploadPetPhoto,
} from '../photoService';
import { createRating, fetchRatingsForMatchRequest, fetchRatingsForUser } from '../ratingsService';
import { createReport } from '../reportsService';

jest.mock('@/integrations/supabase', () => {
  const { createFakeSupabase: create } = jest.requireActual<typeof FakeSupabase>(
    '@/test-utils/fakeSupabase'
  );
  const fake = create();
  return { supabase: fake.client, fake };
});

const { fake } = supabaseModule as unknown as {
  fake: ReturnType<typeof FakeSupabase.createFakeSupabase>;
};
const failure = { code: 'P0001', message: 'Species must match' };

const requestRow = {
  id: 'r1',
  sender_id: ME,
  sender_pet_id: 'pet-mine',
  recipient_id: OTHER,
  pet_id: 'pet-1',
  message: null,
  proposed_date: null,
  status: 'new',
  relative_warning: false,
  created_at: '2026-12-01T00:00:00Z',
  responded_at: null,
  completed_at: null,
};
const ratingRow = {
  id: 'rate-1',
  match_request_id: 'r1',
  rated_by: ME,
  rated_user: OTHER,
  rating: 4,
  comment: null,
  created_at: '2026-12-01T00:00:00Z',
};

const nearbyArgs = { lat: 1, lng: 1, filters: DEFAULT_DISCOVER_FILTERS };

beforeEach(() => fake.reset());

describe('every service passes server errors on', () => {
  const pet = { name: 'x' };
  const profile = {
    name: 'A',
    city: '',
    neighborhood: '',
    bio: '',
    phone: '',
    addressLine: '',
    state: '',
    pincode: '',
  };
  const request = { senderPetId: 'a', recipientPetId: 'b', message: 'hi' };

  it.each<[string, () => Promise<unknown>]>([
    ['fetchFavoritePetIds', () => fetchFavoritePetIds()],
    ['addFavorite', () => addFavorite('p')],
    ['removeFavorite', () => removeFavorite('p')],
    ['fetchMatchRequests', () => fetchMatchRequests()],
    ['createMatchRequest', () => createMatchRequest(request)],
    ['respondToMatchRequest', () => respondToMatchRequest('r', 'accepted')],
    ['fetchMatchContact', () => fetchMatchContact('r')],
    ['fetchPets', () => fetchPets()],
    ['fetchPetById', () => fetchPetById('p')],
    ['updatePet', () => updatePet('p', pet)],
    ['deletePet', () => deletePet('p')],
    ['fetchPetAddress', () => fetchPetAddress('p')],
    ['savePetAddress', () => savePetAddress('p', { addressLine: 'a', state: 's', pincode: '1' })],
    ['fetchPetOwner', () => fetchPetOwner('o')],
    ['fetchNearbyPets', () => fetchNearbyPets(nearbyArgs)],
    ['fetchRatingsForUser', () => fetchRatingsForUser('u')],
    ['fetchRatingsForMatchRequest', () => fetchRatingsForMatchRequest('r')],
    ['createRating', () => createRating({ matchRequestId: 'r', stars: 5 })],
    ['createReport', () => createReport({ petId: 'p', reason: 'spam' })],
    ['fetchMyProfile', () => fetchMyProfile(ME)],
    ['updateMyProfile', () => updateMyProfile(ME, profile)],
    ['setMatchAlerts', () => setMatchAlerts(ME, true)],
    ['createCertificateUrl', () => createCertificateUrl('path')],
    ['uploadCertificate', () => uploadCertificate(ME, 'p', 'file://a')],
    ['removePetPhotos', () => removePetPhotos(['url'])],
    ['uploadPetPhoto', () => uploadPetPhoto('file://a')],
  ])('%s', async (_name, call) => {
    fake.queue({ error: failure }, { error: failure });
    await expect(call()).rejects.toBe(failure);
  });
});

describe('match requests', () => {
  it('sends only the columns a client may write', async () => {
    fake.queue({ data: requestRow });
    const created = await createMatchRequest({
      senderPetId: 'pet-mine',
      recipientPetId: 'pet-1',
      message: 'Hi',
    });
    expect(argsOf(fake.calls[0], 'insert')).toEqual([
      { sender_pet_id: 'pet-mine', pet_id: 'pet-1', message: 'Hi', proposed_date: null },
    ]);
    expect(created).toMatchObject({ senderOwnerId: ME, recipientOwnerId: OTHER, message: '' });
  });

  it('changes status only through the checked database function', async () => {
    fake.queue({ data: requestRow }, { data: requestRow }, { data: requestRow });
    await respondToMatchRequest('r1', 'declined');
    await completeMatchRequest('r1');
    await cancelMatchRequest('r1');
    expect(fake.calls.map((call) => argsOf(call, 'args')?.[0])).toEqual([
      { p_id: 'r1', p_status: 'declined' },
      { p_id: 'r1', p_status: 'completed' },
      { p_id: 'r1', p_status: 'cancelled' },
    ]);
  });

  it('reads the contact, or null when there is none', async () => {
    fake.queue({ data: [{ contact_name: 'Ravi', contact_phone: '+91' }] }, { data: [] });
    await expect(fetchMatchContact('r1')).resolves.toEqual({ name: 'Ravi', phone: '+91' });
    await expect(fetchMatchContact('r1')).resolves.toBeNull();
  });
});

describe('pets', () => {
  it('applies every filter', async () => {
    fake.queue({ data: [makePetRow()] }, { data: [] });
    const pets = await fetchPets({
      ids: ['pet-1'],
      ownerId: OTHER,
      excludeOwnerId: ME,
      species: 'dog',
      gender: 'male',
      breedQuery: ' Bea ',
      verifiedOnly: true,
    });
    expect(pets).toHaveLength(1);
    expect(fake.calls[0].steps).toEqual(
      expect.arrayContaining([
        ['in', 'id', ['pet-1']],
        ['eq', 'owner_id', OTHER],
        ['neq', 'owner_id', ME],
        ['eq', 'species', 'dog'],
        ['eq', 'gender', 'male'],
        ['ilike', 'breed', '%Bea%'],
        ['eq', 'owner.verified_owner', true],
      ])
    );
  });

  it('keeps the server order and distance of nearby pets and skips vanished rows', async () => {
    fake.queue(
      {
        data: [
          { id: 'b', distance_m: 1240, total_count: 93 },
          { id: 'gone', distance_m: 1300, total_count: 93 },
          { id: 'a', distance_m: 9960, total_count: 93 },
        ],
      },
      { data: [{ pet_id: 'a', certificate_url: null, registration_number: 'KCI1' }] },
      { data: [makePetRow({ id: 'a' }), makePetRow({ id: 'b' })] }
    );
    const { pets, total } = await fetchNearbyPets({
      lat: 18.5,
      lng: 73.8,
      filters: {
        ...DEFAULT_DISCOVER_FILTERS,
        radiusKm: 2.5,
        pedigreeOnly: true,
        sameBreedOnly: true,
        studTerms: 'fixedFee',
        sortBy: 'rating',
      },
      savedOnly: true,
      breed: '  ',
      page: 2,
    });
    // BUG-056: the total and every filter come from the server
    expect(total).toBe(93);
    expect(pets.map((pet) => [pet.id, pet.distanceKm, pet.registrationNumber])).toEqual([
      ['b', 1.2, undefined],
      ['a', 10, 'KCI1'],
    ]);
    expect(argsOf(fake.calls[0], 'args')?.[0]).toMatchObject({
      p_radius_m: 2500,
      p_breed: undefined,
      p_offset: 60,
      p_pedigree_only: true,
      p_same_breed_only: true,
      p_stud_fee_type: 'fee',
      p_saved_only: true,
      p_sort: 'rating',
    });
  });

  it('skips the second query when nothing is nearby', async () => {
    fake.queue({ data: [] });
    await expect(fetchNearbyPets(nearbyArgs)).resolves.toEqual({ pets: [], total: 0 });
    expect(fake.calls).toHaveLength(1);
  });

  it('creates and updates pets', async () => {
    fake.queue({ data: makePetRow() }, { data: { id: 'pet-1', breeding_status: 'resting' } });
    const { id } = await createPet({
      name: 'Simba',
      species: 'dog',
      breed: 'Beagle',
      gender: 'male',
      dateOfBirth: '2020-01-01',
      vaccinationUpToDate: true,
      pedigreeCertified: false,
      description: '',
      studTerms: { type: 'free' },
      city: 'Pune',
      photos: [],
      certificateShared: false,
      ownerAttestsBreedingReady: true,
      breedingStatus: 'available',
      location: { lat: 18.5, lng: 73.8 },
    });
    expect(id).toBe('pet-1');
    await expect(updatePet('pet-1', { name: 'New' })).resolves.toEqual({
      id: 'pet-1',
      breedingStatus: 'resting',
    });
    expect(argsOf(fake.calls[1], 'update')).toEqual([{ pet_name: 'New' }]);
  });

  // BUG-057: the database refuses `select *` and these two columns
  it('never reads the private columns from the pets table', async () => {
    fake.queue({ data: [] }, { data: makePetRow() }, { data: [] });
    await fetchPets();
    await fetchPetById('pet-1');
    const selects = fake.calls
      .filter((call) => call.target === 'pets')
      .map((call) => String(argsOf(call, 'select')?.[0]));
    expect(selects).toHaveLength(2);
    for (const columns of selects) {
      expect(columns).not.toMatch(/\*|certificate_url|registration_number/);
    }
  });

  // BUG-058
  it('deletes the certificate and photos with the pet, even if the clean-up fails', async () => {
    fake.queue(
      { data: [{ pet_id: 'pet-1', certificate_url: 'me/doc.jpg', registration_number: null }] },
      { data: { photos: ['https://img/1.jpg'] } },
      { error: failure },
      { error: failure }
    );
    await deletePet('pet-1');
    expect(argsOf(fake.calls[2], 'remove')).toEqual([['me/doc.jpg']]);
    expect(argsOf(fake.calls[3], 'invoke')).toEqual([
      'delete-photos',
      { body: { urls: ['https://img/1.jpg'] } },
    ]);
  });

  it('reads and writes the private address', async () => {
    fake.queue(
      { data: null },
      { data: { address_line: '12 MG Road', state: 'MH', pincode: '411001' } },
      {}
    );
    await expect(fetchPetAddress('p')).resolves.toBeNull();
    await expect(fetchPetAddress('p')).resolves.toEqual({
      addressLine: '12 MG Road',
      state: 'MH',
      pincode: '411001',
    });
    await savePetAddress('p', { addressLine: ' 1 Road ', state: ' MH ', pincode: ' 411001 ' });
    expect(argsOf(fake.calls[2], 'upsert')).toEqual([
      { pet_id: 'p', address_line: '1 Road', state: 'MH', pincode: '411001' },
    ]);
  });

  it('never exposes an owner phone number', async () => {
    fake.queue({
      data: {
        id: OTHER,
        name: 'Ravi',
        city: null,
        neighborhood: null,
        verified_owner: true,
        rating_avg: 4.5,
        rating_count: 2,
      },
    });
    await expect(fetchPetOwner(OTHER)).resolves.toMatchObject({ phone: '', city: '' });
    expect(String(argsOf(fake.calls[0], 'select')?.[0])).not.toContain('phone');
  });
});

describe('favorites, ratings and reports', () => {
  it('reads and writes favorites', async () => {
    fake.queue({ data: [{ pet_id: 'a' }, { pet_id: 'b' }] }, {}, {});
    await expect(fetchFavoritePetIds()).resolves.toEqual(['a', 'b']);
    await addFavorite('c');
    await removeFavorite('a');
    expect(argsOf(fake.calls[1], 'insert')).toEqual([{ pet_id: 'c' }]);
    expect(argsOf(fake.calls[2], 'eq')).toEqual(['pet_id', 'a']);
  });

  it('maps ratings and never sends who is rated', async () => {
    fake.queue({ data: [ratingRow] }, { data: ratingRow }, { data: [ratingRow] });
    await expect(fetchRatingsForUser(OTHER)).resolves.toMatchObject([{ stars: 4 }]);
    await createRating({ matchRequestId: 'r1', stars: 4 });
    expect(argsOf(fake.calls[1], 'insert')).toEqual([
      { match_request_id: 'r1', rating: 4, comment: null },
    ]);
    await expect(fetchRatingsForMatchRequest('r1')).resolves.toHaveLength(1);
  });

  it('files a report', async () => {
    fake.queue({});
    await createReport({ petId: 'p', reason: 'scam' });
    expect(argsOf(fake.calls[0], 'insert')).toEqual([
      { reported_pet_id: 'p', reason: 'scam', details: null },
    ]);
  });
});

describe('profile', () => {
  it('joins the public and private rows', async () => {
    fake.queue(
      { data: { id: ME, name: 'Asha', rating_avg: 0, rating_count: 0, verified_owner: false } },
      { data: { phone: null, lat: 18.5, lng: 73.8, match_alerts: true } }
    );
    await expect(fetchMyProfile(ME)).resolves.toMatchObject({
      name: 'Asha',
      phone: '',
      homeLocation: { lat: 18.5, lng: 73.8 },
    });
  });

  it('clears empty fields and leaves the location alone unless it changed', async () => {
    const data = {
      name: ' Asha ',
      city: '',
      neighborhood: '',
      bio: '',
      phone: '',
      addressLine: '',
      state: '',
      pincode: '',
    };
    fake.queue({}, {}, {}, {});
    await updateMyProfile(ME, data);
    await updateMyProfile(ME, { ...data, homeLocation: null });
    expect(argsOf(fake.calls[0], 'update')?.[0]).toMatchObject({ name: 'Asha', city: null });
    expect(argsOf(fake.calls[1], 'update')?.[0]).not.toHaveProperty('lat');
    expect(argsOf(fake.calls[3], 'update')?.[0]).toMatchObject({ lat: null, lng: null });
  });
});

describe('photos and certificates', () => {
  const signature = {
    cloudName: 'c',
    apiKey: 'k',
    timestamp: 1,
    folder: 'petmate/me',
    signature: 's',
  };
  const respond = (ok: boolean, body: object) =>
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValue({ ok, json: async () => body } as unknown as Response);

  it('uploads a photo with a server signature', async () => {
    fake.queue({ data: signature });
    respond(true, { secure_url: 'https://img/1.jpg' });
    await expect(uploadPetPhoto('file://a')).resolves.toBe('https://img/1.jpg');
  });

  it('reports a refused upload', async () => {
    fake.queue({ data: signature });
    respond(false, { error: { message: 'Too large' } });
    await expect(uploadPetPhoto('file://a')).rejects.toThrow('Too large');
  });

  it("stores certificates under the owner's folder with a new path each time", async () => {
    fake.queue({}, {}, { data: { signedUrl: 'https://signed' } });
    await expect(uploadCertificate(ME, 'pet-1', 'file://a')).resolves.toMatch(
      /^user-me\/pet-1-\d+\.jpg$/
    );
    await removeCertificate('old');
    await expect(createCertificateUrl('p')).resolves.toBe('https://signed');
  });

  it('handles denied, cancelled and chosen images', async () => {
    const picker = jest.mocked(ImagePicker);
    type Permission = Awaited<ReturnType<typeof ImagePicker.requestMediaLibraryPermissionsAsync>>;
    picker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce({
      granted: false,
    } as Permission);
    await expect(pickImage()).resolves.toBeNull();
    await expect(pickImage()).resolves.toBeNull();
    picker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'file://x', width: 1, height: 1 }],
    });
    await expect(pickImage()).resolves.toBe('file://x');
  });
});
