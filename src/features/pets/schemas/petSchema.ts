import { z } from 'zod/v4';
import { PINCODE_PATTERN } from '@/utils/address';
import { todayIso } from '@/utils/dateInput';

/** Limits of the `stud_fee` and `date_of_birth` columns. */
const STUD_FEE_MAX = 1_000_000;
const EARLIEST_BIRTH_DATE = '1990-01-01';

/**
 * `studFeeAmount` stays a plain optional string (what an `Input` actually
 * produces) rather than `z.coerce.number()` — coercing an empty string with
 * `z.coerce.number()` yields `0`, not `undefined`, which would defeat the
 * "required when studTermsType is 'fixedFee'" check below. It's parsed to a
 * number explicitly wherever it's consumed (`PetForm`'s submit handler).
 */
export const petSchema = z
  .object({
    name: z.string().trim().min(1, 'validation.required').max(40, 'validation.nameTooLong'),
    species: z.enum(['dog', 'cat', 'bird', 'rabbit', 'horse', 'other']),
    breed: z.string().trim().min(1, 'validation.required').max(60, 'validation.breedTooLong'),
    gender: z.enum(['male', 'female']),
    dateOfBirth: z.iso
      .date('validation.dateInvalid')
      .refine((value) => value <= todayIso(), { message: 'validation.dobFuture' })
      .refine((value) => value > EARLIEST_BIRTH_DATE, { message: 'validation.dobTooEarly' }),
    vaccinationUpToDate: z.boolean(),
    pedigreeCertified: z.boolean(),
    registrationNumber: z
      .string()
      .trim()
      .max(40, 'validation.registrationNumberTooLong')
      .optional(),
    description: z.string().trim().max(500, 'validation.descriptionMax').optional(),
    weightKg: z
      .string()
      .trim()
      .refine((value) => !value || (Number(value) >= 0.01 && Number(value) <= 1200), {
        message: 'validation.weightInvalid',
      })
      .optional(),
    coatColor: z.string().trim().max(40, 'validation.coatTooLong').optional(),
    certificateShared: z.boolean(),
    studTermsType: z.enum(['fixedFee', 'negotiable', 'pickOfLitter', 'free']),
    studFeeAmount: z.string().optional(),
    addressLine: z
      .string()
      .trim()
      .min(3, 'validation.addressLineRequired')
      .max(200, 'validation.addressLineMax'),
    city: z.string().trim().min(1, 'validation.required').max(60, 'validation.cityTooLong'),
    state: z.string().trim().min(2, 'validation.required').max(60, 'validation.stateMax'),
    pincode: z.string().trim().regex(PINCODE_PATTERN, 'validation.pincodeInvalid'),
    photos: z.array(z.string()).max(4, 'validation.photosMax'),
    lastVetCheckup: z
      .union([z.literal(''), z.iso.date('validation.dateInvalid')])
      .refine((value) => value <= todayIso(), { message: 'validation.dateFuture' })
      .optional(),
    hipScore: z.string().trim().max(40, 'validation.hipScoreTooLong').optional(),
    litterRef: z.string().trim().max(60, 'validation.litterRefTooLong').optional(),
    ownerAttestsBreedingReady: z.boolean(),
    availableForMatching: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.studTermsType === 'fixedFee') {
      const text = data.studFeeAmount?.trim() ?? '';
      if (!text || Number.isNaN(Number(text))) {
        ctx.addIssue({
          code: 'custom',
          path: ['studFeeAmount'],
          message: 'validation.studFeeRequired',
        });
      } else if (!/^\d+$/.test(text) || Number(text) > STUD_FEE_MAX) {
        ctx.addIssue({
          code: 'custom',
          path: ['studFeeAmount'],
          message: 'validation.studFeeRange',
        });
      }
    }
    if (data.availableForMatching && !data.ownerAttestsBreedingReady) {
      ctx.addIssue({
        code: 'custom',
        path: ['ownerAttestsBreedingReady'],
        message: 'validation.attestRequired',
      });
    }
    if (data.pedigreeCertified && !data.registrationNumber?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['registrationNumber'],
        message: 'validation.registrationNumberRequired',
      });
    }
  });

export type PetFormData = z.infer<typeof petSchema>;
