import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';
import { Loading, Text } from '@/common/components';
import { CERTIFICATE_URL_SECONDS, createCertificateUrl } from '../../services/photoService';
import { styles } from './CertificatePreview.styles';

export interface CertificatePreviewProps {
  /** Storage path of the document. */
  path: string;
  /** PetMate has reviewed this document. */
  verified: boolean;
}

/** Re-fetch the link a minute before it expires. */
const LINK_STALE_MS = (CERTIFICATE_URL_SECONDS - 60) * 1000;

/** A pet's health certificate, shown through a short-lived link. Opened by `CertificateToggle`. */
export function CertificatePreview({ path, verified }: CertificatePreviewProps) {
  const { t } = useTranslation();
  const link = useQuery({
    queryKey: ['certificateUrl', path],
    queryFn: () => createCertificateUrl(path),
    staleTime: LINK_STALE_MS,
    gcTime: LINK_STALE_MS,
  });

  let preview = <Loading />;
  if (link.isError) {
    preview = <Text style={styles.caption}>{t('petDetail.certificateLoadFailed')}</Text>;
  } else if (link.data) {
    preview = (
      <Image
        source={{ uri: link.data }}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel={t('petDetail.certificateLabel')}
      />
    );
  }

  return (
    <View style={styles.panel}>
      {preview}
      <Text style={styles.caption}>
        {t(verified ? 'petDetail.certificateReviewed' : 'petDetail.certificateNotReviewed')}
      </Text>
    </View>
  );
}
