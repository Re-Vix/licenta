import { View, Text, Image, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, router } from "expo-router";
import { handleSignInGoogle, getUser, account } from "@/backend/appwrite";
import { Alert } from "react-native";
import { useAppwriteContext } from "@/backend/appwriteContextProvider";
import { useEffect } from "react";
import icons from "@/constants/icons"


const index = () => {

  const { loading, isLoggedIn } = useAppwriteContext();


  useEffect(() => {
    const checkSession = async () => {
      try {
        const activeSession = await account.getSession('current');
        // console.log(activeSession)
        if (activeSession) {
          router.replace('/(tabs)/home')
        }
      } catch (error) {
        console.log("Error fetching session:", error);
      }
    };

    checkSession();
  }, []);


  const login = async () => {
    const result = await handleSignInGoogle();
    if (result) {
      router.push("/(tabs)/home");
    } else {
      Alert.alert("Error");
    }
  }


  return (
    <SafeAreaView className="flex-1 justify-center items-center bg-[#EF5A5A]">
      <Text className="text-white font-bold text-[42px]">Welcome to Critico</Text>
      <Text className="text-white text-[20px] mb-8">Read without limits</Text>


      <TouchableOpacity className="flex-row items-center justify-center gap-2 border border-white px-5 py-3 rounded-lg mt-5 w-[90%]" onPress={login}>
        <Text className="text-white text-xl">Login with</Text>
        <Image source={icons.google} className="w-9 h-9" />
      </TouchableOpacity>

      <TouchableOpacity className='w-[340px] bg-[#A2B2FC] rounded-2xl'>
        <Link href={'/sign-up'} className='text-white font-semibold text-center py-5 text-[20px]'>Create Account</Link>
      </TouchableOpacity>
      <TouchableOpacity className='w-[340px] bg-[#A2B2FC] rounded-2xl'>
        <Link href={'/login'} className='text-white font-semibold text-center py-5 text-[20px]'>Login</Link>
      </TouchableOpacity>
      <TouchableOpacity className='w-[340px] bg-[#A2B2FC] rounded-2xl'>
        <Link href={'/(tabs)/home'} className='text-white font-semibold text-center py-5 text-[20px]'>Guest</Link>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default index;
