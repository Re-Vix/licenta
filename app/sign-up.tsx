import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView } from "react-native";
import { useState, useEffect } from "react";
import { account } from "@/backend/appwrite";
import { ID } from "react-native-appwrite";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const SignUp = () => {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  const [isNameValid, setIsNameValid] = useState(false);
  const [isEmailValid, setIsEmailValid] = useState(false);
  const [isPasswordValid, setIsPasswordValid] = useState(false);

  useEffect(() => {
    const usernameRegex = /^[a-zA-Z0-9]{3,16}$/;
    setIsNameValid(usernameRegex.test(name));
  }, [name]);

  useEffect(() => {
    const emailRegex = /^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/;
    setIsEmailValid(emailRegex.test(email));
  }, [email]);

  useEffect(() => {
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    setIsPasswordValid(passwordRegex.test(password));
  }, [password]);

  const handleSignUp = async () => {
    if (!isNameValid) {
      Alert.alert("Error", "Invalid name!");
    } else if (!isEmailValid) {
      Alert.alert("Error", "Invalid email!");
    } else if (!isPasswordValid) {
      Alert.alert("Error", "Invalid password!");
    } else {
      try {
        const response = await account.create(ID.unique(), email, password, name);
        console.log(response);
        Alert.alert("Success", "Your account has been created!");
        setName("");
        setEmail("");
        setPassword("");
        if (response) {
          router.push("/login");
        }
      } catch (error: any) {
        console.error(error);
        Alert.alert("Error", error.message);
      }
    }
  };

  return (
    <KeyboardAvoidingView className="flex-1 relative items-center gap-8 bg-white">
      <TouchableOpacity
        className="absolute top-12 left-6 bg-white rounded-full p-2 z-10"
        onPress={() => router.navigate("/")}
      >
        <Ionicons name="arrow-back" size={33} color="black" />
      </TouchableOpacity>

      <View className="bg-red-400 w-full rounded-b-[24px] flex items-center gap-6 pb-10 pt-32">
        <View className="relative w-[90%]">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white text-[18px]"
            placeholder="Username..."
            placeholderTextColor="#e5e5e5"
            value={name}
            onChangeText={setName}
          />
          {isNameValid ? (
            <Ionicons
              className="absolute top-5 right-5"
              color="green"
              name="checkmark"
              size={24}
            />
          ) : (
            <Ionicons
              className="absolute top-5 right-5"
              color="white"
              name="close"
              size={24}
            />
          )}
        </View>

        <View className="relative w-[90%]">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white text-[18px]"
            placeholder="Email..."
            placeholderTextColor="#e5e5e5"
            value={email}
            onChangeText={setEmail}
          />
          {isEmailValid ? (
            <Ionicons
              className="absolute top-5 right-5"
              color="green"
              name="checkmark"
              size={24}
            />
          ) : (
            <Ionicons
              className="absolute top-5 right-5"
              color="white"
              name="close"
              size={24}
            />
          )}
        </View>

        <View className="relative w-[90%]">
          <TextInput
            className="border-b-2 border-white rounded-md px-4 py-5 w-full text-white text-[18px]"
            placeholder="Password..."
            placeholderTextColor="#e5e5e5"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          {isPasswordValid ? (
            <Ionicons
              className="absolute top-5 right-5"
              color="green"
              name="checkmark"
              size={24}
            />
          ) : (
            <Ionicons
              className="absolute top-5 right-5"
              color="white"
              name="close"
              size={24}
            />
          )}
          <TouchableOpacity
            className="absolute top-5 right-16"
            onPress={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <Ionicons name="eye-outline" size={24} color="white" />
            ) : (
              <Ionicons name="eye-off-outline" size={24} color="white" />
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className={`${
            isNameValid && isEmailValid && isPasswordValid
              ? "bg-white"
              : "bg-gray-400"
          } px-7 rounded-full py-4 w-[90%] mt-6`}
          onPress={handleSignUp}
          disabled={!isEmailValid || !isNameValid || !isPasswordValid}
        >
          <Text className="text-red-400 text-2xl font-extrabold text-center">
            Create Account
          </Text>
        </TouchableOpacity>
      </View>

      <View className="flex flex-col gap-2 mt-24">
        <Text className="text-[#424242] text-[40px] text-center">Welcome</Text>
        <Text className="text-[#9D9D9D] text-[18px] text-center">
          Sign up to start
        </Text>
      </View>

      <View className="flex flex-row gap-1 items-center mt-6">
        <Text className="text-[18px]">Already have an account? </Text>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text className="text-red-400 text-[18px]">Login!</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default SignUp;
