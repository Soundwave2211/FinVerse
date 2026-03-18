import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { chapters, getRelatedGameForChapter } from "@/lib/content";
import { useAppPreferences } from "@/lib/preferences";

export default function Learning() {
  const router = useRouter();
  const { commonStyles, t } = useAppPreferences();
  const listAnim = useRef(chapters.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const animations = listAnim.map((value, index) =>
      Animated.timing(value, {
        toValue: 1,
        duration: 450,
        delay: index * 70,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    Animated.stagger(40, animations).start();
  }, [listAnim]);

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <View style={commonStyles.heroCard}>
        <View style={commonStyles.badge}>
          <Text style={commonStyles.badgeText}>{chapters.length} Chapters</Text>
        </View>
        <Text style={commonStyles.title}>{t("learning.title")}</Text>
        <Text style={commonStyles.subtitle}>
          Build skills in sequence. Every chapter links to a matching game for practice.
        </Text>
      </View>

      {chapters.map((chapter, index) => {
        const relatedGame = getRelatedGameForChapter(chapter.id);

        return (
          <Animated.View
            key={chapter.id}
            style={{
              opacity: listAnim[index],
              transform: [
                {
                  translateY: listAnim[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity style={commonStyles.card} onPress={() => router.push(chapter.href)}>
              <Text style={commonStyles.cardTitle}>Chapter {chapter.id}: {chapter.title}</Text>
              <Text style={commonStyles.cardText}>{chapter.summary}</Text>
              {relatedGame ? (
                <Text style={commonStyles.listItem}>Practice Link: {relatedGame.title}</Text>
              ) : null}
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}
