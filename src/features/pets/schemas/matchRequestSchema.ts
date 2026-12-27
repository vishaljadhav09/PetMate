import { z } from 'zod/v4';
import { todayIso } from '@/utils/dateInput';

export const matchRequestSchema = z.object({
  senderPetId: z.string().min(1, 'validation.required'),
  message: z.string().trim().min(1, 'validation.required').max(300, 'validation.messageMax'),
  proposedDate: z
    .union([z.literal(''), z.iso.date('validation.dateInvalid')])
    .refine((value) => value === '' || value >= todayIso(), { message: 'validation.datePast' })
    .optional(),
});

export type MatchRequestFormData = z.infer<typeof matchRequestSchema>;
