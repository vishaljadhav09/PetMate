import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { Button, Switch } from '@/common/components';
import { renderWithProviders } from './render';

describe('test harness', () => {
  it('renders themed components', () => {
    const onPress = jest.fn();
    renderWithProviders(<Button title="Go" onPress={onPress} />);
    fireEvent.press(screen.getByRole('button', { name: 'Go' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('renders switches', () => {
    renderWithProviders(<Switch value label="Alerts" onValueChange={jest.fn()} />);
    expect(screen.getByRole('switch', { name: 'Alerts' })).toBeTruthy();
  });
});
