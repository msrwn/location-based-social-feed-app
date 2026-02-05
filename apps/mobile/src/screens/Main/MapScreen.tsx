import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useFeedStore } from '../../store/feedStore';
import { theme } from '../../theme';
import { getCurrentLocation } from '../../utils/location';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<MainTabParamList, 'Map'>;

export const MapScreen = ({ navigation }: Props) => {
  const posts = useFeedStore((state) => state.posts);
  const fetchNearbyPosts = useFeedStore((state) => state.fetchNearbyPosts);
  const [initialRegion, setInitialRegion] = useState<any>(null);

  useEffect(() => {
    loadMap();
  }, []);

  const loadMap = async () => {
    try {
      const loc = await getCurrentLocation();
      setInitialRegion({
        latitude: loc.latitude,
        longitude: loc.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
      fetchNearbyPosts(loc.latitude, loc.longitude, true);
    } catch (e) {
      console.error('Failed to load map', e);
    }
  };

  if (!initialRegion) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {posts.map((post) => (
          <Marker
            key={post.id}
            coordinate={{ latitude: post.latitude, longitude: post.longitude }}
            title={`@${post.author.username}`}
            description={post.content}
            pinColor={theme.colors.primary}
            onCalloutPress={() =>
              navigation.navigate('PostDetail' as any, { postId: post.id })
            }
          />
        ))}
      </MapView>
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
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
