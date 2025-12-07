// hooks/useRefreshableScreen.ts
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

/**
 * Generic hook to:
 *  - run a loader whenever the screen is focused
 *  - expose refreshing + onRefresh for pull-to-refresh
 *  - expose initialLoading for first time loading state
 */
export const useRefreshableScreen = (
  loader: () => Promise<void> | void
) => {
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const wrappedLoad = useCallback(async () => {
    try {
      setRefreshing(true);
      await Promise.resolve(loader());
    } finally {
      setRefreshing(false);
      setInitialLoading(false);
    }
  }, [loader]);

  // Run whenever screen comes into focus
  useFocusEffect(
    useCallback(() => {
      void wrappedLoad();
    }, [wrappedLoad])
  );

  // For pull-to-refresh (swipe down)
  const onRefresh = async () => {
    await wrappedLoad();
  };

  return {
    refreshing,     // for RefreshControl or FlatList refreshing prop
    onRefresh,      // for RefreshControl or FlatList onRefresh
    initialLoading, // for first-time skeleton / spinner
    reload: wrappedLoad, // manual reload if needed
  };
};
