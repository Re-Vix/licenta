import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native'
import React from 'react'
import { useEffect, useState } from 'react'
import { account, database, databaseId, reviewsCollectionId } from '@/backend/appwrite'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Query } from 'react-native-appwrite'
import axios from 'axios'
import { useWindowDimensions } from 'react-native'
import { useFocusEffect } from 'expo-router'


const reviews = () => {

    const { width, height } = useWindowDimensions();

    const [user, setUser] = useState<any>();
    const [reviews, setReviews] = useState<any>([]);
    const [numberOfReviews, setNumberOfReviews] = useState<number>(0);
    const [error, setError] = useState<any>(null);

    const fetchReviews = async (user: any) => {
        try {
            // console.log(user.$id);
            const reviews = await database.listDocuments(
                databaseId,
                reviewsCollectionId,
                [
                    Query.equal('user_id', user.$id),
                ]
            )
            // console.log(reviews);
            if (reviews.documents.length > 0) {
                setReviews(reviews.documents);
            }
            setNumberOfReviews(reviews.total);
        }
        catch (err) {
            setError("Something went wrong")
            console.log(err);
        }
    }



    useFocusEffect(
        React.useCallback(() => {
            const fetchAccount = async () => {
                const user = await account.get();
                // console.log(user);
                setUser(user);


                fetchReviews(user);
            };

            fetchAccount();
        }, [])
    )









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


    const ReviewComponent = (review: any) => {
        // console.log(review.review);
        review = review.review
        return (
            <TouchableOpacity className='flex flex-col justify-between border border-black rounded-lg px-3 py-2'
                onPress={() => {
                    // console.log(review.$id);
                    router.navigate(`/review/${review.$id}`)
                }}>
                <Text>Review of: <Text className='font-bold'>{review.place_name}</Text></Text>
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





    if (error) {
        return <Text className='text-red-500 text-center text-2xl mt-12'>{error}</Text>
    }







    return (
        <View className='relative'>
            <TouchableOpacity className='absolute top-9 left-6 bg-white rounded-full p-2' onPress={() => router.back()}>
                <Ionicons name='arrow-back' size={33} color="black" />
            </TouchableOpacity>

            <View className='w-11/12 mx-auto mt-24'>
                <Text className='text-4xl font-bold text-center'>Your Reviews</Text>


                {numberOfReviews !== 0 ?
                    <ScrollView
                        className='my-8 mb-32'
                        contentContainerClassName='flex flex-col items-center gap-5'
                        showsVerticalScrollIndicator={false}
                    >
                        {
                            reviews.map((review: any) => (
                                <ReviewComponent review={review} key={review.place_id} />
                            ))
                        }
                    </ScrollView>
                    :
                    <Text className='text-center text-2xl font-bold mt-12'>No reviews yet</Text>
                }
            </View>
        </View>
    )
}

export default reviews