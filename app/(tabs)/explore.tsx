import { Text, View, Button, Image, TouchableOpacity, SafeAreaView, useWindowDimensions, FlatList } from "react-native";
import axios from "axios";
import { useState, useEffect } from "react";
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from "expo-router";
import { GoogleMaps } from "expo-maps"
import { GoogleMapsMapType } from "expo-maps/build/google/GoogleMaps.types";
import { Ionicons } from "@expo/vector-icons";

const categories = [
  {
    id: "0",
    name: "Restaurant",
    value: "restaurant",
    icon: "restaurant-outline"
  },
   {
    id: "1",
    name: "Bar",
    value: "bar",
    icon: "beer-outline"
  },
   {
    id: "2",
    name: "Cafe",
    value: "cafe",
    icon: "cafe-outline"
  },
   {
    id: "3",
    name: "Supermarket",
    value: "supermarket",
    icon: "cart-outline"
  },
   {
    id: "4",
    name: "Liquor Store",
    value: "liquor_store",
    icon: "wine-outline"
  },
  {
    id: "5",
    name: "Convenience Store",
    value: "convenience_store",
    icon: "storefront-outline"
  },
]

export default function Index() {

  const {location} = useLocalSearchParams();
  const currentLocation = JSON.parse(location.toString())

  const { width, height } = useWindowDimensions();
  const [currentCategory, setCurrentCategory] = useState("restaurant")

  const BASE_URL = "https://maps.googleapis.com/maps/api/place"
  const API_KEY = "AIzaSyCqrK2cO7ZomMsqNsHQQxJJ5aPquqaS-Qo"
  const [placesNearby, setPlacesNearby] = useState<any>([])


  const nearByPlace = async (long: number, lat: number) => {
    try {
      const resp = await axios.get(BASE_URL +
        "/nearbysearch/json?" +
        "&location=" + lat + "," + long + "&radius=2000&type=" + currentCategory
        + "&key=" + API_KEY)

      // console.log(resp.data.results);
      setPlacesNearby(resp.data.results)
    }
    catch (err) {
      console.warn(err);
    }
  }


  const getPhoto = (photoRef: string) => {
    return "https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=" + photoRef + "&key=" + API_KEY
  }




  useEffect(() => {
    if (currentLocation) {
      nearByPlace(currentLocation.coords.longitude, currentLocation.coords.latitude);
    }
  }, [location, currentCategory]);



  // Markers 

  const [markers, setMarkers] = useState<any>([]);

  useEffect(() => {
    setMarkers([]);
    try {
      placesNearby.map((place: any) => {
        const newMarker = {
          coordinates: {
            latitude: place?.geometry.location.lat,
            longitude: place?.geometry.location.lng,
          },
          title: place?.name,
          snippet: place?.vicinity,
          draggable: false,
          photo: getPhoto(place?.photos[0]?.photo_reference),
          id: place?.place_id
        }
        setMarkers((prevMarkers: any) => [...prevMarkers, newMarker])
      })
    }
    catch (err) {
      // console.warn(err);
    }
  }, [placesNearby])


  const [pressedMarker, setPressedMarker] = useState<any>(0);

  const onMarkerPress = (tempMarker: any) => {
    try {
      const marker = markers.find((marker: any) => marker.id === tempMarker.id)
      // console.log(tempMarker);
      setPressedMarker(marker);
    }
    catch (err) {
      console.warn(err);
    }
  }



  const truncate = (str: string, max: number, len: number) => {
    return str.length > max ? str.substring(0, len) + "..." : str;
  }


  const goToPlacePage = () => {
    router.push(`/place/${pressedMarker.id}`)
  }


  if (!location) {
    return <Text className="text-center text-2xl">Loading...</Text>
  }

  const imageWidth = Math.round(width*0.3);
  const imageHeight = Math.round(height*0.15);



  return (
    <SafeAreaView className="z-100">
      <GoogleMaps.View style={{ width: width*0.9, height: height*0.8, marginHorizontal: "auto" }}
        cameraPosition={{
          coordinates: {
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          },
          zoom: 13,
        }}
        userLocation={{
          coordinates: {
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          },
          followUserLocation: true,

        }}
        properties={{
          mapType: GoogleMapsMapType.NORMAL,
          isMyLocationEnabled: true,
          maxZoomPreference: 16,
          minZoomPreference: 13,
        }}
        onMarkerClick={onMarkerPress}
        markers={markers}
        onMapClick={() => setPressedMarker(null)}
        onPOIClick={() => setPressedMarker(null)}
        uiSettings={{
          compassEnabled: false,
          zoomControlsEnabled: false,
        }}
      />



      {pressedMarker ?

        <View className={`max-w-[${width*0.2}px] max-h-[${height*0.1}px] p-5 absolute bottom-32 left-6 z-0 bg-white rounded-xl shadow-lg`}>
          <TouchableOpacity className="cursor-pointer flex-col justify-between gap-3 items-center" onPress={goToPlacePage}>
            <View className="flex flex-col gap-1 items-center">
              <Text className="text-lg font-extrabold text-blue-400 underline">{truncate(pressedMarker.title, 15, 15)}</Text>
              <Text className="text-sm font-light">(click to view more)</Text>
            </View>
            <Image style={{width: imageWidth, height: imageHeight}} className="rounded-xl" source={{uri: pressedMarker.photo ? pressedMarker.photo : "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"}} />
          </TouchableOpacity>
        </View>
        :
        null
      }

      <FlatList className="my-1" style={{width: width*0.9, height: height*0.075}}
      data={categories}
      horizontal={true}
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item.id} 
      renderItem={({item}) => (
        <TouchableOpacity style={{width:width*0.5}} className="cursor-pointer flex flex-col justify-center items-center p-2 border border-black rounded-full mx-1" onPress={() => {setCurrentCategory(item.value); setPressedMarker(null)} }>
          <Ionicons name={item.icon} size={32} color="black" />
          <Text className="text-xl font-semibold">{item.name}</Text>
        </TouchableOpacity>
      )}/>
        
    </SafeAreaView>
  );
}




// API Key: AIzaSyDqXApFHLiwlqKhZAV9phrN2D-Ux0iT7u0