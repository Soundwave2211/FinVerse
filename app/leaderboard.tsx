import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useAppPreferences } from "@/lib/preferences";
import { getCurrentUser, getLeaderboard, getUserStats, type LeaderboardEntry } from "@/lib/users";

function formatLastActive(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const diffMs = Date.now() - timestamp;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours <= 0) {
    return "Active now";
  }

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  return `${Math.floor(diffHours / 24)}d ago`;
}

export default function LeaderboardScreen() {
  const router = useRouter();
  const { colors, commonStyles } = useAppPreferences();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myStats, setMyStats] = useState<LeaderboardEntry | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [board, currentUser] = await Promise.all([getLeaderboard(20), getCurrentUser()]);
    setEntries(board);

    if (!currentUser) {
      setMyStats(null);
      return;
    }

    setMyStats(await getUserStats(currentUser));
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadData();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <ScrollView
      style={commonStyles.screen}
      contentContainerStyle={commonStyles.content}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
      }
    >
      <View style={commonStyles.heroCard}>
        <View style={commonStyles.badge}>
          <Text style={commonStyles.badgeText}>Leaderboard</Text>
        </View>
        <Text style={commonStyles.title}>Top Learners</Text>
        <Text style={commonStyles.subtitle}>
          Study chapters, finish games, and climb the board by total study hours.
        </Text>
      </View>

      {myStats ? (
        <View style={[commonStyles.card, styles.myCard]}>
          <Text style={commonStyles.sectionTitle}>Your Position</Text>
          <Text style={commonStyles.cardText}>
            Rank #{myStats.rank} • {myStats.studyHours}h • Chapters {myStats.chaptersCompleted} • Games{" "}
            {myStats.gamesPlayed}
          </Text>
          <Text style={styles.subtle}>Last active: {formatLastActive(myStats.lastActiveAt)}</Text>
        </View>
      ) : null}

      <View style={commonStyles.card}>
        <Text style={commonStyles.sectionTitle}>Rankings</Text>
        {entries.length === 0 ? (
          <Text style={commonStyles.cardText}>No leaderboard data yet. Sign in and start learning.</Text>
        ) : (
          entries.map((entry) => (
            <View key={entry.username} style={styles.row}>
              <Text style={styles.rank}>#{entry.rank}</Text>
              <View style={styles.userBlock}>
                <Text style={styles.user}>{entry.username}</Text>
                <Text style={styles.subtle}>
                  {entry.studyHours}h • Chapters {entry.chaptersCompleted} • Games {entry.gamesPlayed}
                </Text>
              </View>
              <Text style={styles.subtle}>{formatLastActive(entry.lastActiveAt)}</Text>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity style={commonStyles.outlineButton} onPress={() => router.push("/profile")}>
        <Text style={commonStyles.outlineButtonText}>Open Profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function createStyles(colors: {
  accent: string;
  border: string;
  surfaceSoft: string;
  text: string;
  textMuted: string;
}) {
  return StyleSheet.create({
    myCard: {
      gap: 6,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rank: {
      width: 40,
      color: colors.accent,
      fontSize: 16,
      fontWeight: "800",
    },
    userBlock: {
      flex: 1,
      gap: 2,
    },
    user: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "700",
    },
    subtle: {
      color: colors.textMuted,
      fontSize: 12,
    },
  });
}
