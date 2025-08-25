import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { useEffect, useState } from 'react'
import { getUser, account } from '@/backend/appwrite'
import { router } from 'expo-router'
import { Alert } from 'react-native'

const user = () => {

    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const getUserData = async () => {
            const user = await getUser()
            // console.log(user);
            setUser(user)
        }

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


    return (
        <View>
            <Text>{user?.name}</Text>
            <TouchableOpacity onPress={handleLogout}>
                <Text>Logout</Text>
            </TouchableOpacity>
        </View>
    )
}

export default user