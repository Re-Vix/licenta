import { account, handleSignInGoogle } from "@/backend/appwrite";
import { useAppwriteContext } from "@/backend/appwriteContextProvider";
import icons from "@/constants/icons";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

const index = () => {

  const { loading, isLoggedIn } = useAppwriteContext();


  useFocusEffect(
    React.useCallback(() => {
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
    }, [])
  );


  const login = async () => {
    const result = await handleSignInGoogle();
    if (result) {
      router.push("/(tabs)/home");
    } else {
      Alert.alert("Error");
    }
  }


  return (
    <SafeAreaView className="flex-1 justify-between items-center bg-red-400 py-48">
      <View className="flex flex-col items-center justify-center gap-1">
        <Text className="text-white font-bold text-[42px] text-center">Welcome to Critico</Text>
        <Text className="text-white text-2xl font-light text-center">Live up to your Inner Critic</Text>
      </View>

      <View className="flex flex-col items-center justify-center gap-3 w-11/12">
        <TouchableOpacity className="flex-row items-center justify-center gap-3 px-5 py-5 rounded-2xl mt-5 w-11/12 bg-white font-extrabold" onPress={login}>
          <Text className="text-red-400 text-2xl">Login with</Text>
          <Image source={icons.google} className="w-8 h-8" />
        </TouchableOpacity>

        <TouchableOpacity className='w-11/12 rounded-2xl border-2 border-white font-extrabold' onPress={() => router.push("/sign-up")}>
          <Text className='text-white font-semibold text-center py-5 text-2xl'>Create Account</Text>
        </TouchableOpacity>

        <TouchableOpacity className='w-11/12 rounded-2xl border-2 border-white font-extrabold' onPress={() => router.push("/login")}>
          <Text className='text-white font-semibold text-center py-5 text-2xl'>Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default index;
