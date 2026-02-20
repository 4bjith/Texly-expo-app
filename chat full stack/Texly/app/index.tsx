import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

const TypingText = ({ text, delay = 100 }: { text: string; delay?: number }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timeout);
    }
  }, [index, text, delay]);

  return <Text>{displayedText}</Text>;
};

export default function Index() {
  const router = useRouter();
  const { token, isLoading } = useAuth();
  const [loading, setLoading] = useState(false);

  // Animation shared values
  const logoScale = useSharedValue(1);

  useEffect(() => {
    logoScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2000 }),
        withTiming(1, { duration: 2000 })
      ),
      -1,
      true
    );
  }, []);

  const animatedLogoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const redirect = async () => {
    setLoading(true);
    if (token) {
      router.replace("/(tabs)/Home");
    } else {
      router.replace("/(tabs)/ReqOtp");
    }
  };

  // Auto redirect if token exists
  useEffect(() => {
    if (!isLoading && token) {
      router.replace("/(tabs)/Home");
    }
  }, [token, isLoading]);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground
        source={require("../assets/images/bg1.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay} />
        <SafeAreaView style={styles.container}>
          <Animated.View
            entering={FadeInUp.delay(300).duration(800)}
            style={[styles.logoContainer, animatedLogoStyle]}
          >
            <View style={styles.glassCircle}>
              <Image
                source={require("../assets/images/logo.png")}
                style={styles.logo}
              />
            </View>
          </Animated.View>

          <View style={styles.contentContainer}>
            <Animated.View entering={FadeInDown.delay(500).duration(800)}>
              <Text style={styles.welcomeText}>
                Welcome to <Text style={styles.brandText}>
                  <TypingText text="Texly" />
                </Text>
              </Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(800).duration(800)}>
              <Text style={styles.description}>
                Experience the next generation of messaging. Connect, share, and stay close to what matters most with Texly's premium encrypted chat experience.
              </Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(1100).duration(800)} style={styles.buttonWrapper}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={redirect}
                style={styles.button}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? "Initializing..." : "Get Started"}
                </Text>
                <View style={styles.buttonArrow}>
                  <Text style={{ color: '#FFF', fontSize: 20 }}>→</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: width,
    height: height,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.45)", // Semi-transparent dark overlay
  },
  container: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: "space-between",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: height * 0.1,
  },
  glassCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logo: {
    width: 140,
    height: 140,
    resizeMode: "contain",
  },
  contentContainer: {
    marginBottom: 60,
  },
  welcomeText: {
    fontSize: 34,
    fontWeight: "300",
    color: "#FFFFFF",
    textAlign: "left",
    letterSpacing: 0.5,
  },
  brandText: {
    fontWeight: "bold",
    color: "#00F2FE", // Premium cyan color
  },
  description: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.75)",
    lineHeight: 26,
    marginTop: 20,
    textAlign: "left",
    fontWeight: "400",
  },
  buttonWrapper: {
    marginTop: 40,
  },
  button: {
    backgroundColor: "#00F2FE",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingLeft: 35,
    paddingRight: 10,
    borderRadius: 40,
    shadowColor: "#00F2FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 12,
  },
  buttonText: {
    color: "#000000",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  buttonArrow: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
});