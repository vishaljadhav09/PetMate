import { describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useGoBack } from '../useGoBack';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

describe('useGoBack', () => {
  it('goes back, or to Discover when nothing is behind', () => {
    const { result } = renderHook(useGoBack);
    result.current();
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    mockRouter.canGoBack.mockReturnValue(false);
    result.current();
    expect(mockRouter.replace).toHaveBeenCalledWith('/(main)/(tabs)');
  });
});
