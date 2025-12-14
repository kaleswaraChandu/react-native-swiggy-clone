import axios from 'axios';


const BASE_URL = 'http://localhost:4000';

export const fetchAllRestaurants = async () => {
  const res = await axios.get(`${BASE_URL}/restaurants/all`);
  return res.data.restaurants;
};

export const fetchNearbyRestaurants = async (lat, lng) => {
  const res = await axios.get(`${BASE_URL}/restaurants`, { params: { lat, lng } });
  return res.data.restaurants;
};
