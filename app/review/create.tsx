import { View, Text, TouchableOpacity, TextInput, Button } from 'react-native'
import React from 'react'
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { account, reviewsCollectionId, database, databaseId } from '@/backend/appwrite'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import Checkbox from 'expo-checkbox';
import { ID } from 'react-native-appwrite'

const create = () => {

    const { place_id, place_name } = useLocalSearchParams();
    const [accountId, setAccountId] = useState('');
    const [userName, setUserName] = useState('');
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
        const fetchAccount = async () => {
            const user = await account.get();
            setAccountId(user.$id);
            setUserName(user.name);
        };

        fetchAccount();
    }, []);


    // const handleIncrementDecrement = (category: string, value: number, isIncrementing: boolean) => {
    //     let newValue;
    //     if (isIncrementing) {
    //         newValue = value === 5 ? 5 : value + 1;
    //     }
    //     else {
    //         newValue = value === 0 ? 0 : value - 1;
    //     }

    //     switch (category) {
    //         case 'food':
    //             setFoodScore(newValue);
    //             break;
    //         case 'atmosphere':
    //             setAtmosphereScore(newValue);
    //             break;
    //         case 'service':
    //             setServiceScore(newValue);
    //             break;
    //     }

    // }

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


    useEffect(() => {
        const score = Math.floor((foodScore + serviceScore + atmosphereScore) / 3);
        setTotalScore(score)
    }, [foodScore, serviceScore, atmosphereScore])


    const submitReview = async () => {
        if (message.length < 1) {
            console.log("error");
            setError("Please enter a message")
            return
        }


        try {
            const response = await database.createDocument(
                databaseId,
                reviewsCollectionId,
                ID.unique(),
                {
                    user_name: userName,
                    place_id: place_id,
                    food_score: foodScore,
                    atmosphere_score: atmosphereScore,
                    service_score: serviceScore,
                    total_score: totalScore,
                    message: message,
                    anon: isAnon,
                    user_id: accountId,
                    place_name: place_name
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






    return (
        <View className='relative w-full h-screen'>
            <View className='absolute top-9 left-6'>
                <TouchableOpacity onPress={() => router.navigate(`/place/${place_id}`)}>
                    <Ionicons name='arrow-back' color="black" size={33} className='p-2 bg-white rounded-full' />
                </TouchableOpacity>
            </View>
            <View className='flex flex-col justify-between items-center w-11/12 mx-auto h-2/3 my-auto'>
                <View>
                    <Text className='text-4xl text-center font-bold'>Creating a Review for</Text>
                    <Text className='text-2xl text-slat-800 text-semibold text-center mt-2'>{place_name}</Text>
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
                            categories.map((category: any) => (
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


                <TouchableOpacity className='w-full py-3 bg-red-400 rounded-full mt-12' onPress={submitReview}>
                    <Text className='text-3xl font-bold text-center text-white'>Submit Review</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default create






//   <View className='flex flex-col gap-1'>
//                         <Text className='text-semibold text-slate-600 text-lg'>Food Score</Text>
//                         <View className='flex flex-row items-center justify-between border border-black rounded-full w-4/6 mx-auto'>
//                             <TouchableOpacity className="bg-sky-300 rounded-full" onPress={() => handleIncrementDecrement("food", foodScore, false)}>
//                                 <Text className="text-2xl font-bold px-6 py-2">-</Text>
//                             </TouchableOpacity>
//                             <View className='px-4 py-2 flex flex-row items-center justify-between w-1/3'>
//                                 <Text className='text-2xl font-bold'>
//                                     {foodScore}
//                                 </Text>
//                                 <View className='relative'>
//                                     <Ionicons name='star' color="yellow" size={22} />
//                                     <Ionicons name='star-outline' color="black" size={23} className='absolute top-0 left-0' />
//                                 </View>
//                             </View>
//                             <TouchableOpacity className="bg-sky-300 rounded-full" onPress={() => handleIncrementDecrement("food", foodScore, true)}>
//                                 <Text className="text-2xl font-bold px-6 py-2">+</Text>
//                             </TouchableOpacity>
//                         </View>
//                     </View>

//                     <View className='flex flex-col gap-1'>
//                         <Text className='text-semibold text-slate-600 text-lg'>Atmosphere Score</Text>
//                         <View className='flex flex-row items-center justify-between border border-black rounded-full w-4/6 mx-auto'>
//                             <TouchableOpacity className="bg-sky-300 rounded-full" onPress={() => handleIncrementDecrement("atmosphere", atmosphereScore, false)}>
//                                 <Text className="text-2xl font-bold px-6 py-2">-</Text>
//                             </TouchableOpacity>
//                             <View className='px-4 py-2 flex flex-row items-center justify-between w-1/3'>
//                                 <Text className='text-2xl font-bold'>
//                                     {atmosphereScore}
//                                 </Text>
//                                 <View className='relative'>
//                                     <Ionicons name='star' color="yellow" size={22} />
//                                     <Ionicons name='star-outline' color="black" size={23} className='absolute top-0 left-0' />
//                                 </View>
//                             </View>
//                             <TouchableOpacity className="bg-sky-300 rounded-full" onPress={() => handleIncrementDecrement("atmosphere", atmosphereScore, true)}>
//                                 <Text className="text-2xl font-bold px-6 py-2">+</Text>
//                             </TouchableOpacity>
//                         </View>
//                     </View>

//                     <View className='flex flex-col gap-1'>
//                         <Text className='text-semibold text-slate-600 text-lg'>Service Score</Text>
//                         <View className='flex flex-row items-center justify-between border border-black rounded-full w-4/6 mx-auto'>
//                             <TouchableOpacity className="bg-sky-300 rounded-full" onPress={() => handleIncrementDecrement("service", serviceScore, false)}>
//                                 <Text className="text-2xl font-bold px-6 py-2">-</Text>
//                             </TouchableOpacity>
//                             <View className='px-4 py-2 flex flex-row items-center justify-between w-1/3'>
//                                 <Text className='text-2xl font-bold'>
//                                     {serviceScore}
//                                 </Text>
//                                 <View className='relative'>
//                                     <Ionicons name='star' color="yellow" size={22} />
//                                     <Ionicons name='star-outline' color="black" size={23} className='absolute top-0 left-0' />
//                                 </View>
//                             </View>
//                             <TouchableOpacity className="bg-sky-300 rounded-full" onPress={() => handleIncrementDecrement("service", serviceScore, true)}>
//                                 <Text className="text-2xl font-bold px-6 py-2">+</Text>
//                             </TouchableOpacity>
//                         </View>
//                     </View>
