import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Text as RNText } from 'react-native';
import {
  Button,
  Checkbox,
  Chip,
  DateInput,
  Dialog,
  EmptyState,
  ErrorBoundary,
  IconButton,
  Input,
  SearchBar,
  SegmentedControl,
  Select,
  Switch,
} from '@/common/components';
import { renderWithProviders } from '@/test-utils/render';

describe('controls', () => {
  it('Button ignores presses while disabled or loading and says so', () => {
    const onPress = jest.fn();
    renderWithProviders(
      <>
        <Button title="Save" disabled onPress={onPress} />
        <Button title="Send" loading onPress={onPress} />
      </>
    );
    fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    fireEvent.press(screen.getByRole('button', { name: 'Send' }));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send' })).toBeBusy();
  });

  it('Switch and Checkbox expose and toggle their state', () => {
    const onSwitch = jest.fn();
    const onCheck = jest.fn();
    renderWithProviders(
      <>
        <Switch value label="Alerts" onValueChange={onSwitch} />
        <Checkbox checked={false} label="Agree" onChange={onCheck} />
      </>
    );
    expect(screen.getByRole('switch')).toBeChecked();
    fireEvent.press(screen.getByRole('switch'));
    expect(onSwitch).toHaveBeenCalledWith(false);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    fireEvent.press(screen.getByRole('checkbox'));
    expect(onCheck).toHaveBeenCalledWith(true);
  });

  it('Select lists options and returns the choice', () => {
    const onChange = jest.fn();
    const options = [
      { label: 'Dog', value: 'dog' },
      { label: 'Cat', value: 'cat' },
    ];
    renderWithProviders(<Select label="Kind" value="dog" options={options} onChange={onChange} />);
    fireEvent.press(screen.getByRole('combobox'));
    expect(screen.getByRole('radio', { name: 'Dog' })).toBeSelected();
    fireEvent.press(screen.getByRole('radio', { name: 'Cat' }));
    expect(onChange).toHaveBeenCalledWith('cat');
  });

  // BUG-026
  it('Select tells screen readers the current choice', () => {
    renderWithProviders(
      <Select
        label="Kind"
        value="dog"
        options={[{ label: 'Dog', value: 'dog' }]}
        onChange={jest.fn()}
      />
    );
    expect(screen.getByRole('combobox')).toHaveAccessibilityValue({ text: 'Dog' });
  });

  // BUG-027
  it('Input tells screen readers about its error', () => {
    renderWithProviders(<Input label="City" error="This field is required" />);
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required');
  });

  it('SegmentedControl, Chip, SearchBar and IconButton report input', () => {
    const onChange = jest.fn();
    renderWithProviders(
      <>
        <SegmentedControl
          value="a"
          onChange={onChange}
          options={[
            { label: 'Inbox', value: 'a' },
            { label: 'Sent', value: 'b' },
          ]}
        />
        <Chip label="Free" onPress={() => onChange('chip')} />
        <SearchBar value="" onChangeText={onChange} placeholder="Breed" />
        <IconButton icon="add" accessibilityLabel="Add" onPress={() => onChange('icon')} />
      </>
    );
    fireEvent.press(screen.getByText('Sent'));
    fireEvent.press(screen.getByText('Free'));
    fireEvent.changeText(screen.getByPlaceholderText('Breed'), 'Pug');
    fireEvent.press(screen.getByRole('button', { name: 'Add' }));
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['b', 'chip', 'Pug', 'icon']);
  });

  it('DateInput adds dashes and picks from the calendar', () => {
    const seen: string[] = [];
    function Field() {
      const [value, setValue] = useState('');
      const change = (next: string) => {
        seen.push(next);
        setValue(next);
      };
      return <DateInput label="Born" value={value} onChangeText={change} maxDate="2026-12-20" />;
    }
    renderWithProviders(<Field />);
    fireEvent.changeText(screen.getByLabelText('Born'), '2026');
    expect(seen).toEqual(['2026-']);
    fireEvent.changeText(screen.getByLabelText('Born'), '2026-12-10');
    fireEvent.press(screen.getByRole('button', { name: /born/i }));
    fireEvent.press(screen.getByText('15'));
    expect(seen.at(-1)).toBe('2026-12-15');
  });

  it('Dialog runs its actions and can be closed', () => {
    const onDismiss = jest.fn();
    const onPress = jest.fn();
    renderWithProviders(
      <Dialog visible title="Sure?" onDismiss={onDismiss} actions={[{ label: 'Yes', onPress }]} />
    );
    fireEvent.press(screen.getByRole('button', { name: 'Yes' }));
    fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('EmptyState offers its action', () => {
    const onAction = jest.fn();
    renderWithProviders(<EmptyState title="Nothing" actionLabel="Reset" onAction={onAction} />);
    fireEvent.press(screen.getByRole('button', { name: 'Reset' }));
    expect(onAction).toHaveBeenCalled();
  });

  it('ErrorBoundary recovers after a crash', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    let broken = true;
    function Fragile() {
      if (broken) throw new Error('boom');
      return <RNText>{'fine'}</RNText>;
    }
    renderWithProviders(
      <ErrorBoundary>
        <Fragile />
      </ErrorBoundary>
    );
    broken = false;
    fireEvent.press(screen.getByRole('button', { name: 'Try Again' }));
    expect(screen.getByText('fine')).toBeTruthy();
  });
});
