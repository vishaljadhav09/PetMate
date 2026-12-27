import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { RefreshControl } from 'react-native';
import type { RefreshControlProps } from 'react-native';
import { withUnistyles } from 'react-native-unistyles';

const ThemedRefreshControl = withUnistyles(RefreshControl, (theme) => ({
  tintColor: theme.colors.brand.primary,
  colors: [theme.colors.brand.primary],
  progressBackgroundColor: theme.colors.background.surface,
}));

/**
 * Pull-to-refresh for any scrollable screen: re-fetches every query currently in
 * use, so the screen and its cards all get fresh data. Does nothing on web.
 *
 * @example
 * ```tsx
 * <ScrollView refreshControl={<QueryRefreshControl />} />
 * ```
 */
export function QueryRefreshControl(
  // Android wraps the list in this element, passing it the children and style.
  props: Omit<RefreshControlProps, 'refreshing' | 'onRefresh'>
) {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    // Failures do not reject here: the query cache already shows a toast for them.
    await queryClient.refetchQueries({ type: 'active' });
    setRefreshing(false);
  }

  return <ThemedRefreshControl {...props} refreshing={refreshing} onRefresh={handleRefresh} />;
}
