import { View, Text, StyleSheet, ScrollView } from 'react-native';
import React from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react-native';

const QuickFilter = () => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.filterItemContainer}>
          <Text
            style={{
              marginRight: 8,
              fontFamily: 'Poppins-Medium',
              includeFontPadding: false,
            }}
          >
            Filter
          </Text>
          <SlidersHorizontal size={16} />
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{
              marginRight: 8,
              fontFamily: 'Poppins-Medium',
              includeFontPadding: false,
            }}
          >
            Sort by
          </Text>
          <ChevronDown size={14} />
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{ fontFamily: 'Poppins-Medium', includeFontPadding: false }}
          >
            Food in 10 mins
          </Text>
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{ fontFamily: 'Poppins-Medium', includeFontPadding: false }}
          >
            Offers
          </Text>
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{ fontFamily: 'Poppins-Medium', includeFontPadding: false }}
          >
            Ratings 4.0+
          </Text>
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{ fontFamily: 'Poppins-Medium', includeFontPadding: false }}
          >
            Pure Veg
          </Text>
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{ fontFamily: 'Poppins-Medium', includeFontPadding: false }}
          >
            Non Veg
          </Text>
        </View>
        <View style={styles.filterItemContainer}>
          <Text
            style={{
              marginRight: 8,
              fontFamily: 'Poppins-Medium',
              includeFontPadding: false,
            }}
          >
            Cuisines
          </Text>
          <ChevronDown size={14} />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    borderWidth: 1,
    borderColor: '#C8C8C8',
    borderRadius: 999,
    paddingHorizontal: 12,
    alignSelf: 'baseline',
  },
});

export default QuickFilter;
