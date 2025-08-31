import { account, database, databaseId, reviewsCollectionId } from '@/backend/appwrite'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { router } from 'expo-router'
import { useFocusEffect } from 'expo-router'

const review = () => {

    const { id } = useLocalSearchParams();

    const [user, setUser] = useState<any>();
    const [review, setReview] = useState<any>();

    // console.log(id);

    useFocusEffect(
        React.useCallback(() => {
            const fetchAccount = async () => {
                const user = await account.get();
                // console.log(user);
                setUser(user);
            };

            const fetchReview = async () => {
                const review = await database.getDocument(databaseId, reviewsCollectionId, id.toString());
                // console.log(review);
                setReview(review);
            }


            fetchAccount();
            fetchReview();
        }, [])
    )


    const ratingStars = (rating: any) => {
        let result = []
        if (rating !== "n/a") {
            for (let i = 0; i < 5; i++) {
                if (i < Math.floor(rating)) {
                    result.push(<View className='relative' key={i}>
                        <Ionicons name="star" size={33} color="yellow" />
                        <Ionicons name="star-outline" size={34} color={"black"} className='absolute bottom-0 left-0' />
                    </View>)
                }
                else {
                    result.push(<Ionicons name="star-outline" size={34} color={"black"} key={i} />)
                }
            }
            return result
        }
        else {
            return <Text className='text-lg text-center'>Not Rated</Text>
        }
    }



    const handleDelete = async () => {
        try {
            await database.deleteDocument(databaseId, reviewsCollectionId, id.toString());
            router.back();
        }
        catch (err) {
            console.log(err);
        }
    }


    if (!review) {
        return <Text className='font-bold text-2xl text-center mt-10'>Loading...</Text>
    }





    return (
        <View className='relative'>
            <View className='absolute top-14 px-5 z-50 flex flex-row justify-between items-center w-full'>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name='arrow-back' color="black" size={33} className='p-2 bg-white rounded-full' />
                </TouchableOpacity>

                <TouchableOpacity className='relative px-3 py-2 bg-red-400 rounded-full' onPress={() => router.navigate(`/place/${review.place_id}`)}>
                    <Text className='text-xl text-white'>Go to Place Page</Text>
                </TouchableOpacity>
            </View>
            <View className='w-11/12 mx-auto h-screen mt-32'>
                <View className='w-full border border-black rounded-lg p-5'>
                    <Text className='text-xl'>Publisher: <Text className='font-bold'>{review.anon && review.user_id != user.$id ? "Anonymous" : review.user_name}</Text></Text>
                    <Text className='text-lg'>Place: <Text className='font-bold'>{review.place_name}</Text></Text>

                    <View className='flex flex-row justify-between items-center mt-3'>
                        <Text className='text-sm text-slate-500'>Created on: {review.$createdAt.split("T")[0]}</Text>
                        <Text className='text-sm text-slate-500'>Updated on: {review.$updatedAt.split("T")[0]}</Text>
                    </View>

                    {
                        user.$id === review.user_id &&
                        <View className='w-full flex flex-row justify-between mt-5'>
                            <Text className='text-lg text-slate-500'>This Review <Text className='font-bold'>IS{!review.anon && " NOT"} </Text>Anonymous</Text>

                            <View className='flex flex-row gap-6'>
                                <TouchableOpacity onPress={() => router.navigate(`/review/edit?review_id=${review.$id}`)}>
                                    <Ionicons name='pencil' size={25} color="blue" />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={handleDelete}>
                                    <Ionicons name='trash' size={25} color="red" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    }
                </View>

                <View className='flex flex-col mt-6 items-center justify-center gap-2'>
                    <Text className='text-2xl text-center'>Rating:</Text>
                    <Text className='text-2xl text-center font-bold'>{review.total_score} / 5</Text>

                    <View className='flex flex-row gap-2'>
                        {
                            ratingStars(review.total_score)
                        }
                    </View>
                </View>


                <View className='flex flex-row justify-evenly mt-8 border border-black rounded-lg'>
                    <View className='flex flex-col gap-1 justify-center items-center font-semibold p-2 rounded-lg w-1/3'>
                        <Text className='text-lg'>Atmosphere:</Text>
                        <Text className='text-lg'>{review.atmosphere_score} / 5</Text>
                    </View>

                    <View className='flex flex-col gap-1 justify-center items-center font-semibold p-2 rounded-lg w-1/3'>
                        <Text className='text-lg'>Food:</Text>
                        <Text className='text-lg'>{review.food_score} / 5</Text>
                    </View>

                    <View className='flex flex-col gap-1 justify-center items-center font-semibold p-2 rounded-lg w-1/3'>
                        <Text className='text-lg'>Service:</Text>
                        <Text className='text-lg'>{review.service_score} / 5</Text>
                    </View>
                </View>

                <View className='flex flex-col gap-2 mt-10'>
                    <Text className='font-bold text-2xl'>Message:</Text>
                    <Text className='text-lg'>{review.message}</Text>
                </View>

            </View>
        </View>
    )
}

export default review