// 2026-12-01 (작가): 설정 › 알림과 「알림 받을까요?」 카드가 함께 쓰는 켜기 경로.
import type { DataStore } from '../../data/DataStore';
import type { SupabaseStore } from '../../data/supabaseStore';
import { subscribeThisDevice, type PushPrefs } from '../../lib/push';

export type PushStore = Pick<
  SupabaseStore,
  'pushPublicKey' | 'savePushSubscription' | 'getPushPrefs' | 'deletePushSubscription'
>;

export function hasPush(store: DataStore): store is DataStore & PushStore {
  return 'savePushSubscription' in store;
}

/** Asks for permission, subscribes this device and saves it. Returns the endpoint. */
export async function enablePush(store: PushStore, prefs: PushPrefs): Promise<string> {
  const subscription = await subscribeThisDevice(await store.pushPublicKey());
  await store.savePushSubscription(subscription, prefs);
  return subscription.endpoint;
}
