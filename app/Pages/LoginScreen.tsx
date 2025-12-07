// File: LoginScreen.tsx
// Updated to support: "Remember me" + auto-fill login (like cookies)

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { useAuth } from "../../hooks/useAuth";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";

const screenHeight = Dimensions.get("window").height;
const SHEET_HEIGHT_RATIO = 0.55;
const sheetHeight = screenHeight * SHEET_HEIGHT_RATIO;

const SAVED_LOGIN_KEY = "saved_login_details";

type SavedLogin = {
  email: string;
  // If you later decide to store password securely, add `password?: string;`
};

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

  const { isDark } = useTheme();
  const { login } = useAuth();
  const currentTheme = isDark ? Colors.dark : Colors.light;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // password visibility
  const [showPassword, setShowPassword] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const inputLayouts = useRef<{ email: number; password: number }>({
    email: 0,
    password: 0,
  });

  // Bottom sheet slide animation (existing)
  const slideAnim = useRef(new Animated.Value(sheetHeight)).current;

  // NEW: top translate animation that will move the entire screen up by keyboard height
  const topTranslate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 800,
      easing: Easing.out(Easing.back(0.8)),
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  useEffect(() => {
    // Keyboard show/hide listeners - animate topTranslate to -keyboardHeight when open
    const onKeyboardShow = (e: any) => {
      const kbHeight = e?.endCoordinates?.height ?? 0;

      Animated.timing(topTranslate, {
        toValue: -kbHeight,
        duration: 250,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    };

    const onKeyboardHide = () => {
      Animated.timing(topTranslate, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    };

    const showSub = Keyboard.addListener("keyboardDidShow", onKeyboardShow);
    const hideSub = Keyboard.addListener("keyboardDidHide", onKeyboardHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [topTranslate]);

  // Load saved login (like cookies) when screen mounts
  useEffect(() => {
    const loadSavedLogin = async () => {
      try {
        const json = await AsyncStorage.getItem(SAVED_LOGIN_KEY);
        if (json) {
          const data: SavedLogin = JSON.parse(json);
          if (data.email) {
            setEmail(data.email);
            setRememberMe(true);
          }
        }
      } catch (err) {
        console.warn("Failed to load saved login details:", err);
      }
    };

    loadSavedLogin();
  }, []);

  // If coming from Signup and email is passed via params, pre-fill it
  useEffect(() => {
    if (params?.email && typeof params.email === "string") {
      setEmail(params.email);
    }
  }, [params?.email]);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await login(email, password);

      // If "Remember me" is ON, save login details locally (like cookies)
      if (rememberMe) {
        const payload: SavedLogin = { email: email.trim() };
        await AsyncStorage.setItem(SAVED_LOGIN_KEY, JSON.stringify(payload));
      } else {
        await AsyncStorage.removeItem(SAVED_LOGIN_KEY);
      }

      Animated.timing(slideAnim, {
        toValue: sheetHeight,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        router.replace("/");
      });
    } catch (e: any) {
      console.error("Login Failed:", e);

      const message = e?.message
        ? String(e.message)
        : "Login failed. Please check your email and password and try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputFocus = (key: "email" | "password") => {
    const focusedInputY = inputLayouts.current[key];
    const offset = focusedInputY - 50;
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: offset > 0 ? offset : 0,
        animated: true,
      });
    }
  };

  const handleInputLayout = (key: "email" | "password", event: any) => {
    inputLayouts.current[key] = event.nativeEvent.layout.y;
  };

  const glassSheetStyle = {
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    backgroundColor: isDark
      ? currentTheme.glassCard.baseBg + "50"
      : currentTheme.glassCard.baseBg + "C0",
    borderColor: currentTheme.glassCard.baseBg + "40",
    borderWidth: 1,
  };

  const splitExpensesImageSource = require("../../assets/images/BannerExpenses.png");

  return (
    // IMPORTANT: overflow hidden so top content is clipped when we translate up
    <View style={{ flex: 1, overflow: "hidden" }}>
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Wrap the entire content in an Animated.View that will translate up/down */}
      <Animated.View
        style={{ flex: 1, transform: [{ translateY: topTranslate }] }}
      >
        <View className="flex-1">
          {/* Top Image area (will be clipped when keyboard opens) */}
          <View className="flex-1 items-center justify-center pt-10 pb-4">
            <Image
              source={splitExpensesImageSource}
              style={{ width: 280, height: 200, borderRadius: 12 }}
              resizeMode="contain"
              className="shadow-xl"
            />
            <Text
              className="text-4xl font-extrabold mt-4"
              style={{ color: currentTheme.primary }}
            >
              Welcome Back
            </Text>
          </View>

          {/* Bottom sheet - still controlled by its own slideAnim */}
          <Animated.View
            style={[
              {
                height: sheetHeight,
                width: "100%",
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <KeyboardAvoidingView
              behavior={"padding"}
              style={{ flex: 1 }}
              keyboardVerticalOffset={Platform.select({ ios: 20, android: 0 })}
            >
              <View
                className="flex-1 px-8 pt-8 pb-4 shadow-2xl"
                style={glassSheetStyle}
              >
                <ScrollView
                  ref={scrollViewRef}
                  keyboardDismissMode="interactive"
                  contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <Text
                    className="text-2xl font-bold mb-6 text-center"
                    style={{ color: currentTheme.text }}
                  >
                    Sign In
                  </Text>

                  {/* Email */}
                  <Text
                    className="text-sm font-semibold mb-1"
                    style={{ color: currentTheme.text }}
                  >
                    Email
                  </Text>
                  <TextInput
                    ref={emailInputRef}
                    className="w-full p-3 rounded-xl mb-4 text-base"
                    style={{
                      backgroundColor: currentTheme.background,
                      color: currentTheme.text,
                      borderColor: currentTheme.subtleText + "40",
                      borderWidth: 1,
                      fontSize: 18,
                    }}
                    placeholder="e.g., yourmail@gmail.com"
                    placeholderTextColor={currentTheme.subtleText}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={(text) => setEmail(text.replace(/\s/g, ""))}
                    onFocus={() => handleInputFocus("email")}
                    onLayout={(e) => handleInputLayout("email", e)}
                  />

                  {/* Password label */}
                  <Text
                    className="text-sm font-semibold mb-1"
                    style={{ color: currentTheme.text }}
                  >
                    Password
                  </Text>

                  {/* Password field with toggle */}
                  <View
                    style={{
                      width: "100%",
                      marginBottom: 10,
                      position: "relative",
                    }}
                  >
                    <TextInput
                      ref={passwordInputRef}
                      className="w-full p-3 rounded-xl text-base"
                      style={{
                        backgroundColor: currentTheme.background,
                        color: currentTheme.text,
                        borderColor: currentTheme.subtleText + "40",
                        borderWidth: 1,
                        paddingRight: 48, // space for the icon
                        fontSize: 18,
                      }}
                      placeholder="••••••••"
                      placeholderTextColor={currentTheme.subtleText}
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                      onFocus={() => handleInputFocus("password")}
                      onLayout={(e) => handleInputLayout("password", e)}
                    />

                    <TouchableOpacity
                      onPress={() => setShowPassword((prev) => !prev)}
                      activeOpacity={0.7}
                      style={{
                        position: "absolute",
                        right: 10,
                        top: 5,
                        height: 36,
                        width: 36,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      accessibilityLabel={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      <Ionicons
                        name={showPassword ? "eye" : "eye-off"}
                        size={20}
                        color={currentTheme.subtleText}
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Remember me */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => setRememberMe((prev) => !prev)}
                      activeOpacity={0.7}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: currentTheme.subtleText + "80",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 8,
                        backgroundColor: rememberMe
                          ? currentTheme.primary + "33"
                          : "transparent",
                      }}
                    >
                      {rememberMe && (
                        <Ionicons
                          name="checkmark"
                          size={16}
                          color={currentTheme.primary}
                        />
                      )}
                    </TouchableOpacity>
                    <Text
                      style={{
                        color: currentTheme.text,
                        fontSize: 13,
                      }}
                    >
                      Remember me on this device
                    </Text>
                  </View>

                  {/* Error */}
                  {error ? (
                    <Text className="text-red-500 text-sm mb-4 text-center">
                      {error}
                    </Text>
                  ) : null}

                  {/* Login button */}
                  <TouchableOpacity
                    onPress={handleLogin}
                    activeOpacity={0.8}
                    disabled={loading}
                    className="w-full p-4 rounded-xl items-center justify-center"
                    style={{ backgroundColor: currentTheme.primary }}
                  >
                    {loading ? (
                      <ActivityIndicator
                        color={currentTheme.screenBackground}
                      />
                    ) : (
                      <Text
                        className="text-lg font-bold"
                        style={{ color: currentTheme.screenBackground }}
                      >
                        Login
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* Go to Sign Up */}
                  <View className="flex-row mt-6 justify-center">
                    <Text style={{ color: currentTheme.subtleText }}>
                      Don&apos;t have an account?
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        router.push("/Pages/SignupScreen" as any)
                      }
                      activeOpacity={0.7}
                    >
                      <Text
                        className="font-bold ml-1"
                        style={{ color: currentTheme.primary }}
                      >
                        Sign Up
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Close button */}
                  <TouchableOpacity
                    onPress={() => router.replace("/")}
                    activeOpacity={0.6}
                    className="mt-8 p-3 rounded-full self-center"
                    style={{ backgroundColor: currentTheme.background }}
                  >
                    <Ionicons
                      name="close"
                      size={24}
                      color={currentTheme.subtleText}
                    />
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}
