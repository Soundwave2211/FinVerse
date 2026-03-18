import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppPreferences } from "@/lib/preferences";
import {
  addUser,
  getCurrentUser,
  getLeaderboard,
  getUserStats,
  signOut,
  validateUser,
  type LeaderboardEntry,
} from "@/lib/users";

type AuthMode = "signin" | "create";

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

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function getRankBadge(rank: number): string {
  if (rank === 1) {
    return "1st";
  }

  if (rank === 2) {
    return "2nd";
  }

  if (rank === 3) {
    return "3rd";
  }

  return "Rank";
}

export default function Profile() {
  const router = useRouter();
  const {
    colors,
    commonStyles,
    themeId,
    setThemeId,
    languageCode,
    setLanguageCode,
    themeOptions,
    supportedLanguages,
    t,
  } = useAppPreferences();

  const styles = useMemo(() => createStyles(colors), [colors]);

  const [mode, setMode] = useState<AuthMode>("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myStats, setMyStats] = useState<LeaderboardEntry | null>(null);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [languageSearch, setLanguageSearch] = useState("");

  const loadProfileData = useCallback(async () => {
    const activeUser = await getCurrentUser();
    setCurrentUser(activeUser);

    const board = await getLeaderboard(20);
    setLeaderboard(board);

    if (!activeUser) {
      setMyStats(null);
      return;
    }

    const stats = await getUserStats(activeUser);
    setMyStats(stats);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      setIsLoading(true);

      loadProfileData()
        .catch(() => {
          if (mounted) {
            setIsError(true);
            setMessage("Could not load profile data. Pull to refresh.");
          }
        })
        .finally(() => {
          if (mounted) {
            setIsLoading(false);
          }
        });

      return () => {
        mounted = false;
      };
    }, [loadProfileData]),
  );

  const canSubmit = useMemo(() => {
    const normalizedUsername = username.trim();
    const normalizedPassword = password.trim();

    if (mode === "signin") {
      return normalizedUsername.length > 0 && normalizedPassword.length > 0;
    }

    return normalizedUsername.length >= 3 && normalizedPassword.length >= 4;
  }, [mode, password, username]);

  const filteredLanguages = useMemo(() => {
    const term = languageSearch.trim().toLowerCase();
    if (!term) {
      return supportedLanguages;
    }

    return supportedLanguages.filter(
      (item) => item.name.toLowerCase().includes(term) || item.code.toLowerCase().includes(term),
    );
  }, [languageSearch, supportedLanguages]);

  const activeLanguageLabel =
    supportedLanguages.find((item) => item.code === languageCode)?.name ?? languageCode;

  const activeThemeLabel = themeOptions.find((item) => item.id === themeId)?.label ?? themeId;

  const handleSubmit = async () => {
    if (isSubmitting || !canSubmit) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "create") {
        const result = await addUser(username, password);
        setIsError(!result.ok);
        setMessage(result.message);

        if (result.ok) {
          const normalizedUsername = username.trim().toLowerCase();
          setCurrentUser(normalizedUsername);
          setPassword("");
          await loadProfileData();
          router.replace("/home");
        }
        return;
      }

      const isValid = await validateUser(username, password);
      if (!isValid) {
        setIsError(true);
        setMessage("Invalid username or password.");
        return;
      }

      setIsError(false);
      setMessage("Signed in successfully.");
      setCurrentUser(username.trim().toLowerCase());
      setPassword("");
      await loadProfileData();
      router.replace("/home");
    } catch {
      setIsError(true);
      setMessage("Something went wrong with storage. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setCurrentUser(null);
      setMyStats(null);
      setUsername("");
      setPassword("");
      setIsError(false);
      setMessage("Signed out.");
      await loadProfileData();
    } catch {
      setIsError(true);
      setMessage("Could not sign out right now.");
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadProfileData();
    } catch {
      setIsError(true);
      setMessage("Could not refresh right now.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const topLeaderboard = leaderboard.slice(0, 10);
  const activeUsername = currentUser?.toLowerCase() ?? "";
  const isUserInTopList = topLeaderboard.some((entry) => entry.username === activeUsername);

  return (
    <>
      <ScrollView
        style={commonStyles.screen}
        contentContainerStyle={commonStyles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
      >
        <View style={commonStyles.heroCard}>
          <View style={commonStyles.badge}>
            <Text style={commonStyles.badgeText}>Global Leaderboard</Text>
          </View>
          <Text style={commonStyles.title}>{t("profile.title")}</Text>
          <Text style={commonStyles.subtitle}>
            Compete by total study hours. Complete chapters and games to climb the ranks.
          </Text>
        </View>

        <View style={commonStyles.card}>
          <Text style={commonStyles.sectionTitle}>Preferences</Text>
          <View style={styles.prefRow}>
            <View style={styles.prefTextWrap}>
              <Text style={styles.prefLabel}>{t("profile.theme")}</Text>
              <Text style={styles.prefValue}>{activeThemeLabel}</Text>
            </View>
            <TouchableOpacity style={commonStyles.outlineButton} onPress={() => setShowThemeModal(true)}>
              <Text style={commonStyles.outlineButtonText}>Change</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.prefRow}>
            <View style={styles.prefTextWrap}>
              <Text style={styles.prefLabel}>{t("profile.language")}</Text>
              <Text style={styles.prefValue}>{activeLanguageLabel}</Text>
              <Text style={styles.disclaimer}>{t("profile.translationDisclaimer")}</Text>
            </View>
            <TouchableOpacity style={commonStyles.outlineButton} onPress={() => setShowLanguageModal(true)}>
              <Text style={commonStyles.outlineButtonText}>Change</Text>
            </TouchableOpacity>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={colors.accent} />
            <Text style={commonStyles.cardText}>Loading profile...</Text>
          </View>
        ) : null}

        {currentUser && myStats ? (
          <View style={[commonStyles.card, styles.sessionCard]}>
            <View style={styles.initialCircle}>
              <Text style={styles.initialText}>{currentUser.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View style={styles.sessionBody}>
              <Text style={commonStyles.sectionTitle}>{currentUser}</Text>
              <Text style={commonStyles.cardText}>
                Rank #{myStats.rank} • {myStats.studyHours}h • Chapters {myStats.chaptersCompleted} • Games {myStats.gamesPlayed}
              </Text>
              <Text style={styles.sessionHint}>Last active: {formatLastActive(myStats.lastActiveAt)}</Text>
            </View>
            <View style={styles.sessionActions}>
              <TouchableOpacity style={commonStyles.button} onPress={() => router.push("/learning")}>
                <Text style={commonStyles.buttonText}>Continue</Text>
              </TouchableOpacity>
              <TouchableOpacity style={commonStyles.outlineButton} onPress={handleSignOut}>
                <Text style={commonStyles.outlineButtonText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {!currentUser ? (
          <View style={commonStyles.card}>
            <Text style={commonStyles.sectionTitle}>Account Access</Text>
            <View style={styles.modeRow}>
              <Pressable
                onPress={() => setMode("signin")}
                style={[styles.modePill, mode === "signin" ? styles.modePillActive : null]}
              >
                <Text style={[styles.modePillText, mode === "signin" ? styles.modePillTextActive : null]}>
                  Sign In
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setMode("create")}
                style={[styles.modePill, mode === "create" ? styles.modePillActive : null]}
              >
                <Text style={[styles.modePillText, mode === "create" ? styles.modePillTextActive : null]}>
                  Create Account
                </Text>
              </Pressable>
            </View>

            <TextInput
              placeholder="Username"
              placeholderTextColor="#6b8aa8"
              autoCapitalize="none"
              style={commonStyles.input}
              value={username}
              onChangeText={setUsername}
            />

            <TextInput
              placeholder="Password"
              placeholderTextColor="#6b8aa8"
              secureTextEntry
              style={commonStyles.input}
              value={password}
              onChangeText={setPassword}
            />

            <Text style={styles.helper}>
              {mode === "signin"
                ? "Enter your username and password."
                : "Username min 3 chars, password min 4 chars."}
            </Text>

            <TouchableOpacity
              style={[commonStyles.button, !canSubmit || isSubmitting ? commonStyles.buttonDisabled : null]}
              onPress={handleSubmit}
              disabled={!canSubmit || isSubmitting}
            >
              <Text style={commonStyles.buttonText}>
                {isSubmitting ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {message ? (
          <Text style={isError ? commonStyles.helperText : commonStyles.successText}>{message}</Text>
        ) : null}

        <View style={commonStyles.card}>
          <View style={commonStyles.rowBetween}>
            <Text style={commonStyles.sectionTitle}>Leaderboard</Text>
            <Text style={styles.leaderboardMeta}>{leaderboard.length} total accounts</Text>
          </View>

          {leaderboard.length === 0 ? (
            <Text style={commonStyles.cardText}>No profiles yet. Create one and start the competition.</Text>
          ) : (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.headerText, styles.headerRank]}>Rank</Text>
                <Text style={[styles.headerText, styles.headerUser]}>User</Text>
                <Text style={[styles.headerText, styles.headerHours]}>Hours</Text>
              </View>

              {topLeaderboard.map((entry) => {
                const isCurrent = entry.username === activeUsername;

                return (
                  <View key={entry.username} style={[styles.leaderRow, isCurrent ? styles.leaderRowActive : null]}>
                    <Text style={styles.rankCell}>{getRankBadge(entry.rank)} {entry.rank}</Text>
                    <View style={styles.userCellWrap}>
                      <Text style={styles.userCell}>{entry.username}</Text>
                      <Text style={styles.userSubCell}>
                        Ch {entry.chaptersCompleted} • G {entry.gamesPlayed} • {formatLastActive(entry.lastActiveAt)}
                      </Text>
                    </View>
                    <Text style={styles.hoursCell}>{entry.studyHours}h</Text>
                  </View>
                );
              })}

              {myStats && !isUserInTopList ? (
                <View style={[styles.leaderRow, styles.leaderRowActive, styles.myRankRow]}>
                  <Text style={styles.rankCell}># {myStats.rank}</Text>
                  <View style={styles.userCellWrap}>
                    <Text style={styles.userCell}>{myStats.username}</Text>
                    <Text style={styles.userSubCell}>Your current rank</Text>
                  </View>
                  <Text style={styles.hoursCell}>{myStats.studyHours}h</Text>
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>

      <Modal visible={showThemeModal} transparent animationType="fade" onRequestClose={() => setShowThemeModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowThemeModal(false)}>
          <View style={[commonStyles.card, styles.modalCard]}>
            <Text style={commonStyles.sectionTitle}>{t("profile.theme")}</Text>
            {themeOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[styles.optionRow, option.id === themeId ? styles.optionRowActive : null]}
                onPress={() => {
                  void setThemeId(option.id);
                  setShowThemeModal(false);
                }}
              >
                <Text style={styles.optionText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showLanguageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowLanguageModal(false)}>
          <View style={[commonStyles.card, styles.modalCard, styles.languageModalCard]}>
            <Text style={commonStyles.sectionTitle}>{t("profile.language")}</Text>
            <TextInput
              placeholder="Search language"
              placeholderTextColor="#6b8aa8"
              value={languageSearch}
              onChangeText={setLanguageSearch}
              style={commonStyles.input}
              autoCapitalize="none"
            />
            <Text style={styles.disclaimer}>{t("profile.translationDisclaimer")}</Text>

            <ScrollView style={styles.languageList}>
              {filteredLanguages.map((item) => (
                <TouchableOpacity
                  key={item.code}
                  style={[styles.optionRow, item.code === languageCode ? styles.optionRowActive : null]}
                  onPress={() => {
                    void setLanguageCode(item.code);
                    setShowLanguageModal(false);
                    setLanguageSearch("");
                  }}
                >
                  <Text style={styles.optionText}>{item.name} ({item.code})</Text>
                </TouchableOpacity>
              ))}
              {filteredLanguages.length === 0 ? (
                <Text style={commonStyles.cardText}>No language match found.</Text>
              ) : null}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

function createStyles(colors: {
  border: string;
  surfaceSoft: string;
  accent: string;
  text: string;
  textMuted: string;
}) {
  return StyleSheet.create({
    loadingCard: {
      paddingVertical: 20,
      gap: 8,
      alignItems: "center",
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSoft,
    },
    prefRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      paddingVertical: 4,
    },
    prefTextWrap: {
      flex: 1,
      gap: 2,
    },
    prefLabel: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "700",
    },
    prefValue: {
      color: colors.textMuted,
      fontSize: 14,
    },
    disclaimer: {
      color: colors.textMuted,
      fontSize: 12,
    },
    sessionCard: {
      gap: 12,
    },
    initialCircle: {
      width: 48,
      height: 48,
      borderRadius: 999,
      backgroundColor: "rgba(45, 212, 191, 0.22)",
      borderWidth: 1,
      borderColor: "rgba(45, 212, 191, 0.4)",
      alignItems: "center",
      justifyContent: "center",
    },
    initialText: {
      color: colors.accent,
      fontWeight: "800",
      fontSize: 20,
    },
    sessionBody: {
      gap: 2,
    },
    sessionHint: {
      color: colors.textMuted,
      fontSize: 13,
    },
    sessionActions: {
      gap: 10,
    },
    modeRow: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 4,
    },
    modePill: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: "rgba(3, 17, 31, 0.5)",
      paddingVertical: 10,
      paddingHorizontal: 12,
      alignItems: "center",
    },
    modePillActive: {
      borderColor: colors.accent,
      backgroundColor: "rgba(45, 212, 191, 0.15)",
    },
    modePillText: {
      color: colors.textMuted,
      fontWeight: "600",
    },
    modePillTextActive: {
      color: colors.accent,
    },
    helper: {
      color: colors.textMuted,
      fontSize: 12,
    },
    leaderboardMeta: {
      color: colors.textMuted,
      fontSize: 12,
    },
    tableHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: 6,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      textTransform: "uppercase",
    },
    headerRank: {
      width: 72,
    },
    headerUser: {
      flex: 1,
    },
    headerHours: {
      width: 64,
      textAlign: "right",
    },
    leaderRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: "rgba(31, 70, 103, 0.35)",
    },
    leaderRowActive: {
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "rgba(45, 212, 191, 0.4)",
      paddingHorizontal: 8,
      backgroundColor: "rgba(45, 212, 191, 0.08)",
    },
    myRankRow: {
      marginTop: 8,
      borderBottomWidth: 0,
    },
    rankCell: {
      width: 72,
      color: colors.text,
      fontWeight: "700",
      fontSize: 13,
    },
    userCellWrap: {
      flex: 1,
      gap: 2,
    },
    userCell: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
    },
    userSubCell: {
      color: colors.textMuted,
      fontSize: 12,
    },
    hoursCell: {
      width: 64,
      textAlign: "right",
      color: colors.accent,
      fontSize: 14,
      fontWeight: "700",
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(3, 17, 31, 0.6)",
      justifyContent: "center",
      paddingHorizontal: 20,
    },
    modalCard: {
      maxHeight: "80%",
      gap: 10,
    },
    languageModalCard: {
      maxHeight: "86%",
    },
    optionRow: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: "rgba(3, 17, 31, 0.35)",
    },
    optionRowActive: {
      borderColor: colors.accent,
      backgroundColor: "rgba(45, 212, 191, 0.14)",
    },
    optionText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
    },
    languageList: {
      maxHeight: 320,
    },
  });
}
