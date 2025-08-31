import { View, Text, TouchableOpacity, Image, TextInput } from 'react-native'
import React from 'react'
import { useEffect, useState } from 'react'
import { getUser, account, avatar, database, databaseId, reviewsCollectionId, favoritesCollectionId } from '@/backend/appwrite'
import { router } from 'expo-router'
import { Alert } from 'react-native'
import { useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from 'expo-router'
import { Query } from 'react-native-appwrite'


const user = () => {
    const { width, height } = useWindowDimensions()


    const [user, setUser] = useState<any>(null)
    const [userAvatar, setUserAvatar] = useState<any>(null)
    const [editing, setEditing] = useState<"name" | "none">("none")
    const [name, setName] = useState<string>("")
    const [areYouSure, setAreYouSure] = useState<boolean>(false)


    const getUserData = async () => {
        const user = await getUser()
        // console.log(user);
        setUser(user)
        const image = await avatar.getInitialsURL(user?.name)
        setUserAvatar(image.toString())
        if (user) {
            setName(user.name)
        }
    }


    useEffect(() => {
        getUserData()
    }, [])



    const handleLogout = async () => {
        try {
            const response = await account.deleteSession('current')
            console.log(response);
            Alert.alert("Success", "You have logged out!");
            if (response) {
                router.replace('/')
            }
        } catch (error: any) {
            console.error(error);
            console.log("Error", error.message);
        }
    }


    const handleEditName = async () => {
        try {
            const response = await account.updateName(name)
            console.log(response);
            if (response) {
                Alert.alert("Success", "Your name has been updated!");
                setEditing("none")
                getUserData()
            }
        } catch (error: any) {
            console.error(error);
            console.log("Error", error.message);
        }
    }


    const handleDeleteUserData = async () => {
        try {
            const reviews = await database.listDocuments(databaseId, reviewsCollectionId, [
                Query.equal("user_id", user.$id)
            ])

            const favorites = await database.listDocuments(databaseId, favoritesCollectionId, [
                Query.equal("user_id", user.$id)
            ])

            reviews.documents.forEach(async (review) => {
                await database.deleteDocument(databaseId, reviewsCollectionId, review.$id)
            })

            favorites.documents.forEach(async (favorite) => {
                await database.deleteDocument(databaseId, favoritesCollectionId, favorite.$id)
            })

            setAreYouSure(false)
            Alert.alert("Success", "Your data has been deleted!");
        } catch (err) {
            console.log(err);
        }
    }



    if (!user) {
        return <Text className='text-2xl text-center mt-10'>Loading...</Text>
    }

    if (!userAvatar) {
        return <Text className='text-2xl text-center mt-10'>Loading...</Text>
    }


    return (
        <View className='flex flex-col justify-between h-full'>
            <View className='flex flex-col gap-12 mt-4'>
                <View className='flex flex-col gap-2'>
                    <Image
                        source={{ uri: userAvatar }}
                        style={{ width: width / 3, height: width / 3 }}
                        className='rounded-full mx-auto'
                    />

                    <Text className='text-center text-4xl font-bold'>{user.name}</Text>
                </View>

                <View className='flex flex-col gap-2'>
                    <TouchableOpacity className='w-full py-2 bg-red-400 border-2 border-red-500 rounded-full'
                        onPress={() => router.navigate('/favorites')}
                    >
                        <Text className='text-center text-white font-bold text-2xl'>Your Favorites</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className='w-full py-2 bg-red-400 border-2 border-red-500 rounded-full'
                        onPress={() => router.navigate('/reviews')}
                    >
                        <Text className='text-center text-white font-bold text-2xl'>Your Reviews</Text>
                    </TouchableOpacity>
                </View>

                <View className='flex flex-col gap-2 mt-12'>
                    <Text className='text-2xl'>Edit Username: </Text>
                    {
                        editing === "name" ?
                            <View className='flex flex-row items-center justify-between mx-auto w-11/12 my-2 py-1 px-8 border border-red-400 rounded-full'>
                                <TextInput value={name} onChangeText={setName} className='text-xl w-2/3' />
                                <View className='flex flex-row gap-2'>
                                    <TouchableOpacity onPress={handleEditName}>
                                        <Ionicons name='save' color={"#f87171"} size={30} />
                                    </TouchableOpacity>

                                    <TouchableOpacity onPress={() => setEditing("none")}>
                                        <Ionicons name='close' color="black" size={30} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            :
                            <View className='flex flex-row items-center justify-between mx-auto w-11/12 my-2 px-8 py-3 border border-red-400 rounded-full'>
                                <Text className='text-xl'>{user.name}</Text>
                                <TouchableOpacity onPress={() => setEditing("name")}>
                                    <Ionicons name='pencil' color={"#f87171"} size={30} />
                                </TouchableOpacity>
                            </View>
                    }
                </View>
            </View>

            <View className='flex flex-col items-center justify-center gap-4'>
                <View className='w-full'>
                    {
                        !areYouSure ?
                            <TouchableOpacity onPress={() => setAreYouSure(true)} className='w-full py-3 bg-red-500 rounded-full'>
                                <Text className='text-center text-white font-bold text-2xl'>Delete Data!</Text>
                            </TouchableOpacity>
                            :

                            <View className='flex flex-col items-center justify-center w-full gap-1'>
                                <Text className='text-center text-red-500 font-bold text-2xl'>Are you sure?</Text>
                                <View className='flex flex-row items-center justify-between w-full gap-2'>
                                    <TouchableOpacity onPress={handleDeleteUserData} className='w-1/2 py-3 bg-red-600 rounded-full'>
                                        <Text className='text-center text-white font-bold text-2xl'>Yes Delete!</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity onPress={() => setAreYouSure(false)} className='w-1/2 py-3 border-2 border-red-500 bg-white rounded-full'>
                                        <Text className='text-center text-red-400 font-bold text-2xl'>Cancel</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                    }
                </View>

                <TouchableOpacity onPress={handleLogout} className='w-full py-2 bg-transparent border-2 border-red-500 rounded-full'>
                    <Text className='text-center text-red-500 font-bold text-2xl'>Logout</Text>
                </TouchableOpacity>
            </View>
        </View >
    )
}

export default user