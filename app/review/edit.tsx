import { View, Text, TouchableOpacity, TextInput, Button } from 'react-native'
import React from 'react'
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { account, reviewsCollectionId, database, databaseId } from '@/backend/appwrite'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import Checkbox from 'expo-checkbox';
import { ID } from 'react-native-appwrite'

const edit = () => {

    const { review_id } = useLocalSearchParams();
    const [review, setReview] = useState<any>(null);
    const [foodScore, setFoodScore] = useState(0);
    const [atmosphereScore, setAtmosphereScore] = useState(0);
    const [serviceScore, setServiceScore] = useState(0);
    const [totalScore, setTotalScore] = useState(0);
    const [message, setMessage] = useState<string>("");
    const [isAnon, setIsAnon] = useState(false);
    const [error, setError] = useState<string>();
    const categories = [{
        name: 'Food',
        value: foodScore
    },

    {
        name: 'Atmosphere',
        value: atmosphereScore
    },

    {
        name: 'Service',
        value: serviceScore
    }
    ];

    useEffect(() => {
        const fetchReview = async () => {
            const review = await database.getDocument(databaseId, reviewsCollectionId, review_id.toString());
            setReview(review);
            setFoodScore(review.food_score);
            setAtmosphereScore(review.atmosphere_score);
            setServiceScore(review.service_score);
            setTotalScore(review.total_score);
            setMessage(review.message);
            setIsAnon(review.anon);
        }

        fetchReview();
    }, [])


    const setRating = (category: string, rating: number) => {
        switch (category) {
            case 'Food':
                setFoodScore(rating == foodScore ? 0 : rating);
                break;
            case 'Atmosphere':
                setAtmosphereScore(rating == atmosphereScore ? 0 : rating);
                break;
            case 'Service':
                setServiceScore(rating == serviceScore ? 0 : rating);
                break;
        }
    }



    const ratingStars = (rating: number, category: string) => {
        let result = []
        for (let i = 0; i < 5; i++) {
            if (i < Math.floor(rating)) {
                result.push(<TouchableOpacity className='relative' key={i} onPress={() => setRating(category, i + 1)}>
                    <Ionicons name="star" size={33} color="yellow" />
                    <Ionicons name="star-outline" size={34} color={"black"} className='absolute bottom-0 left-0' />
                </TouchableOpacity>)
            }
            else {
                result.push(
                    <TouchableOpacity onPress={() => setRating(category, i + 1)} key={i}>
                        <Ionicons name="star-outline" size={33} color={"black"} />
                    </TouchableOpacity>
                )
            }
        }
        return result
    }



    const updateReview = async () => {
        if (message.length < 1) {
            console.log("error");
            setError("Please enter a message")
            return
        }


        try {
            const response = await database.updateDocument(
                databaseId,
                reviewsCollectionId,
                review_id.toString(),
                {
                    food_score: foodScore,
                    atmosphere_score: atmosphereScore,
                    service_score: serviceScore,
                    total_score: Math.floor((foodScore + serviceScore + atmosphereScore) / 3),
                    message: message,
                    anon: isAnon,
                }
            )

            console.log(response);
            if (response) {
                router.back()
            }
        }
        catch (err) {
            setError("Something went wrong\n" + err)
        }
    }


    if (!review) {
        return <Text className='text-center text-2xl mt-20'>Loading...</Text>
    }



    return (
        <View className='relative w-full h-screen'>
            <View className='absolute top-9 left-6'>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name='arrow-back' color="black" size={33} className='p-2 bg-white rounded-full' />
                </TouchableOpacity>
            </View>
            <View className='flex flex-col justify-between items-center w-11/12 mx-auto h-2/3 my-auto'>
                <View>
                    <Text className='text-4xl text-center font-bold'>Editing a Review for</Text>
                    <Text className='text-2xl text-slat-800 text-semibold text-center mt-2'>{review.place_name}</Text>
                    {
                        error && <Text className='text-red-500 text-center text-lg mt-4'>{error}</Text>
                    }
                </View>

                <View className='flex flex-col gap-8 w-11/12'>
                    <View className='flex flex-col gap-1'>
                        <Text className='text-semibold text-slate-600 text-lg'>Message</Text>
                        <TextInput
                            className='border border-black rounded-md p-2 w-full'
                            multiline
                            numberOfLines={3}
                            value={message}
                            onChangeText={setMessage}
                        />
                    </View>

                    <View className='flex flex-col gap-3'>
                        {
                            review && categories.map((category: any) => (
                                <View className='flex flex-col items-center' key={category.name}>
                                    <Text className='text-semibold text-slate-600 text-lg'>{category.name} Score</Text>
                                    <View className='flex flex-row gap-2 items-center justify-center'>
                                        {
                                            ratingStars(category.value, category.name)
                                        }
                                    </View>
                                </View>
                            ))
                        }
                    </View>


                    <View className='flex flex-row items-center justify-center gap-2 mt-6'>
                        <Text className='text-semibold text-slate-600 text-lg'>Want this review to be anonymous? </Text>
                        <Checkbox className='p-2' value={isAnon} onValueChange={setIsAnon} />
                    </View>


                </View>


                <TouchableOpacity className='w-full py-3 bg-red-400 rounded-full mt-12' onPress={updateReview}>
                    <Text className='text-3xl font-bold text-center text-white'>Edit Review</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default edit




