import { describe, expect, it } from '@jest/globals';
import { onboardingProfileSchema, profileSchema } from '@/features/profile/schemas/profileSchema';
import { matchRequestSchema } from '../matchRequestSchema';
import { petSchema } from '../petSchema';
import { ratingSchema } from '../ratingSchema';
import { reportSchema } from '../reportSchema';

interface Schema {
  safeParse: (value: unknown) => {
    success: boolean;
    error?: { issues: { path: PropertyKey[]; message: string }[] };
  };
}

function errorsOf(schema: Schema, value: object): Record<string, string> {
  const issues = schema.safeParse(value).error?.issues ?? [];
  return Object.fromEntries(issues.map((issue) => [issue.path.join('.'), issue.message]));
}

const pet = {
  name: 'Simba',
  species: 'dog',
  breed: 'Beagle',
  gender: 'male',
  dateOfBirth: '2020-01-01',
  vaccinationUpToDate: true,
  pedigreeCertified: false,
  certificateShared: false,
  studTermsType: 'negotiable',
  addressLine: '12 MG Road',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411001',
  photos: [],
  ownerAttestsBreedingReady: true,
  availableForMatching: true,
};

describe('petSchema', () => {
  it('accepts a complete pet', () => {
    expect(errorsOf(petSchema, pet)).toEqual({});
  });

  it.each([
    ['name', '', 'validation.required'],
    ['name', '   ', 'validation.required'],
    ['name', 'x'.repeat(41), 'validation.nameTooLong'],
    ['breed', '', 'validation.required'],
    ['breed', 'x'.repeat(61), 'validation.breedTooLong'],
    ['dateOfBirth', '2020-02-30', 'validation.dateInvalid'],
    ['dateOfBirth', '2999-01-01', 'validation.dobFuture'],
    ['weightKg', '0', 'validation.weightInvalid'],
    ['weightKg', '1201', 'validation.weightInvalid'],
    ['weightKg', 'abc', 'validation.weightInvalid'],
    ['pincode', '011001', 'validation.pincodeInvalid'],
    ['pincode', '41100', 'validation.pincodeInvalid'],
    ['addressLine', 'ab', 'validation.addressLineRequired'],
    ['photos', ['1', '2', '3', '4', '5'], 'validation.photosMax'],
    ['lastVetCheckup', '2999-01-01', 'validation.dateFuture'],
    ['description', 'x'.repeat(501), 'validation.descriptionMax'],
    ['ownerAttestsBreedingReady', false, 'validation.attestRequired'],
  ])('rejects %s = %j', (field, value, message) => {
    expect(errorsOf(petSchema, { ...pet, [field]: value })).toMatchObject({ [field]: message });
  });

  // BUG-019
  it('rejects a birth date the database refuses', () => {
    expect(errorsOf(petSchema, { ...pet, dateOfBirth: '1990-01-01' })).toHaveProperty(
      'dateOfBirth'
    );
    expect(errorsOf(petSchema, { ...pet, dateOfBirth: '1990-01-02' })).toEqual({});
  });

  it('needs a registration number only for pedigree pets', () => {
    expect(errorsOf(petSchema, { ...pet, pedigreeCertified: true })).toHaveProperty(
      'registrationNumber'
    );
  });

  describe('stud fee', () => {
    const fee = (studFeeAmount: string) =>
      errorsOf(petSchema, { ...pet, studTermsType: 'fixedFee', studFeeAmount });

    it.each(['0', '5000', '1000000'])('accepts %s', (value) => expect(fee(value)).toEqual({}));

    // BUG-010: `stud_fee integer check (between 0 and 1000000)`
    it.each(['99.5', '1000001', '-1', '', ' ', 'abc', '1e3'])('rejects %j', (value) =>
      expect(fee(value)).toHaveProperty('studFeeAmount')
    );
  });
});

describe('profileSchema', () => {
  const profile = {
    name: 'Asha',
    addressLine: '',
    city: '',
    state: '',
    neighborhood: '',
    bio: '',
    pincode: '',
    phone: '',
  };

  it('needs a city only during onboarding', () => {
    expect(errorsOf(profileSchema, profile)).toEqual({});
    expect(errorsOf(onboardingProfileSchema, profile)).toEqual({ city: 'validation.required' });
  });

  it.each(['+919876543210', '+12025550123'])('accepts phone %s', (phone) =>
    expect(errorsOf(profileSchema, { ...profile, phone })).toEqual({})
  );

  it.each(['9876543210', '+0123456789', '+91 98765 43210', '+9198'])('rejects phone %s', (phone) =>
    expect(errorsOf(profileSchema, { ...profile, phone })).toEqual({
      phone: 'validation.phoneInvalid',
    })
  );
});

describe('other schemas', () => {
  it('validates match requests', () => {
    const request = { senderPetId: 'p', message: 'Hi', proposedDate: '' };
    expect(errorsOf(matchRequestSchema, request)).toEqual({});
    expect(errorsOf(matchRequestSchema, { ...request, message: ' ' })).toHaveProperty('message');
    expect(errorsOf(matchRequestSchema, { ...request, message: 'x'.repeat(301) })).toHaveProperty(
      'message'
    );
    expect(errorsOf(matchRequestSchema, { ...request, proposedDate: '2020-01-01' })).toEqual({
      proposedDate: 'validation.datePast',
    });
  });

  it('validates ratings and reports', () => {
    expect(errorsOf(ratingSchema, { stars: 0 })).toHaveProperty('stars');
    expect(errorsOf(ratingSchema, { stars: 5 })).toEqual({});
    expect(errorsOf(reportSchema, { reason: 'spam', details: 'x'.repeat(501) })).toHaveProperty(
      'details'
    );
    expect(errorsOf(reportSchema, { reason: 'nope' })).toHaveProperty('reason');
  });
});
