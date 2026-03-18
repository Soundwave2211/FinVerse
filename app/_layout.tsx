import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter, useSegments } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { games } from "@/lib/content";
import { AppPreferencesProvider, useAppPreferences } from "@/lib/preferences";
import { getCurrentUser } from "@/lib/users";

export const unstable_settings = {
  initialRouteName: "index",
};

const hiddenStaticChapterIds = Array.from({ length: 12 }, (_, index) => index + 1);
const hiddenStaticGameIds = Array.from({ length: 6 }, (_, index) => index + 1);

function AppTabs() {
  const router = useRouter();
  const segments = useSegments();
  const { colors, t } = useAppPreferences();
  const [currentUser, setCurrentUser] = useState<string | null | undefined>(undefined);

  const segmentKey = useMemo(() => segments.join("/"), [segments]);

  useEffect(() => {
    let mounted = true;

    getCurrentUser().then((username) => {
      if (mounted) {
        setCurrentUser(username);
      }
    });

    return () => {
      mounted = false;
    };
  }, [segmentKey]);

  useEffect(() => {
    if (currentUser === undefined) {
      return;
    }

    const firstSegment = segments[0];
    const isPublicRoute =
      firstSegment === "profile" || firstSegment === "leaderboard" || firstSegment === undefined;

    if (!currentUser && !isPublicRoute) {
      router.replace("/profile");
    }
  }, [currentUser, router, segments]);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700" },
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen
        name="home"
        options={{
          title: t("tab.home"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="learning"
        options={{
          title: t("tab.learning"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "school" : "school-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: t("tab.games"),
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "game-controller" : "game-controller-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="leaderboard" options={{ href: null }} />
      <Tabs.Screen name="chapter/[id]" options={{ href: null, title: "Chapter" }} />
      <Tabs.Screen name="game/[id]" options={{ href: null, title: "Game" }} />
      {hiddenStaticChapterIds.map((id) => (
        <Tabs.Screen
          key={`chapter-${id}`}
          name={`chapter/${id}`}
          options={{ href: null, title: `Chapter ${id}` }}
        />
      ))}
      {hiddenStaticGameIds.map((id) => (
        <Tabs.Screen
          key={`game-${id}`}
          name={`game/${id}`}
          options={{ href: null, title: games.find((game) => game.id === id)?.title ?? `Game ${id}` }}
        />
      ))}
    </Tabs>
  );
}

export default function Layout() {
  return (
    <AppPreferencesProvider>
      <AppTabs />
    </AppPreferencesProvider>
  );
}
