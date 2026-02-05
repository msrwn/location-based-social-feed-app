import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { theme } from '../../theme';
import { getCurrentLocation } from '../../utils/location';
import { useFeedStore } from '../../store/feedStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatePost'>;

export const CreatePostScreen = ({ navigation }: Props) => {
  const [content, setContent] = useState('');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(true);

  const createPost = useFeedStore((state) => state.createPost);

  useEffect(() => {
    loadLocation();
  }, []);

  const loadLocation = async () => {
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);
    } catch (e) {
      Alert.alert('Error', 'Could not get your location. Please check your settings.');
      navigation.goBack();
    } finally {
      setFetchingLocation(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() || !location) return;

    setLoading(true);
    try {
      await createPost(content, location.latitude, location.longitude);
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isButtonDisabled = loading || fetchingLocation || !content.trim() || content.length > 500;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isButtonDisabled}
          style={[styles.postButton, isButtonDisabled && styles.postButtonDisabled]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.postButtonText}>Post</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {fetchingLocation && (
          <View style={styles.locationBanner}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={styles.locationText}>Getting location...</Text>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="What's happening nearby?"
          multiline
          autoFocus
          maxLength={500}
          value={content}
          onChangeText={setContent}
        />

        <View style={styles.footer}>
          <Text style={[styles.charCount, content.length > 480 && styles.charCountWarning]}>
            {content.length}/500
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : 20,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  cancelText: {
    color: theme.colors.text.secondary,
    fontSize: 16,
  },
  postButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  postButtonDisabled: {
    backgroundColor: '#E5E7EB',
  },
  postButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  locationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: theme.spacing.sm,
    borderRadius: 8,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  locationText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  input: {
    flex: 1,
    fontSize: 18,
    textAlignVertical: 'top',
    color: theme.colors.text.primary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: theme.spacing.md,
  },
  charCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  charCountWarning: {
    color: '#DC2626',
  },
});
