import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Account, Avatars, Client, Databases, OAuthProvider } from 'react-native-appwrite';
import { makeRedirectUri } from "expo-auth-session"
import axios from 'axios';

export const client = new Client()
    .setEndpoint("https://fra.cloud.appwrite.io/v1")
    .setProject('68932cf00020cd859be4')
    .setPlatform('com.licenta');

export const avatar = new Avatars(client);

export const database = new Databases(client);
export const account = new Account(client);
export const databaseId = "68aae2ac003130e751fc"
export const reviewsCollectionId = "68aae2b90005bc4da941"
export const favoritesCollectionId = "68ad8be000337a46ea9f"

export async function handleSignInGoogle() {
    try {
        const deepLink = new URL(makeRedirectUri({ preferLocalhost: true }));
        const scheme = `${deepLink.protocol}//`; // e.g. 'exp://' or 'appwrite-callback-<PROJECT_ID>://'
        console.log(deepLink + " " + scheme);
        // Start OAuth flow
        const loginUrl = await account.createOAuth2Token(
            OAuthProvider.Google,
            `${deepLink}`,
            `${deepLink}`,
        );

        // Open loginUrl and listen for the scheme redirect
        const result = await WebBrowser.openAuthSessionAsync(`${loginUrl}`, scheme);
        // Extract credentials from OAuth redirect URL
        const url = new URL(result.url);
        const secret = url.searchParams.get('secret');
        const userId = url.searchParams.get('userId');

        // Create session with OAuth credentials
        await account.createSession(userId, secret);


        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}


export async function getUser() {
    try {
        const result = account.get()
        if (result) {
            return result
        }
        return null;
    } catch (error) {
        console.error(error);
        return null;
    }
}


// const redirectUrl = Linking.createURL("/");
//         const response = await account.createOAuth2Token(OAuthProvider.Google, redirectUrl);
//         console.log(response);
//         if (!response) throw new Error("Create OAuth token failed");

//         const browserResult = await openAuthSessionAsync(response.toString(), redirectUrl);
//         console.log(browserResult);
//         if (browserResult.type !== "success") {
//             throw new Error("Create OAuth token failed");
//         }

//         const url = new URL(browserResult.url);
//         const secret = url.searchParams.get("secret")?.toString();
//         const userId = url.searchParams.get("userId")?.toString();

//         if (!userId || !secret) throw new Error("Create OAuth token failed");

//         const session = await account.createSession(userId, secret);
//         if (!session) throw new Error("Failed to create session");