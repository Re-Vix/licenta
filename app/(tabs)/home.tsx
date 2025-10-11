import { View, Text, TouchableOpacity, FlatList, Image } from 'react-native'
import React, { useState, useEffect } from 'react'
import { getUser } from '@/backend/appwrite'
import { Ionicons } from '@expo/vector-icons'
import { useWindowDimensions } from 'react-native'

import { useLocalSearchParams } from 'expo-router'
import axios from 'axios'
import { router } from 'expo-router'


const home = () => {

  const { width, height } = useWindowDimensions();

  const { location } = useLocalSearchParams();
  const currentLocation = JSON.parse(location.toString());


  const [user, setUser] = useState<any>(null)
  const API_KEY = "AIzaSyCqrK2cO7ZomMsqNsHQQxJJ5aPquqaS-Qo"

  const categories = [
    { name: "Restaurants", value: "restaurant" },
    { name: "Supermarkets", value: "supermarket" },
    { name: "Cafes", value: "cafe" },
    { name: "Bars", value: "bar" }
  ]
  const excludedCategories = ["lodging", "movie_theater", "pharmacy", "library", "cemetery", "casino", "spa", "gym", "health"]
  const [restaurants, setRestaurants] = useState<any>([])
  const [supermarkets, setSupermarkets] = useState<any>([])
  const [cafes, setCafes] = useState<any>([])
  const [bars, setBars] = useState<any>([])

  const truncate = (str: string, max: number, len: number) => {
    return str.length > max ? str.substring(0, len) + "..." : str;
  }



  const goToPlacePage = (place_id: any) => {
    // console.log(place_id);
    try {
      router.push(`/place/${place_id}`)
    }
    catch (err) {
      console.log(err);
    }
  }


  const imageWidth = Math.round(width * 0.27);
  const imageHeight = Math.round(height * 0.13);


  const ratingStars = (rating: any, size: number) => {
    let result = []
    if (rating !== "n/a") {
      for (let i = 0; i < 5; i++) {
        if (i < Math.floor(rating)) {
          result.push(<View className='relative' key={i}>
            <Ionicons name="star" size={size} color="yellow" />
            <Ionicons name="star-outline" size={size + 1} color={"black"} className='absolute bottom-0 left-0' />
          </View>)
        }
        else {
          result.push(<Ionicons name="star-outline" size={size + 1} color={"black"} key={i} />)
        }
      }
      return result
    }
    else {
      return <Text className='text-lg text-center'>Not Rated</Text>
    }
  }




  const PlaceComponent = ({ place }: any) => {
    const imageURI = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${place.photos[0].photo_reference}&key=${API_KEY}`
    // console.log(place);
    return (
      <TouchableOpacity className="h-full rounded-lg border border-black px-4 py-2 mx-2 truncate flex flex-col items-center justify-between" style={{ width: width * 0.35 }} onPress={() => goToPlacePage(place.place_id)}>
        <Image style={{ width: imageWidth, height: imageHeight }} source={{ uri: imageURI }} />
        <View className='flex flex-col items-center justify-center gap-1'>
          <Text className='truncate text-center text-xl font-bold'>{truncate(place.name, 8, 8)}</Text>
          <Text className='truncate text-center text-slate-400 font-light text-sm'>{truncate(place.vicinity, 25, 25)}</Text>
        </View>
        <View className='flex flex-col gap-1'>
          <Text className='text-lg text-center'>{place.rating} / 5</Text>
          <View className='flex flex-row gap-2 items-center justify-center'>
            {ratingStars(place.rating, 20)}
          </View>
        </View>
      </TouchableOpacity>
    )
  }


  useEffect(() => {
    const getUserData = async () => {
      const user = await getUser()
      // console.log(user);
      setUser(user)
    }

    getUserData()
  }, [])


  useEffect(() => {
    const getPlaces = async () => {
      setRestaurants([])
      setBars([])
      setCafes([])
      setSupermarkets([])
      try {
        categories.forEach(async (category) => {
          const response = await axios.get('https://maps.googleapis.com/maps/api/place/nearbysearch/json', {
            params: {
              location: `${currentLocation.coords.latitude},${currentLocation.coords.longitude}`,
              radius: 10000,
              type: category.value,
              key: API_KEY,
              rankby: 'prominence'
            },
          });

          const sorted = response.data.results
            .filter(
              (place: any) =>
                place.rating &&
                !place.types.some((category: any) =>
                  excludedCategories.includes(category)
                )
            )
            .sort((a: any, b: any) => b.rating - a.rating)
            .slice(0, 6);

          switch (category.value) {
            case "restaurant":
              setRestaurants(sorted);
              break;

            case "cafe":
              setCafes(sorted);
              break;

            case "bar":
              setBars(sorted);
              break;

            case "supermarket":
              setSupermarkets(sorted);
              break;
          }
        })
      }
      catch (err) {
        console.warn(err);
      }
    }

    getPlaces()
  }, [location])


  const getFlatListData = (value: string) => {
    switch (value) {
      case "restaurant":
        return restaurants;
      case "cafe":
        return cafes;
      case "bar":
        return bars;
      case "supermarket":
        return supermarkets;
    }
  }


  return (
    <View>

      <View className='flex flex-row justify-between items-center mt-6 pb-4 border-b border-gray-300'>
        <Text className='text-3xl'>Welcome <Text className='font-bold'>{user ? truncate(user.name, 10, 10) : "Guest"}</Text></Text>

        <TouchableOpacity onPress={() => router.navigate("/favorites")}>
          <Ionicons name='heart' color={"red"} size={32} className='p-3 bg-slate-100 rounded-3xl border border-slate-300 ' />
        </TouchableOpacity>
      </View>


      <Text className='text-4xl font-bold text-center mt-6'>Top Places In Your Area</Text>
      <FlatList className='mt-3 flex flex-col mb-36'
        showsVerticalScrollIndicator={false}
        data={categories}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => {

          // console.log(item);
          return (
            <View className='flex flex-col mt-4' key={item.name}>
              <Text className='text-3xl font-bold'>{item.name}</Text>
              <FlatList className='mt-2'
                style={{ width: width * 0.9, height: height * 0.3 }}
                horizontal
                showsHorizontalScrollIndicator={false}
                data={getFlatListData(item.value)}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => {
                  return (
                    <PlaceComponent place={item} className="p-4" key={item.id} />
                  )
                }} />
            </View>
          )
        }} />
    </View>
  )



}

export default home