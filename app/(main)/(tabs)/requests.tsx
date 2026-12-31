import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  EmptyState,
  Icon,
  LoadError,
  Loading,
  QueryRefreshControl,
  ResponsiveList,
  ScreenContainer,
  ScreenHeader,
  SegmentedControl,
  Text,
} from '@/common/components';
import { RequestCard } from '@/features/pets/components/RequestCard';
import { useMatchRequests } from '@/features/pets/hooks/useMatchRequests';
import type { MatchRequest } from '@/features/pets/types';
import { useAuthStore } from '@/providers/auth/authStore';
import { hs, rf, vs } from '@/theme/metrics';

type RequestsSubtab = 'inbox' | 'sent';

function sortByCreatedAtDesc(requests: MatchRequest[]): MatchRequest[] {
  return [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export default function RequestsTab() {
  const { t } = useTranslation();
  const userId = useAuthStore((s) => s.user?.id);
  const requestsQuery = useMatchRequests();
  const { data: requests, isLoading } = requestsQuery;
  const [subtab, setSubtab] = useState<RequestsSubtab>('inbox');

  const inbox = useMemo(
    () => sortByCreatedAtDesc((requests ?? []).filter((r) => r.recipientOwnerId === userId)),
    [requests, userId]
  );
  const sent = useMemo(
    () => sortByCreatedAtDesc((requests ?? []).filter((r) => r.senderOwnerId === userId)),
    [requests, userId]
  );
  const list = subtab === 'inbox' ? inbox : sent;
  const emptyTitle =
    subtab === 'inbox' ? t('requests.emptyInboxTitle') : t('requests.emptySentTitle');
  const emptyMessage =
    subtab === 'inbox' ? t('requests.emptyInboxMessage') : t('requests.emptySentMessage');

  let emptyComponent = <EmptyState title={emptyTitle} message={emptyMessage} />;
  if (isLoading) emptyComponent = <Loading />;
  else if (requestsQuery.isError && !requests) {
    emptyComponent = (
      <LoadError error={requestsQuery.error} onRetry={() => requestsQuery.refetch()} />
    );
  }

  return (
    <ScreenContainer contentWidth="wide" edges={[]}>
      <View style={styles.top}>
        <View style={styles.heading}>
          <ScreenHeader
            title={t('requests.title')}
            subtitle={t('requests.subtitle')}
            divider={false}
          />
        </View>
        <SegmentedControl
          size="lg"
          tone="muted"
          value={subtab}
          onChange={(value) => setSubtab(value as RequestsSubtab)}
          options={[
            { label: t('requests.tabs.inbox'), value: 'inbox', count: inbox.length },
            { label: t('requests.tabs.sent'), value: 'sent', count: sent.length },
          ]}
        />
        <View style={styles.privacyRow}>
          <Icon name="lock-closed-outline" size={13} variant="primary" />
          <Text style={styles.privacyText}>{t('requests.privacyNote')}</Text>
        </View>
      </View>
      <ResponsiveList
        data={isLoading ? [] : list}
        keyExtractor={(request) => request.id}
        refreshControl={<QueryRefreshControl />}
        headerComponent={<View style={styles.listTop} />}
        renderItem={(request) => <RequestCard request={request} direction={subtab} />}
        emptyComponent={emptyComponent}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create((theme) => ({
  top: {
    paddingBottom: vs(12),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.subtle,
  },
  // The header leaves 12 below itself; the design has 10 before the tabs.
  heading: {
    marginBottom: -vs(2),
  },
  listTop: {
    height: vs(12),
  },
  privacyRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: hs(6),
    paddingTop: vs(10),
  },
  privacyText: {
    flex: 1,
    fontSize: rf(11),
    color: theme.colors.text.muted,
  },
}));
