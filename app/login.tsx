import { View, Text, Alert, TextInput, KeyboardAvoidingView, TouchableOpacity, Image, Button } from 'react-native'
import React from 'react'
import { account } from "@/backend/appwrite";
import { router } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { handleSignInGoogle } from '@/backend/appwrite';
import { Link } from 'expo-router';
import { useHeaderHeight } from '@react-navigation/elements'
import icons from "@/constants/icons";

const login = () => {

  const height = useHeaderHeight()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async () => {
    try {
      const response = await account.createEmailPasswordSession(email, password)
      console.log(response);
      Alert.alert("Success", "Your have succesfully logged in!");
      if (response) {
        router.push('/(tabs)/home')
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert("Error", error.message);
    }
  }


  return (
    <KeyboardAvoidingView style={{ flex: 1 }} className="relative items-center gap-8" behavior="padding" keyboardVerticalOffset={height + 247} enabled={true}>
      <TouchableOpacity className='absolute top-12 left-6 bg-white rounded-full p-2' onPress={() => router.navigate("/")}>
        <Ionicons name='arrow-back' size={33} color="black" />
      </TouchableOpacity>
      <View className='flex flex-col gap-2 top-20 mt-8'>
        <Text className='text-[#424242] text-[40px] text-center'>Welcome</Text>
        <Text className='text-[#9D9D9D] text-[18px] text-center'>Sign in to start</Text>
      </View>

      <Text className='mt-20 text-[18px]'>Don't have an account?<Link className='text-red-400 text-[18px]' href={'/sign-up'}> Sign up!</Link></Text>


      <View className='bg-red-400 w-full h-[50vh] rounded-t-[24px] absolute bottom-0 flex items-center gap-6'>
        <View className="w-[90%] mt-24">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white text-[18px]"
            placeholder="Email..."
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View className="w-[90%]">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white  text-[18px]"
            placeholder="Password..."
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity className="absolute top-5 right-5" onPress={() => setShowPassword(!showPassword)}>
            {
              showPassword ?
                <Ionicons color='white' name="eye-outline" size={24} /> :
                <Ionicons color='white' name="eye-off-outline" size={24} />
            }
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className={`bg-white px-7 rounded-full py-4 w-[90%] mt-10`}
          onPress={handleLogin}
        >
          <Text className="text-red-400 text-2xl text-center font-extrabold">Continue</Text>
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  )

};

export default login