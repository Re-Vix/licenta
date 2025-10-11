import { View, Text, Image, ScrollView, TouchableOpacity } from 'react-native'
import React, { useState, useEffect } from 'react'
import { useLocalSearchParams } from 'expo-router'
import axios from 'axios'
import { useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { database, databaseId, reviewsCollectionId, account, favoritesCollectionId } from '@/backend/appwrite'
import { ID, Query } from 'react-native-appwrite'
import { router } from 'expo-router'
import { GoogleMaps } from 'expo-maps'
import { GoogleMapsMapType } from 'expo-maps/build/google/GoogleMaps.types'
import { useFocusEffect } from 'expo-router'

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


    useFocusEffect(
        React.useCallback(() => {
            const fetchPlace = async () => {
                try {
                    const response = await axios.get("https://maps.googleapis.com/maps/api/place/details/json?place_id=" + id + "&key=" + API_KEY)

                    setPlace(response.data.result)
                    // console.log(response.data.result);
                }
                catch (err) {
                    console.warn(err)
                }
            }

            fetchPlace()
        }, [])
    )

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
            <TouchableOpacity className='flex flex-col justify-between border border-black rounded-lg px-3 py-2'
                onPress={() => {
                    console.log(review.$id);
                    router.navigate(`/review/${review.$id}`)
                }}>
                <View className='flex flex-row justify-between items-center py-2'>
                    <Text className='text-xl font-bold'>{review.anon ? "Anonymous" : truncate(review.user_name, 20, 17)}</Text>
                    <View className='w-1/2 flex flex-row justify-evenly items-center'>
                        <Text className='text-lg font-bold'>{review.total_score} / 5</Text>
                        <View className='flex flex-row gap-1'>
                            {ratingStars(review.total_score, 18)}
                        </View>
                    </View>
                </View>
                <View className='flex flex-row justify-evenly mt-2 border border-black rounded-lg'>
                    <View className='flex flex-col gap-1 justify-center items-center font-semibold text-lg p-2 rounded-lg w-1/3'>
                        <Text>Atmosphere:</Text>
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
            </TouchableOpacity>
        )
    }







    const [reviewDetailsSwitch, setReviewDetailsSwitch] = useState(false)


    //  Favorites

    const [isFavorite, setIsFavorite] = useState(false)
    const [favoriteId, setFavoriteId] = useState("")
    const [accountId, setAccountId] = useState("")

    useEffect(() => {
        const fetchAccount = async () => {
            const user = await account.get();
            setAccountId(user.$id);
            checkFavorite(user.$id);
        };

        fetchAccount();
    }, []);


    const checkFavorite = async (user_id: string) => {
        // console.log(user_id);
        try {
            const response = await database.listDocuments(
                databaseId,
                favoritesCollectionId,
                [
                    Query.equal('place_id', id),
                    Query.equal('user_id', user_id)
                ]
            )
            if (response.documents.length > 0) {
                // console.log("yes");
                setIsFavorite(true)
                setFavoriteId(response.documents[0].$id)
            }
        } catch (error) {
            console.error(error)
        }
    }


    const handleFavorite = async () => {
        if (isFavorite) {
            try {
                await database.deleteDocument(databaseId, favoritesCollectionId, favoriteId)
                setIsFavorite(false)
                setFavoriteId('')
            } catch (error) {
                console.error(error)
            }
        } else {
            try {
                const response = await database.createDocument(
                    databaseId,
                    favoritesCollectionId,
                    ID.unique(),
                    {
                        place_id: id,
                        user_id: accountId
                    }
                )
                setIsFavorite(true)
                setFavoriteId(response.$id)
            } catch (error) {
                console.error(error)
            }
        }
        setIsFavorite(!isFavorite);
    }


    console.log(photos);


    if (!place) return <Text>Loading...</Text>

    if (!photos) return <Text>Loading...</Text>













    return (
        <View>

            {/* TOP ACTIONS (BACK, FAVORITE, ADD REVIEW) */}

            <View className='absolute top-14 px-5 z-50 flex flex-row justify-between items-center w-full'>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name='arrow-back' color="black" size={33} className='p-2 bg-white rounded-full' />
                </TouchableOpacity>

                <TouchableOpacity className='relative' onPress={handleFavorite}>
                    <Ionicons name='heart-outline' color="black" size={33} className='bg-white rounded-full z-0 p-2' />
                    {
                        isFavorite && <Ionicons name='heart' color="red" size={31} className="absolute p-2 z-10 top-0 left-0" />
                    }
                </TouchableOpacity>
            </View>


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
                        photos && photos.map((photo: any, index: number) => {
                            // console.log(index);
                            return (
                                <Image source={{ uri: photo }} key={index} style={{ width: width, height: height * 0.3 }} className='mx-auto' />
                            )
                        })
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



            {/* REVIEWS AND DETAILS */}


            <View className='flex flex-row justify-evenly items-center border-b border-black py-3'>
                <TouchableOpacity onPress={() => setReviewDetailsSwitch(false)}>
                    <Text className={`text-center font-bold text-3xl ` + (!reviewDetailsSwitch ? "underline" : "")}>Reviews</Text>
                </TouchableOpacity>
                <Text className='text-5xl text-center'>|</Text>
                <TouchableOpacity onPress={() => setReviewDetailsSwitch(true)}>
                    <Text className={`text-center font-bold text-3xl ` + (reviewDetailsSwitch ? "underline" : "")}>Details</Text>
                </TouchableOpacity>
            </View>

            {
                !reviewDetailsSwitch ?
                    <ScrollView showsVerticalScrollIndicator={false}
                        className='mt-6 mx-auto w-11/12 h-2/5'
                        contentContainerClassName='flex flex-col items-center gap-5'
                    >
                        <TouchableOpacity className='w-full bg-red-400 py-2 rounded-full mx-auto'
                            onPress={() => router.navigate(`/review/create?place_id=${place.place_id}&place_name=${place.name}`)} >
                            <Text className='text-center text-3xl font-bold text-white'>Add a Review</Text>
                        </TouchableOpacity>

                        {
                            reviews.length > 0 ? reviews.map((review: any) =>
                            (
                                <ReviewComponent review={review} key={review.$id} />
                            )
                            ) :
                                <Text className='text-center font-bold text-2xl'>No Reviews Availible</Text>
                        }
                    </ScrollView>


                    :

                    // DETAIL VIEW

                    <ScrollView className='mt-6 mx-auto w-11/12 h-2/5 flex flex-col'
                        showsVerticalScrollIndicator={false}
                        contentContainerClassName='flex flex-col gap-3'
                    >

                        <Text>Address: {place.vicinity}</Text>

                        <View>
                            <Text>Working Hours: </Text>
                            <View>
                                {place.current_opening_hours?.weekday_text.map((day: any, index: number) => (
                                    <Text key={index}>{day}</Text>
                                ))}
                            </View>
                        </View>

                        <GoogleMaps.View
                            style={{ width: width * 0.9, height: height * 0.3, marginHorizontal: "auto", marginTop: 6 }}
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
                            markers={[{
                                id: "1",
                                coordinates: {
                                    latitude: place.geometry.location.lat,
                                    longitude: place.geometry.location.lng,
                                },
                                title: place.name,
                                snippet: place.vicinity,
                            }]}
                        />
                    </ScrollView>


            }





        </View>

    )
}

export default place




