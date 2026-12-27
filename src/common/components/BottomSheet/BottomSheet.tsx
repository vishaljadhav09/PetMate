import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet as RNStyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/common/components/Icon';
import { PressableSurface } from '@/common/components/PressableSurface';
import { Text } from '@/common/components/Text';
import { styles } from './BottomSheet.styles';

const ENTER_DURATION_MS = 220;

/**
 * - `form`: white header with close button (pet profile, pet form, edit profile)
 * - `filter`: cream header, roomier body
 * - `picker`: short list of choices, title only, dismissed by tapping outside
 */
export type SheetVariant = 'form' | 'filter' | 'picker';

const MAX_HEIGHT_RATIO: Record<SheetVariant, number> = { form: 0.92, filter: 0.88, picker: 0.85 };

export interface SheetFrameProps {
  onDismiss: () => void;
  variant?: SheetVariant;
  /** White sheet instead of cream (status picker). */
  surface?: boolean;
  /** Serif title. Ignored when `headerStart` is given. */
  title?: string;
  /** Custom content for the left of the header, e.g. a muted caption. */
  headerStart?: ReactNode;
  /** Controls shown to the left of the close button (reset, favorite, report). */
  headerActions?: ReactNode;
  /** Pinned below the scrolling body, e.g. the primary action. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * The sheet itself (backdrop, handle, header, scrolling body, pinned footer) without a `Modal`,
 * so it can be the whole body of a transparent-modal route as well as of `BottomSheet`.
 */
export function SheetFrame({
  onDismiss,
  variant = 'form',
  surface = false,
  title,
  headerStart,
  headerActions,
  footer,
  children,
}: SheetFrameProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const picker = variant === 'picker';
  const filter = variant === 'filter';
  // A number rather than a percentage, so the footer can never be pushed off screen.
  const maxHeight = Math.round(height * MAX_HEIGHT_RATIO[variant]);

  return (
    <Animated.View entering={FadeIn.duration(ENTER_DURATION_MS)} style={styles.backdrop}>
      <Pressable
        style={RNStyleSheet.absoluteFill}
        onPress={onDismiss}
        accessibilityLabel={t('common.close')}
      />
      <KeyboardAvoidingView behavior="padding" style={styles.avoider} pointerEvents="box-none">
        <Animated.View entering={SlideInDown.duration(ENTER_DURATION_MS)} style={wrapper.sheet}>
          <View style={styles.sheet(maxHeight, surface)}>
            <View style={styles.handleBar(filter, !picker && !filter, picker)}>
              <View style={styles.handle} />
            </View>
            {picker ? (
              <Text style={styles.pickerTitle} accessibilityRole="header">
                {title ?? ''}
              </Text>
            ) : (
              <View style={styles.header(filter)}>
                {headerStart ? (
                  <View style={styles.headerStart}>{headerStart}</View>
                ) : (
                  <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
                    {title ?? ''}
                  </Text>
                )}
                <View style={styles.headerEnd(filter)}>
                  {headerActions}
                  <PressableSurface
                    onPress={onDismiss}
                    hitSlop={6}
                    style={styles.headerButton}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.close')}
                  >
                    <Icon name="close" size={19} variant="tertiary" />
                  </PressableSurface>
                </View>
              </View>
            )}
            <ScrollView
              style={styles.body}
              contentContainerStyle={styles.bodyContent(
                variant,
                footer ? 0 : insets.bottom,
                surface
              )}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {children}
            </ScrollView>
            {!!footer && <View style={styles.footer(insets.bottom)}>{footer}</View>}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

// Plain layout for the animated wrapper; themed styles stay on the View inside it.
const wrapper = RNStyleSheet.create({
  sheet: { width: '100%', flexShrink: 1 },
});

export interface BottomSheetProps extends SheetFrameProps {
  visible: boolean;
}

/** Modal bottom sheet over a dimmed backdrop with a handle, header, scrolling body and footer. */
export function BottomSheet({ visible, ...frame }: BottomSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={frame.onDismiss}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <SheetFrame {...frame} />
    </Modal>
  );
}
