import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import Geolocation from '@react-native-community/geolocation';
import { Heart, Star, MoreVertical } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StackParams } from '../navigation/StackNavigator';
import { fetchAllRestaurants, fetchNearbyRestaurants } from '../api';

const RestaurantList = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<StackParams>>();

  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});

  // --- LOCATION HANDLERS ---
  
  // Use useCallback to memoize functions and avoid unnecessary re-renders/warnings
  const showLocationPopup = useCallback(() => {
    Alert.alert(
      'Allow Location?',
      'Enable location to see nearby restaurants',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: getLocationAndFetchNearby },
      ],
    );
  }, []); 

  const getLocationAndFetchNearby = useCallback(() => {
    setLoading(true);
    Geolocation.getCurrentPosition(
      async pos => {
        try {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          console.log("lat,long::",lat,lng);
          
          // API call to the backend, which returns sorted data
          const nearby = await fetchNearbyRestaurants(lat, lng);
          
          if (nearby?.length) {
            setRestaurants(nearby);
          } else {
            Alert.alert(
              'No nearby restaurants',
              'Showing all restaurants',
            );
          }
        } catch (e) {
          Alert.alert('Error', 'Failed to load nearby restaurants');
        } finally {
          setLoading(false);
        }
      },
      err => {
        console.log('Location error:', err);
        Alert.alert('Location Error', 'Could not get location. Showing default list.');
        setLoading(false);
      },
      // Higher accuracy for when the user explicitly agrees
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 } 
    );
  }, []); 

  /* ------------------ INITIAL LOAD ------------------ */
  
  // Dependencies include the memoized functions to ensure proper scope
  useEffect(() => {
    loadAllRestaurants();
  }, [showLocationPopup, getLocationAndFetchNearby]);

  const loadAllRestaurants = async () => {
    try {
      // 1. Fetch all restaurants as a fallback
      const all = await fetchAllRestaurants();
      setRestaurants(all);
    } catch (e) {
      Alert.alert('Error', 'Unable to fetch restaurants');
    } finally {
      setLoading(false);
      
      // 2. Perform a QUICK, silent check for existing location permission/data
      Geolocation.getCurrentPosition(
        // SUCCESS: Permission is already granted (or just granted)
        async () => {
          // If successful, re-fetch the list with location data
          // We call the full function here, which handles setting loading state correctly
          await getLocationAndFetchNearby(); 
        },
        // ERROR: Permission is not yet granted or denied
        err => {
          // Only show the custom popup if we fail to get the location
          // (which happens if permission is not set)
          console.log('Initial location permission check failed:', err.code, err.message);
          
          // Use a small timeout to ensure the UI has settled after initial load
          setTimeout(showLocationPopup, 600); 
        },
        // IMPORTANT: Use low accuracy and short timeout for this initial check 
        { enableHighAccuracy: false, timeout: 1000, maximumAge: 0 } 
      );
    }
  };

  /* ------------------ LOADER ------------------ */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  /* ------------------ UI ------------------ */
  return (
    <View style={styles.container}>
      <FlatList
        data={restaurants}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate('Menu', { restaurant: item })
            }
            style={styles.card}
          >
            <View style={{ height: 160 }}>
              <Image source={{ uri: item.image }} style={styles.image} />

              <LinearGradient
                colors={['rgba(0,0,0,0.5)', 'transparent']}
                style={styles.gradient}
              />

              <Heart
                size={18}
                style={styles.heartIcon}
                color={likedItems[item.id] ? 'red' : '#fff'}
                strokeWidth={likedItems[item.id] ? 0 : 2}
                fill={likedItems[item.id] ? 'red' : 'none'}
                onPress={() =>
                  setLikedItems(prev => ({
                    ...prev,
                    [item.id]: !prev[item.id],
                  }))
                }
              />

              <MoreVertical
                size={20}
                color="#fff"
                style={styles.verticalDots}
              />

              <View style={styles.timeBadge}>
                <Text style={styles.timeText}>
                  {item.time} MINS
                </Text>
              </View>
            </View>

            <View style={styles.infoContainer}>
              <Text style={styles.name}>{item.name}</Text>

              <View style={styles.row}>
                <View style={styles.star}>
                  <Star size={8} color="#fff" />
                </View>
                <Text style={styles.grayText}>{item.rating}</Text>
                <Text style={styles.grayText}>
                  ({item.ratings})
                </Text>
                {/* Ensure distance is rendered correctly */}
                <Text style={styles.dot}>•</Text>
                <Text style={styles.grayText}>
                  {item.location}, {item.distance_km ? `${item.distance_km} km` : item.distance}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.grayText}>
                  {item.cuisines}
                </Text>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.grayText}>
                  ₹{item.cost_for_two} for two
                </Text>
              </View>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
};

export default RestaurantList;

const styles = StyleSheet.create({
  /* ---------- COMMON ---------- */
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dot: {
    marginHorizontal: 6,
    color: '#8a8a8a',
  },

  grayText: {
    fontSize: 13,
    color: '#6f6f6f',
    fontFamily: 'Poppins-Regular',
    includeFontPadding: false,
  },

  /* ---------- CARD ---------- */
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 18,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  /* ---------- IMAGE ---------- */
  image: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },

  gradient: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '35%',
  },

  /* ---------- ICONS ---------- */
  heartIcon: {
    position: 'absolute',
    top: 12,
    right: 44,
  },

  verticalDots: {
    position: 'absolute',
    top: 12,
    right: 12,
  },

  /* ---------- TIME BADGE ---------- */
  timeBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    height: 28,
    borderTopLeftRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },

  timeText: {
    fontSize: 12,
    color: '#000',
    fontFamily: 'Poppins-SemiBold',
    includeFontPadding: false,
  },

  /* ---------- INFO ---------- */
  infoContainer: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  name: {
    fontSize: 17,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 4,
    includeFontPadding: false,
    color: '#1c1c1c',
  },

  /* ---------- RATING ---------- */
  star: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#1f8b4c',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
});