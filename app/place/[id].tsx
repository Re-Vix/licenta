import { View, Text, Image, ScrollView, TouchableOpacity } from 'react-native'
import React, { useState, useEffect } from 'react'
import { useLocalSearchParams } from 'expo-router'
import axios from 'axios'
import { useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { database, databaseId, reviewsCollectionId } from '@/backend/appwrite'
import { ID, Query } from 'react-native-appwrite'
import { router } from 'expo-router'
import { GoogleMaps } from 'expo-maps'
import { GoogleMapsMapType } from 'expo-maps/build/google/GoogleMaps.types'

const place = () => {
    const { width, height } = useWindowDimensions();

    const { id } = useLocalSearchParams()
    const [photos, setPhotos] = useState<any>([])
    const [place, setPlace] = useState<any | null>(null)
    const API_KEY = "AIzaSyCqrK2cO7ZomMsqNsHQQxJJ5aPquqaS-Qo"


    const truncate = (str: string, max: number, len: number) => {
        return str.length > max ? str.substring(0, len) + "..." : str;
    }


    const getPhoto = (photoRef: string) => {
        return "https://maps.googleapis.com/maps/api/place/photo?maxwidth=1600&photo_reference=" + photoRef + "&key=" + API_KEY
    }


    useEffect(() => {
        const fetchPlace = async () => {
            try {
                const response = await axios.get("https://maps.googleapis.com/maps/api/place/details/json?place_id=" + id + "&key=" + API_KEY)

                setPlace(response.data.result)
                console.log(response.data.result);
            }
            catch (err) {
                console.warn(err)
            }
        }

        fetchPlace()
    }, [])

    useEffect(() => {
        try {
            if (place) {
                place.photos.map((photo: any) => {
                    if (!photos.contains(getPhoto(photo.photo_reference))) {
                        setPhotos((photos: any) => [...photos, getPhoto(photo.photo_reference)])
                    }
                    // console.log(photo.photo_reference);
                })
            }

        }
        catch (err) {
            console.warn(err)
        }
    }, [place])

    useEffect(() => {
        const fetchPhotos = async () => {
            try {
                place?.photos.forEach((photo: any, index: number) => {
                    const photoURI = getPhoto(photo.photo_reference)
                    if (photoURI != undefined) {
                        setPhotos((prevPhotos: any) => [...prevPhotos, photoURI])
                    }
                    // console.log(response + " index: " + index);
                })
                // console.log(photos);
            }
            catch (err) {
                console.warn(err)
            }
        }

        fetchPhotos()
    }, [place])

    const ratingStars = (rating: any, size: number) => {
        let result = []
        if (rating !== "n/a") {
            for (let i = 0; i < 5; i++) {
                if (i < Math.floor(rating)) {
                    result.push(<View className='relative'>
                        <Ionicons name="star" size={size} color="yellow" />
                        <Ionicons name="star-outline" size={size + 1} color={"black"} className='absolute bottom-0 left-0' />
                    </View>)
                }
                else {
                    result.push(<Ionicons name="star-outline" size={size + 1} color={"black"} />)
                }
            }
            return result
        }
        else {
            return <Text className='text-lg text-center'>Not Rated</Text>
        }
    }


    // Reviews

    const [reviews, setReviews] = useState<any>([])
    const [totalScore, setTotalScore] = useState<any>("n/a")

    useEffect(() => {
        const getReviews = async () => {
            try {
                const response = await database.listDocuments(
                    databaseId,
                    reviewsCollectionId,
                    [
                        Query.equal('place_id', place.place_id)
                    ]
                )
                setReviews(response.documents)
                // console.log(response.documents);
                if (response.documents.length > 0) {
                    let score = 0;
                    for (let i = 0; i < response.documents.length; i++) {
                        score += response.documents[i].total_score
                    }
                    setTotalScore((score / response.documents.length).toFixed(1))
                }
            }
            catch (err) {
                console.warn(err)
            }
        }

        getReviews()
    }, [place])


    const ReviewComponent = (review: any) => {
        // console.log(review.review);
        review = review.review
        return (
            <View className='flex flex-col justify-between border border-black rounded-lg px-3 py-2 mb-5'>
                <View className='flex flex-row justify-between items-center py-2'>
                    <Text className='text-xl font-bold'>{truncate(review.user_name, 20, 17)}</Text>
                    <View className='w-1/2 flex flex-row justify-evenly items-center'>
                        <Text className='text-lg font-bold'>{review.total_score} / 5</Text>
                        <View className='flex flex-row gap-1'>
                            {ratingStars(review.total_score, 18)}
                        </View>
                    </View>
                </View>
                <View className='flex flex-row justify-evenly mt-2 border border-black rounded-lg'>
                    <View className='flex flex-col gap-1 justify-center items-center font-semibold text-lg p-2 rounded-lg w-1/3'>
                        <Text>Atmosphere</Text>
                        <Text>{review.atmosphere_score} / 5</Text>
                    </View>

                    <View className='flex flex-col gap-1 justify-center items-center font-semibold text-lg p-2 rounded-lg w-1/3'>
                        <Text>Food:</Text>
                        <Text>{review.food_score} / 5</Text>
                    </View>

                    <View className='flex flex-col gap-1 justify-center items-center font-semibold text-lg p-2 rounded-lg w-1/3'>
                        <Text>Service:</Text>
                        <Text>{review.service_score} / 5</Text>
                    </View>
                </View>
                <Text className='text-sm py-3'>{review.message}</Text>
            </View>
        )
    }




    if (!place) return <Text>Loading...</Text>

    if (!photos) return <Text>Loading...</Text>

    return (
        <View>
            <TouchableOpacity className='absolute top-14 left-4 z-50 p-2 bg-white rounded-full' onPress={() => router.back()}>
                <Ionicons name='arrow-back' color="black" size={32} />
            </TouchableOpacity>

            {/* PLACE NAME AND IMAGE SLIDER */}

            <View className='relative mt-10'>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    pagingEnabled
                    removeClippedSubviews
                    centerContent
                    snapToInterval={width}
                    className='relative'
                >
                    {
                        photos && photos.map((photo: any, index: number) => (
                            <Image source={{ uri: photo }} key={index} style={{ width: width, height: height * 0.3 }} className='mx-auto' />
                        ))
                    }

                </ScrollView>
                <View className='absolute left-0 bottom-0 h-1/4 bg-black/70 px-3 flex flex-row items-center justify-center' style={{ width: width }}>
                    <Text className='text-white text-3xl font-bold text-center'>{place.name}</Text>
                </View>
            </View>

            {/* RATING VIEW */}

            <View className='w-11/12 flex flex-row items-start justify-between mx-auto p-5 border border-black mt-2 rounded-lg'>
                <View className='flex flex-col items-center'>
                    <Text className='text-2xl font-bold text-center'>Google Score:</Text>
                    <Text className='text-lg font-bold text-center'>{place.rating} / 5</Text>
                    <View className='flex flex-row gap-1'>
                        {ratingStars(place?.rating, 26)}
                    </View>
                </View>
                <View className='flex flex-col items-center'>
                    <Text className='text-2xl font-bold text-center'>Critico Score:</Text>
                    <Text className='text-lg font-bold text-center'>{totalScore !== "n/a" ? totalScore + " / 5" : "N/A"}</Text>
                    <View className='flex flex-row gap-1'>
                        {ratingStars(totalScore, 26)}
                    </View>
                </View>
            </View>


            {/* LOCATION MAP */}

            <Text className='mt-6 text-center font-bold text-3xl'>Location</Text>


            <GoogleMaps.View style={{ width: width * 0.9, height: height * 0.3, marginHorizontal: "auto" }}
                pitch
                cameraPosition={{
                    coordinates: {
                        latitude: place.geometry.location.lat,
                        longitude: place.geometry.location.lng,
                    },
                    zoom: 13,
                }}
                properties={{
                    mapType: GoogleMapsMapType.NORMAL,
                    isMyLocationEnabled: true,
                    maxZoomPreference: 16,
                    minZoomPreference: 13,
                    
                }}
                uiSettings={{
                    compassEnabled: false,
                    zoomControlsEnabled: false,
                    scrollGesturesEnabled: false,
                    tiltGesturesEnabled: false,
                    myLocationButtonEnabled: false,
                    zoomGesturesEnabled: true,
                    rotationGesturesEnabled: false,
                    scrollGesturesEnabledDuringRotateOrZoom: false,
                }}
            />




            <Text className='mt-6 text-center font-bold text-3xl'>Reviews</Text>
            <ScrollView showsVerticalScrollIndicator={false}
                className='mt-6 mx-auto w-11/12 h-2/5'
            >
                {
                    reviews.length > 0 ? reviews.map((review: any, index: number) =>
                    (
                        <ReviewComponent review={review} key={index} />
                    )
                    ) :
                        <Text className='text-center font-bold text-2xl'>No Reviews Availible</Text>
                }
            </ScrollView>
        </View>

    )
}

export default place