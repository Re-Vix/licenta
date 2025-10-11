import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { Text } from "react-native"
import { useEffect, useState } from "react"
import * as Location from "expo-location"


export default function TabsLayout() {

    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        async function getCurrentLocation() {

            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setLocation(location);
            // console.log(location);
        }

        getCurrentLocation();

    }, []);



    if (errorMsg) {
        return <Text className="text-center text-3xl font-bold text-red-600 mt-12 px-3">{errorMsg}</Text>
    }

    if (!location) {
        return <Text className="text-center text-3xl mt-12">Loading...</Text>
    }


    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    borderTopWidth: 1,
                    borderTopColor: "#EF5A5A",
                    padding: 4,
                    height: 70
                },
                sceneStyle: {
                    backgroundColor: "#fff",
                    paddingVertical: 32,
                    paddingHorizontal: 12
                }
            }}
        >
            <Tabs.Screen
                initialParams={{ location: JSON.stringify(location) }}
                name="home"
                options={{
                    title: "Home",
                    tabBarIcon: ({ focused, color }) => (
                        <Ionicons name="home"
                            size={24}
                            color={focused ? "#EF5A5A" : "#cecece"}
                        />
                    ),
                    tabBarLabel: ({ focused }) => (
                        <Text className={`text-sm text-${focused ? "black" : "gray-400"}`}>
                            Home
                        </Text>
                    )
                }} />

            <Tabs.Screen
                initialParams={{ location: JSON.stringify(location) }}
                name="explore"
                options={{
                    title: "Explore",
                    tabBarIcon: ({ focused, color }) => (
                        <Ionicons name="globe-outline"
                            size={24}
                            color={focused ? "#EF5A5A" : "#cecece"}
                        />
                    ),
                    tabBarLabel: ({ focused }) => (
                        <Text className={`text-sm text-${focused ? "black" : "gray-400"}`}>
                            Explore
                        </Text>
                    )
                }} />

            <Tabs.Screen
                name="user"
                options={{
                    title: "User",
                    tabBarIcon: ({ focused, color }) => (
                        <Ionicons name="man"
                            size={24}
                            color={focused ? "#EF5A5A" : "#cecece"}
                        />
                    ),
                    tabBarLabel: ({ focused }) => (
                        <Text className={`text-sm text-${focused ? "black" : "gray-400"}`}>
                            User
                        </Text>
                    )
                }} />
        </Tabs>
    );
}