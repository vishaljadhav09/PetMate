import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import {
  registerPushToken,
  requestPushPermission,
} from '@/features/notifications/services/pushService';
import { ME } from '@/test-utils/factories';
import { signInAs } from '@/test-utils/render';
import { usePermissionsStore } from '../../stores/permissionsStore';
import { useStartupPermissions } from '../useStartupPermissions';

jest.mock('@/features/notifications/services/pushService');

describe('useStartupPermissions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(requestPushPermission).mockResolvedValue(true);
    jest.mocked(registerPushToken).mockResolvedValue('token');
  });

  it('asks for nothing before sign in', async () => {
    signInAs(null);
    renderHook(useStartupPermissions);
    await act(async () => undefined);
    expect(requestPushPermission).not.toHaveBeenCalled();
    expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });

  it('keeps asking after one prompt fails, then saves the push token', async () => {
    jest.mocked(requestPushPermission).mockRejectedValue(new Error('no'));
    signInAs(ME);
    renderHook(useStartupPermissions);
    await waitFor(() => expect(registerPushToken).toHaveBeenCalledWith(ME));
    expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(ImagePicker.requestMediaLibraryPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(usePermissionsStore.getState()).toMatchObject({ askedForUserId: ME });
  });
});
