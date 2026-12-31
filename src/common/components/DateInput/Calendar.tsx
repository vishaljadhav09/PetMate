import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, Pressable, View } from 'react-native';
import { Icon } from '@/common/components/Icon';
import { Text } from '@/common/components/Text';
import { daysInMonth, firstWeekday, parseIsoDay, todayIso, toIsoDay } from '@/utils/dateInput';
import { formatDay, formatMonthName, formatMonthYear, formatWeekdayName } from '@/utils/formatDate';
import { styles } from './Calendar.styles';

const DEFAULT_MIN_DATE = '1970-01-01';
const YEARS_AHEAD = 10;
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export interface CalendarProps {
  /** Selected day, `YYYY-MM-DD`. Anything incomplete is ignored. */
  value: string;
  minDate?: string;
  maxDate?: string;
  onSelect: (value: string) => void;
}

interface CellProps {
  label: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}

function Cell({ label, selected, disabled, onPress, accessibilityLabel }: CellProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      style={styles.cellTarget}
    >
      <View style={[styles.cell, selected && styles.cellSelected]}>
        <Text
          style={[
            styles.cellText,
            disabled && styles.cellTextDisabled,
            selected && styles.cellTextSelected,
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** Month grid with year and month lists, so distant dates take three taps. */
export function Calendar({ value, minDate = DEFAULT_MIN_DATE, maxDate, onSelect }: CalendarProps) {
  const { t, i18n } = useTranslation();
  const today = todayIso();
  const max = maxDate ?? `${Number(today.slice(0, 4)) + YEARS_AHEAD}-12-31`;
  const selected = parseIsoDay(value);

  const [view, setView] = useState<'days' | 'months' | 'years'>('days');
  const [shown, setShown] = useState(() => {
    const clamped = [minDate, today, max].sort()[1] ?? today;
    const start = selected && value >= minDate && value <= max ? value : clamped;
    return { year: Number(start.slice(0, 4)), month: Number(start.slice(5, 7)) };
  });

  // "YYYY-MM" strings compare in date order.
  const monthKey = (year: number, month: number) => toIsoDay({ year, month, day: 1 }).slice(0, 7);
  const shownKey = monthKey(shown.year, shown.month);
  const canGoBack = shownKey > minDate.slice(0, 7);
  const canGoForward = shownKey < max.slice(0, 7);

  const step = (delta: number) => {
    const date = new Date(Date.UTC(shown.year, shown.month - 1 + delta, 1));
    setShown({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 });
  };

  if (view === 'years') {
    const first = Number(minDate.slice(0, 4));
    const years = Array.from({ length: Number(max.slice(0, 4)) - first + 1 }, (_, i) => first + i);
    // Past-only fields (birthdays) list the recent years first.
    if (max <= today) years.reverse();
    return (
      <View style={styles.grid}>
        {years.map((year) => (
          <View key={year} style={styles.wideCell}>
            <Cell
              label={String(year)}
              selected={year === shown.year}
              disabled={false}
              onPress={() => {
                setShown((current) => ({ ...current, year }));
                setView('months');
              }}
            />
          </View>
        ))}
      </View>
    );
  }

  if (view === 'months') {
    return (
      <View style={styles.grid}>
        {MONTHS.map((month) => {
          const key = monthKey(shown.year, month);
          return (
            <View key={month} style={styles.wideCell}>
              <Cell
                label={formatMonthName(month, i18n.language)}
                selected={month === shown.month}
                disabled={key < minDate.slice(0, 7) || key > max.slice(0, 7)}
                onPress={() => {
                  setShown((current) => ({ ...current, month }));
                  setView('days');
                }}
              />
            </View>
          );
        })}
      </View>
    );
  }

  const blanks = firstWeekday(shown.year, shown.month);
  const days = daysInMonth(shown.year, shown.month);

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <Pressable
          onPress={() => step(-1)}
          disabled={!canGoBack}
          style={[styles.arrow, !canGoBack && styles.arrowDisabled]}
          accessibilityRole="button"
          accessibilityLabel={t('datePicker.previousMonth')}
          accessibilityState={{ disabled: !canGoBack }}
        >
          <Icon name={I18nManager.isRTL ? 'chevron-forward' : 'chevron-back'} size={18} />
        </Pressable>
        <Pressable
          onPress={() => setView('years')}
          style={styles.title}
          accessibilityRole="button"
          accessibilityLabel={`${formatMonthYear(`${shownKey}-01`, i18n.language)}, ${t('datePicker.chooseYear')}`}
        >
          <Text style={styles.titleText}>{formatMonthYear(`${shownKey}-01`, i18n.language)}</Text>
          <Icon name="chevron-down" size={14} />
        </Pressable>
        <Pressable
          onPress={() => step(1)}
          disabled={!canGoForward}
          style={[styles.arrow, !canGoForward && styles.arrowDisabled]}
          accessibilityRole="button"
          accessibilityLabel={t('datePicker.nextMonth')}
          accessibilityState={{ disabled: !canGoForward }}
        >
          <Icon name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'} size={18} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((weekday) => (
          <View key={weekday} style={styles.dayCell}>
            <Text style={styles.weekday}>{formatWeekdayName(weekday, i18n.language)}</Text>
          </View>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <View key={`blank-${i}`} style={styles.dayCell} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const iso = toIsoDay({ year: shown.year, month: shown.month, day: i + 1 });
          return (
            <View key={iso} style={styles.dayCell}>
              <Cell
                label={String(i + 1)}
                accessibilityLabel={formatDay(iso, i18n.language)}
                selected={iso === value}
                disabled={iso < minDate || iso > max}
                onPress={() => onSelect(iso)}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
