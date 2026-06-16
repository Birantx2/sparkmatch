import React, { useEffect } from "react";
import { View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, PlayfairDisplay_700Bold, PlayfairDisplay_600SemiBold_Italic } from "@expo-google-fonts/playfair-display";
import { PlusJakartaSans_500Medium, PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans";
import Onboarding from "./src/screens/Onboarding";
import AddPerson from "./src/screens/AddPerson";
import Result from "./src/screens/Result";
import Paywall from "./src/screens/Paywall";
import DeepRead from "./src/screens/DeepRead";
import Forecast from "./src/screens/Forecast";
import { initPurchases } from "./src/purchases";
import { C } from "./src/theme";

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => { initPurchases(); }, []);
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_700Bold,
    PlayfairDisplay_600SemiBold_Italic,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_800ExtraBold,
  });
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: "fade" }}>
          <Stack.Screen name="Onboarding" component={Onboarding} />
          <Stack.Screen name="AddPerson" component={AddPerson} />
          <Stack.Screen name="Result" component={Result} />
          <Stack.Screen name="Paywall" component={Paywall} options={{ presentation: "modal" }} />
          <Stack.Screen name="DeepRead" component={DeepRead} />
          <Stack.Screen name="Forecast" component={Forecast} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
