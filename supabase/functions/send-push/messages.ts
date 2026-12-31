export type PushEvent = 'request' | 'accepted' | 'declined';

interface PushMessage {
  title: string;
  body: string;
}

type Messages = Record<PushEvent, (petName: string | undefined) => PushMessage>;

/** Keep the languages in step with `src/i18n/language.ts` and the check in migration 0012. */
const MESSAGES: Record<string, Messages> = {
  en: {
    request: (petName) => ({
      title: 'New match request',
      body: `Someone is interested in ${petName ?? 'your pet'}.`,
    }),
    accepted: () => ({ title: 'Request accepted', body: 'Open Kinly to see contact details.' }),
    declined: () => ({ title: 'Request declined', body: 'The owner declined your request.' }),
  },
  mr: {
    request: (petName) => ({
      title: 'नवीन मॅच विनंती',
      body: petName
        ? `कोणालातरी ${petName} मध्ये रस आहे.`
        : 'कोणालातरी तुमच्या पाळीव प्राण्यामध्ये रस आहे.',
    }),
    accepted: () => ({
      title: 'विनंती स्वीकारली',
      body: 'संपर्क तपशील पाहण्यासाठी Kinly उघडा.',
    }),
    declined: () => ({ title: 'विनंती नाकारली', body: 'मालकाने तुमची विनंती नाकारली.' }),
  },
  ar: {
    request: (petName) => ({
      title: 'طلب تزاوج جديد',
      body: petName ? `هناك من يهتم بـ ${petName}.` : 'هناك من يهتم بحيوانك الأليف.',
    }),
    accepted: () => ({ title: 'تم قبول الطلب', body: 'افتح Kinly للاطلاع على بيانات التواصل.' }),
    declined: () => ({ title: 'تم رفض الطلب', body: 'رفض المالك طلبك.' }),
  },
};

export function pushMessage(event: PushEvent, language: string, petName?: string): PushMessage {
  return (MESSAGES[language] ?? MESSAGES.en)[event](petName);
}
