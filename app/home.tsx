import { useAppPreferences } from "@/lib/preferences";
import { chapters, games } from "@/lib/content";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Home() {
  const router = useRouter();
  const { colors, commonStyles, t } = useAppPreferences();
  const heroAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const sweepAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(140, [
      Animated.timing(heroAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(ctaAnim, {
        toValue: 1,
        damping: 10,
        stiffness: 110,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1250,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1250,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(sweepAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(sweepAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.delay(1500),
      ]),
    ).start();
  }, [ctaAnim, floatAnim, heroAnim, pulseAnim, sweepAnim]);

  return (
    <View style={commonStyles.screen}>
      <View style={styles.orbTop} />
      <View style={styles.orbBottom} />

      <View style={commonStyles.content}>
        <Animated.View
          style={[
            commonStyles.heroCard,
            {
              opacity: heroAnim,
              transform: [
                {
                  translateY: heroAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [24, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={commonStyles.badge}>
            <Text style={commonStyles.badgeText}>{t("home.badge")}</Text>
          </View>
          <Text style={commonStyles.title}>{t("home.title")}</Text>
          <Text style={commonStyles.subtitle}>
            Financial literacy for underprivileged girls under 18 from
            low-income families. It helps with budgeting, saving, borrowing,
            and financial confidence.
          </Text>
          <View style={styles.heroStats}>
            <View style={styles.statChip}>
              <Text style={styles.statChipText}>{chapters.length} chapters</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipText}>{games.length} games</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipText}>Leaderboard</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          style={{
            opacity: ctaAnim,
            transform: [
              {
                scale: ctaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.92, 1],
                }),
              },
              {
                translateY: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -5],
                }),
              },
            ],
          }}
        >
          <View style={styles.ctaWrap}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.ctaPulse,
                {
                  borderColor: colors.accent,
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.35, 0.1],
                  }),
                  transform: [
                    {
                      scale: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.1],
                      }),
                    },
                  ],
                },
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.ctaSweep,
                {
                  opacity: sweepAnim.interpolate({
                    inputRange: [0, 0.15, 0.85, 1],
                    outputRange: [0, 0.35, 0.2, 0],
                  }),
                  transform: [
                    {
                      translateX: sweepAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-220, 220],
                      }),
                    },
                    { rotate: "-12deg" },
                  ],
                },
              ]}
            />
            <TouchableOpacity
              style={[
                commonStyles.button,
                styles.ctaButton,
                { shadowColor: colors.accent },
              ]}
              onPress={() => router.push("/learning")}
            >
              <Text style={commonStyles.buttonText}>{t("home.start")}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[commonStyles.outlineButton, { marginTop: 10 }]}
            onPress={() => router.push("/leaderboard")}
          >
            <Text style={commonStyles.outlineButtonText}>View Leaderboard</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[commonStyles.outlineButton, { marginTop: 10 }]}
            onPress={() => router.push("/profile")}
          >
            <Text style={commonStyles.outlineButtonText}>
              {t("home.profile")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  orbTop: {
    position: "absolute",
    top: -90,
    right: -70,
    width: 250,
    height: 250,
    borderRadius: 999,
    backgroundColor: "rgba(45, 212, 191, 0.2)",
  },
  orbBottom: {
    position: "absolute",
    bottom: -120,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: "rgba(251, 113, 133, 0.16)",
  },
  ctaWrap: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 14,
  },
  ctaPulse: {
    position: "absolute",
    top: 2,
    left: 2,
    right: 2,
    bottom: 2,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  ctaSweep: {
    position: "absolute",
    top: -12,
    bottom: -12,
    width: 72,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 24,
  },
  ctaButton: {
    borderRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  heroStats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  statChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  statChipText: {
    color: "#d9f7ff",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
