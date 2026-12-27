import { useTranslation } from 'react-i18next';
import { Icon, PressableSurface, Text } from '@/common/components';
import { styles } from './CertificatePreview.styles';

const TOGGLE_SLOP = 14;

export interface CertificateToggleProps {
  isOpen: boolean;
  onToggle: () => void;
}

/** "Preview document" link that opens and closes `CertificatePreview`. */
export function CertificateToggle({ isOpen, onToggle }: CertificateToggleProps) {
  const { t } = useTranslation();

  return (
    <PressableSurface
      onPress={onToggle}
      hitSlop={TOGGLE_SLOP}
      style={styles.toggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
    >
      <Icon name="document-text-outline" size={14} variant="primary" />
      <Text style={styles.toggleText}>
        {t(isOpen ? 'petDetail.hideDoc' : 'petDetail.previewDoc')}
      </Text>
    </PressableSurface>
  );
}
