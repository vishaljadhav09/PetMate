/**
 * Translation keys for the messages the database raises (`raise exception` in supabase/migrations).
 * A test checks that every message in the migrations is listed here.
 */
export const DATABASE_MESSAGE_KEYS: Record<string, string> = {
  'Not signed in': 'errors.sessionExpired',
  'Add your phone number in your profile before sending requests': 'errors.rules.phoneRequired',
  'Both pets must have reached breeding age': 'errors.rules.breedingAge',
  'Contact details are shared only after the request is accepted':
    'errors.rules.contactAfterAccept',
  'Daily request limit reached. Try again tomorrow.': 'errors.rules.dailyLimit',
  'Date of birth cannot be in the future': 'errors.rules.dobFuture',
  'Pet limit reached (5 active pets). Archive one or contact support.': 'errors.rules.petLimit',
  'Pet not found': 'errors.rules.petNotFound',
  'Pets must be of opposite gender': 'errors.rules.oppositeGender',
  'Please confirm the pet is healthy and ready for breeding before setting it as available.':
    'errors.rules.attestFirst',
  'Request not found': 'errors.rules.requestNotFound',
  'Species must match': 'errors.rules.speciesMatch',
  'That status change is not allowed': 'errors.rules.statusChange',
  'This pet is not available right now': 'errors.rules.petUnavailable',
  'You can only offer your own pet': 'errors.rules.ownPetOnly',
  'You can rate only after a completed match': 'errors.rules.rateAfterMatch',
  'You cannot report yourself': 'errors.rules.reportSelf',
  'You cannot send a request to your own pet': 'errors.rules.requestOwnPet',
  'You were not part of this match': 'errors.rules.notInMatch',
  'Your pet is not set as available': 'errors.rules.senderUnavailable',
  'Your pet is still waiting for approval': 'errors.rules.senderPending',
};
