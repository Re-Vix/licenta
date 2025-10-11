import { View, Text, Alert, TextInput, KeyboardAvoidingView, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { account } from "@/backend/appwrite";
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements'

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
        router.replace('/(tabs)/home')
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert("Error", error.message);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="relative items-center gap-8 bg-white"
      behavior="padding"
      keyboardVerticalOffset={height + 100}
      enabled={true}
    >
      <TouchableOpacity
        className='absolute top-12 left-6 bg-white rounded-full p-2 z-10'
        onPress={() => router.navigate("/")}
      >
        <Ionicons name='arrow-back' size={33} color="black" />
      </TouchableOpacity>

      <View className='bg-red-400 w-full rounded-b-[24px] flex items-center gap-6 pb-10 pt-32'>
        <View className="w-[90%]">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white text-[18px]"
            placeholder="Email..."
            placeholderTextColor="#e5e5e5"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View className="w-[90%]">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white text-[18px]"
            placeholder="Password..."
            placeholderTextColor="#e5e5e5"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            className="absolute top-5 right-5"
            onPress={() => setShowPassword(!showPassword)}
          >
            {
              showPassword ?
                <Ionicons color='white' name="eye-outline" size={24} /> :
                <Ionicons color='white' name="eye-off-outline" size={24} />
            }
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className="bg-white px-7 rounded-full py-4 w-[90%] mt-6"
          onPress={handleLogin}
        >
          <Text className="text-red-400 text-2xl text-center font-extrabold">Continue</Text>
        </TouchableOpacity>
      </View>

      {/* Texts moved down */}
      <View className='flex flex-col gap-2 mt-24'>
        <Text className='text-[#424242] text-[40px] text-center'>Welcome</Text>
        <Text className='text-[#9D9D9D] text-[18px] text-center'>Sign in to start</Text>
      </View>

      <View className="flex flex-row gap-1 items-center mt-6">
        <Text className='text-[18px]'>Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/sign-up')}>
          <Text className='text-red-400 text-[18px]'>Sign Up!</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
};

export default login
