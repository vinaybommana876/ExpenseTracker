// ---------------------------------------------------------------------------
// File: SignupScreen.tsx
// Updated with: email validation (only @gmail.com), redirect to Login on success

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
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { useAuth } from "../../hooks/useAuth";
import { LinearGradient } from "expo-linear-gradient";

const screenHeight = Dimensions.get("window").height;
const SHEET_HEIGHT_RATIO = 0.57; // sheet covers ~57% of screen

export default function SignupScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { signup } = useAuth();
  const currentTheme = isDark ? Colors.dark : Colors.light;

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // password visibility toggle
  const [showPassword, setShowPassword] = useState(false);

  // Animation for bottom sheet (slide in)
  const slideAnim = useRef(
    new Animated.Value(screenHeight * SHEET_HEIGHT_RATIO),
  ).current;

  // top translate animation that will move the entire screen up by keyboard height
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

  // helper: validate email and allow only @gmail.com
  const validateEmail = (value: string) => {
    const trimmed = value.trim().toLowerCase();

    if (!trimmed) {
      return "Please enter your email address.";
    }

    // basic email format check
    const basicEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!basicEmailRegex.test(trimmed)) {
      return "Please enter a valid email address.";
    }

    // only gmail allowed
    if (!trimmed.endsWith("@gmail.com")) {
      return "Only @gmail.com email addresses are allowed.";
    }

    return "";
  };

  const handleSignup = async () => {
    Keyboard.dismiss();
    setError("");

    const trimmedName = name.trim();
    const trimmedPassword = password.trim();

    // validate name
    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    // validate email
    const emailValidationError = validateEmail(email);
    if (emailValidationError) {
      setError(emailValidationError);
      return;
    }

    // validate password (customize as needed)
    if (!trimmedPassword) {
      setError("Please enter a password.");
      return;
    }

    setLoading(true);
    try {
      // signup(email, password, name) – based on your hook signature
      await signup(email.trim(), trimmedPassword, trimmedName);

      // redirect to Login after successful signup
      // in handleSignup after await signup(...)
      router.replace({
        pathname: "/Pages/LoginScreen",
        params: { email: email.trim() },
      } as any);
    } catch (e: any) {
      console.error("Sign Up Failed:", e?.message);
      setError(e?.message || "Sign up failed. Try a different email.");
    } finally {
      setLoading(false);
    }
  };

  const glassSheetStyle = {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    backgroundColor: isDark
      ? currentTheme.glassCard.baseBg + "50"
      : currentTheme.glassCard.baseBg + "C0",
    borderColor: currentTheme.glassCard.baseBg + "40",
    borderWidth: 1,
  };

  const splitExpensesImageSource = require("../../assets/images/BannerExpenses.png");

  // keyboard offset: tweak if necessary (iOS needs padding)
  const keyboardVerticalOffset = Platform.OS === "ios" ? 80 : 0;

  return (
    // overflow hidden so the top image is clipped when we translate up
    <View style={{ flex: 1, overflow: "hidden" }}>
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Wrap entire screen in Animated.View that moves up when keyboard opens */}
      <Animated.View
        style={{ flex: 1, transform: [{ translateY: topTranslate }] }}
      >
        <SafeAreaView style={{ flex: 1 }}>
          {/* Top content (image/title) */}
          <View style={{ flex: 1 }}>
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                paddingTop: 40,
                paddingBottom: 16,
              }}
            >
              <Image
                source={splitExpensesImageSource}
                style={{ width: 280, height: 200, borderRadius: 12 }}
                resizeMode="contain"
              />
              <Text
                style={{
                  fontSize: 34,
                  fontWeight: "800",
                  marginTop: 12,
                  color: currentTheme.primary,
                }}
              >
                Join-Us
              </Text>
            </View>

            {/* Animated bottom sheet with keyboard handling */}
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              keyboardVerticalOffset={keyboardVerticalOffset}
            >
              <Animated.View
                style={{
                  height: screenHeight * SHEET_HEIGHT_RATIO,
                  width: "100%",
                  transform: [{ translateY: slideAnim }],
                }}
              >
                {/* ScrollView so inputs can be scrolled into view when keyboard opens */}
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ flexGrow: 1 }}
                >
                  <View
                    style={[
                      {
                        flex: 1,
                        paddingHorizontal: 24,
                        paddingTop: 20,
                        paddingBottom: 28,
                      },
                      glassSheetStyle,
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "700",
                        marginBottom: 16,
                        textAlign: "center",
                        color: currentTheme.text,
                      }}
                    >
                      Create Account
                    </Text>

                    {/* Name */}
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        marginBottom: 6,
                        color: currentTheme.text,
                      }}
                    >
                      Name
                    </Text>
                    <TextInput
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 14,
                        marginBottom: 12,
                        backgroundColor: currentTheme.background,
                        color: currentTheme.text,
                        borderColor: currentTheme.subtleText + "40",
                        borderWidth: 1,
                        fontSize: 18,
                      }}
                      placeholder="Jane"
                      placeholderTextColor={currentTheme.subtleText}
                      autoCapitalize="words"
                      value={name}
                      onChangeText={setName}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        Keyboard.dismiss();
                      }}
                    />

                    {/* Email */}
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        marginBottom: 6,
                        color: currentTheme.text,
                      }}
                    >
                      Email
                    </Text>
                    <TextInput
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 14,
                        marginBottom: 12,
                        backgroundColor: currentTheme.background,
                        color: currentTheme.text,
                        borderColor: currentTheme.subtleText + "40",
                        borderWidth: 1,
                        fontSize: 18,
                      }}
                      placeholder="newuser@gmail.com"
                      placeholderTextColor={currentTheme.subtleText}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      // prevent spaces in email
                      onChangeText={(text) => setEmail(text.replace(/\s/g, ""))}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        Keyboard.dismiss();
                      }}
                    />

                    {/* Password */}
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        marginBottom: 6,
                        color: currentTheme.text,
                      }}
                    >
                      Password
                    </Text>

                    {/* Password field with toggle */}
                    <View
                      style={{
                        width: "100%",
                        marginBottom: 12,
                        position: "relative",
                      }}
                    >
                      <TextInput
                        style={{
                          width: "100%",
                          padding: 12,
                          borderRadius: 14,
                          marginBottom: 0,
                          backgroundColor: currentTheme.background,
                          color: currentTheme.text,
                          borderColor: currentTheme.subtleText + "40",
                          borderWidth: 1,
                          paddingRight: 48, // room for icon
                          fontSize: 18,
                        }}
                        placeholder="••••••••"
                        placeholderTextColor={currentTheme.subtleText}
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                        returnKeyType="done"
                        onSubmitEditing={handleSignup}
                      />

                      <TouchableOpacity
                        onPress={() => setShowPassword((prev) => !prev)}
                        activeOpacity={0.7}
                        style={{
                          position: "absolute",
                          right: 12,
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

                    {/* Error */}
                    {error ? (
                      <Text
                        style={{
                          color: "#ff4d4f",
                          fontSize: 13,
                          marginBottom: 12,
                          textAlign: "center",
                        }}
                      >
                        {error}
                      </Text>
                    ) : null}

                    {/* Signup Button */}
                    <TouchableOpacity
                      onPress={handleSignup}
                      activeOpacity={0.85}
                      disabled={loading}
                      style={{
                        width: "100%",
                        padding: 14,
                        borderRadius: 14,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: currentTheme.primary,
                        marginBottom: 10,
                      }}
                    >
                      {loading ? (
                        <ActivityIndicator
                          color={currentTheme.screenBackground}
                        />
                      ) : (
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "700",
                            color: currentTheme.screenBackground,
                          }}
                        >
                          Sign Up
                        </Text>
                      )}
                    </TouchableOpacity>

                    {/* Footer links */}
                    <View
                      style={{
                        flexDirection: "row",
                        marginTop: 8,
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ color: currentTheme.subtleText }}>
                        Already have an account?{" "}
                      </Text>
                      <TouchableOpacity
                        onPress={() => router.push("/Pages/LoginScreen" as any)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={{
                            fontWeight: "700",
                            marginLeft: 6,
                            color: currentTheme.primary,
                          }}
                        >
                          Login
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Close */}
                    <TouchableOpacity
                      onPress={() => router.replace("/")}
                      activeOpacity={0.7}
                      style={{
                        marginTop: 18,
                        padding: 10,
                        borderRadius: 999,
                        alignSelf: "center",
                        backgroundColor: currentTheme.background,
                      }}
                    >
                      <Ionicons
                        name="close"
                        size={22}
                        color={currentTheme.subtleText}
                      />
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </Animated.View>
            </KeyboardAvoidingView>
          </View>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}
