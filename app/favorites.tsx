import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native'
import React from 'react'
import { useEffect, useState } from 'react'
import { account, database, databaseId, favoritesCollectionId } from '@/backend/appwrite'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Query } from 'react-native-appwrite'
import axios from 'axios'
import { useWindowDimensions } from 'react-native'
import { useFocusEffect } from 'expo-router'


const favorites = () => {

    const { width, height } = useWindowDimensions();

    const [user, setUser] = useState<any>();
    const [favorites, setFavorites] = useState<any>([]);
    const [places, setPlaces] = useState<any>([]);
    const [numberOfFavorites, setNumberOfFavorites] = useState<number>(0);
    const [error, setError] = useState<any>(null);
    const API_KEY = "AIzaSyCqrK2cO7ZomMsqNsHQQxJJ5aPquqaS-Qo"


    const fetchFavorites = async (user: any) => {
        try {
            // console.log(user.$id);
            const favorites = await database.listDocuments(
                databaseId,
                favoritesCollectionId,
                [
                    Query.equal('user_id', user.$id),
                ]
            )
            // console.log(favorites);
            if (favorites.documents.length > 0) {
                setFavorites(favorites.documents);
            }
            setNumberOfFavorites(favorites.total);
        }
        catch (err) {
            setError("Something went wrong")
            console.log(err);
        }
    }



    useFocusEffect(
        React.useCallback(() => {
            setPlaces([])
            const fetchAccount = async () => {
                const user = await account.get();
                // console.log(user);
                setUser(user);


                fetchFavorites(user);
            };

            fetchAccount();
        }, [])
    )




    useEffect(() => {
        const fetchPlaces = async () => {
            setPlaces([])
            try {
                favorites.map(async (review: any) => {
                    const response = await axios.get("https://maps.googleapis.com/maps/api/place/details/json?place_id=" + review.place_id + "&key=" + API_KEY)

                    // console.log(response.data.result);
                    setPlaces((prevPlaces: any) => [...prevPlaces, response.data.result])
                })
            }
            catch (err) {
                setError("Something went wrong")
                console.warn(err)
            }
        }

        fetchPlaces()
    }, [favorites])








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



    const truncate = (str: string, max: number, len: number) => {
        return str.length > max ? str.substring(0, len) + "..." : str;
    }


    const PlaceComponent = ({ place }: any) => {
        const imageURI = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${place.photos[0].photo_reference}&key=${API_KEY}`

        return (
            <TouchableOpacity
                className="rounded-lg border border-black px-4 py-2 mx-2 truncate flex flex-col items-center justify-between mt-6"
                style={{ width: width * 0.4, height: height * 0.3 }}
                onPress={() => { router.navigate(`/place/${place.place_id}`) }}
            >
                <Image style={{ width: imageWidth, height: imageHeight }} source={{ uri: imageURI }} />
                <View className='flex flex-col items-center justify-center gap-1'>
                    <Text className='truncate text-center text-xl font-bold'>{truncate(place.name, 8, 8)}</Text>
                    <Text className='truncate text-center text-slate-400 font-light text-sm'>{truncate(place.vicinity, 25, 25)}</Text>
                </View>
                <View className='flex flex-col gap-1'>
                    <Text className='text-lg text-center'>{place.rating} / 5</Text>
                    <View className='flex flex-row gap-2 items-center justify-center'>
                        {
                            ratingStars(Math.floor(place.rating), 18)
                        }
                    </View>
                </View>
            </TouchableOpacity>
        );
    }







    if (error) {
        return <Text className='text-red-500 text-center text-2xl mt-12'>{error}</Text>
    }







    return (
        <View className='relative'>
            <TouchableOpacity className='absolute top-9 left-6 bg-white rounded-full p-2' onPress={() => router.back()}>
                <Ionicons name='arrow-back' size={33} color="black" />
            </TouchableOpacity>

            <View className='w-11/12 mx-auto mt-24'>
                <Text className='text-4xl font-bold text-center'>Your Favorites</Text>


                {numberOfFavorites !== 0 ?
                    <ScrollView
                        className='my-6 mb-32'
                        contentContainerClassName='flex flex-row flex-wrap justify-between'
                        showsVerticalScrollIndicator={false}
                    >
                        {
                            places.map((place: any) => (
                                <PlaceComponent place={place} key={place.place_id} />
                            ))
                        }
                    </ScrollView>
                    :
                    <Text className='text-center text-2xl font-bold mt-12'>No favorites yet</Text>
                }
            </View>
        </View>
    )
}

export default favorites