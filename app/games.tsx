import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { games, getRelatedChapterForGame } from "@/lib/content";
import { getDifficultyTone } from "@/lib/game-difficulty";
import { useAppPreferences } from "@/lib/preferences";

export default function Games() {
  const router = useRouter();
  const { commonStyles, t } = useAppPreferences();
  const cardsAnim = useRef(games.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.parallel(
      cardsAnim.map((value, index) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 500,
          delay: index * 120,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [cardsAnim]);

  return (
    <ScrollView style={commonStyles.screen} contentContainerStyle={commonStyles.content}>
      <View style={commonStyles.heroCard}>
        <View style={commonStyles.badge}>
          <Text style={commonStyles.badgeText}>{games.length} Games</Text>
        </View>
        <Text style={commonStyles.title}>{t("games.title")}</Text>
        <Text style={commonStyles.subtitle}>
          Every game is mapped to a chapter, so you can learn a concept then apply it.
        </Text>
      </View>

      {games.map((game, index) => {
        const relatedChapter = getRelatedChapterForGame(game.id);
        const tone = getDifficultyTone(game.difficulty);

        return (
          <Animated.View
            key={game.id}
            style={{
              opacity: cardsAnim[index],
              transform: [
                {
                  scale: cardsAnim[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.95, 1],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity style={commonStyles.card} onPress={() => router.push(game.href)}>
              <Text style={commonStyles.cardTitle}>{game.title}</Text>
              <Text style={commonStyles.cardText}>{game.summary}</Text>
              <View style={commonStyles.metaRow}>
                <View
                  style={[
                    commonStyles.metaPill,
                    { backgroundColor: tone.backgroundColor, borderColor: tone.borderColor },
                  ]}
                >
                  <Text style={[commonStyles.metaPillText, { color: tone.textColor }]}>
                    {game.difficulty}
                  </Text>
                </View>
                <View style={commonStyles.metaPill}>
                  <Text style={commonStyles.metaPillText}>{game.estimatedMinutes} min</Text>
                </View>
              </View>
              {relatedChapter ? (
                <Text style={commonStyles.listItem}>Related Chapter: {relatedChapter.title}</Text>
              ) : null}
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}
