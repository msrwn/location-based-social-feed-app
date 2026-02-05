import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useFeedStore } from '../../store/feedStore';
import { theme } from '../../theme';
import { PostCard } from '../../components/PostCard';
import { getCurrentLocation } from '../../utils/location';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<MainTabParamList, 'Feed'>;

export const FeedScreen = ({ navigation }: Props) => {
  const posts = useFeedStore((state) => state.posts);
  const isLoading = useFeedStore((state) => state.isLoading);
  const isRefreshing = useFeedStore((state) => state.isRefreshing);
  const error = useFeedStore((state) => state.error);
  const hasMore = useFeedStore((state) => state.hasMore);
  const fetchNearbyPosts = useFeedStore((state) => state.fetchNearbyPosts);

  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);
      fetchNearbyPosts(loc.latitude, loc.longitude, true);
    } catch (e) {
      console.error('Failed to get location', e);
    }
  };

  const handleRefresh = () => {
    if (location) {
      fetchNearbyPosts(location.latitude, location.longitude, true);
    }
  };

  const handleLoadMore = () => {
    if (location && hasMore && !isLoading) {
      fetchNearbyPosts(location.latitude, location.longitude);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: any }) => (
      <PostCard
        post={item}
        onPress={() => navigation.navigate('PostDetail' as any, { postId: item.id })}
      />
    ),
    [navigation],
  );

  if (error && posts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isLoading && !isRefreshing ? (
            <ActivityIndicator style={styles.footerLoader} color={theme.colors.primary} />
          ) : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>No posts near you yet. Be the first!</Text>
            </View>
          ) : null
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost' as any)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  listContent: {
    padding: theme.spacing.md,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorText: {
    color: '#DC2626',
    textAlign: 'center',
  },
  emptyText: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
    fontSize: 16,
  },
  footerLoader: {
    marginVertical: theme.spacing.md,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -2,
  },
});
