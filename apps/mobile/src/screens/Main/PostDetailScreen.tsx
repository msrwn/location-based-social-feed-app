import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { theme } from '../../theme';
import { feedService } from '../../services/feedService';
import { Post } from '@lsf/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PostDetail'>;

export const PostDetailScreen = ({ route }: Props) => {
  const { postId } = route.params;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPost();
  }, [postId]);

  const loadPost = async () => {
    try {
      const data = await feedService.getPostById(postId);
      setPost(data);
    } catch (e) {
      console.error('Failed to load post', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Post not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {post.author.username.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={styles.username}>@{post.author.username}</Text>
          <Text style={styles.date}>
            {new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        {post.distance !== undefined && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>
              {post.distance < 1
                ? `${Math.round(post.distance * 1000)}m`
                : `${post.distance.toFixed(1)}km`}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.content}>{post.content}</Text>

      <View style={styles.locationContainer}>
        <Text style={styles.locationLabel}>Location</Text>
        <Text style={styles.locationCoords}>
          {post.latitude.toFixed(6)}, {post.longitude.toFixed(6)}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: theme.spacing.lg,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  date: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  distanceBadge: {
    marginLeft: 'auto',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  distanceText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  content: {
    fontSize: 18,
    lineHeight: 28,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xl,
  },
  locationContainer: {
    padding: theme.spacing.md,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  locationLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  locationCoords: {
    color: theme.colors.text.primary,
    fontSize: 14,
  },
  error: {
    color: '#DC2626',
    fontSize: 16,
  },
});
