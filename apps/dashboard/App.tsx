import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { tokens } from "shared";

// Screens
import { HomeScreen } from "./src/screens/HomeScreen";
import { OrdersScreen } from "./src/screens/OrdersScreen";
import { CRMScreen } from "./src/screens/CRMScreen";
import { MenuScreen } from "./src/screens/MenuScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { DesignSystemScreen } from "./src/screens/DesignSystemScreen";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

type ScreenKey = "Home" | "Orders" | "CRM" | "Menu" | "Settings" | "Design System";

const sidebarItems: Array<{ label: ScreenKey; icon: string }> = [
  { label: "Home", icon: "📊" },
  { label: "Orders", icon: "🎟️" },
  { label: "CRM", icon: "👥" },
  { label: "Menu", icon: "🍽️" },
  { label: "Settings", icon: "⚙️" },
  { label: "Design System", icon: "🎨" },
];

function MainDashboard() {
  const [activeScreen, setActiveScreen] = useState<ScreenKey>("Home");

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case "Home":
        return <HomeScreen />;
      case "Orders":
        return <OrdersScreen />;
      case "CRM":
        return <CRMScreen />;
      case "Menu":
        return <MenuScreen />;
      case "Settings":
        return <SettingsScreen />;
      case "Design System":
        return <DesignSystemScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <View style={styles.appContainer}>
      {/* Sidebar navigation */}
      <View style={styles.sidebar}>
        <View style={styles.logoSection}>
          <Text style={styles.logoText}>Odyssey Ops</Text>
          <Text style={styles.logoSubtext}>Restaurant Suite</Text>
        </View>

        <View style={styles.navSection}>
          {sidebarItems.map((item) => {
            const isActive = activeScreen === item.label;
            return (
              <Pressable
                key={item.label}
                onPress={() => setActiveScreen(item.label)}
                style={({ pressed, hovered }: any) => [
                  styles.navItem,
                  isActive && styles.navItemActive,
                  !isActive && hovered && styles.navItemHovered,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={styles.navIcon}>{item.icon}</Text>
                <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sidebarFooter}>
          <Text style={styles.footerText}>Bistro Operations v1.0</Text>
          <Text style={styles.footerStatus}>● Connection Active</Text>
        </View>
      </View>

      {/* Main page viewport */}
      <View style={styles.viewportContainer}>
        {renderActiveScreen()}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainDashboard />
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: tokens.colors.bg.default,
  },
  sidebar: {
    width: 240,
    backgroundColor: tokens.colors.bg.sidebar,
    borderRightWidth: 1,
    borderRightColor: tokens.colors.border.default,
    paddingVertical: tokens.spacing.xl,
    paddingHorizontal: tokens.spacing.lg,
    justifyContent: "space-between",
  },
  logoSection: {
    marginBottom: tokens.spacing.xxl,
    paddingHorizontal: tokens.spacing.sm,
  },
  logoText: {
    color: tokens.colors.text.primary,
    fontSize: 22,
    fontWeight: tokens.typography.weight.bold,
    letterSpacing: 0.5,
  },
  logoSubtext: {
    color: tokens.colors.brand.primary,
    fontSize: tokens.typography.size.xs,
    fontWeight: tokens.typography.weight.semibold,
    textTransform: "uppercase",
    marginTop: 2,
    letterSpacing: 1,
  },
  navSection: {
    flex: 1,
    gap: tokens.spacing.xs,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    borderRadius: tokens.radius.md,
    backgroundColor: "transparent",
  },
  navItemActive: {
    backgroundColor: "rgba(249, 115, 22, 0.12)",
  },
  navItemHovered: {
    backgroundColor: tokens.colors.bg.surfaceHover,
  },
  navIcon: {
    fontSize: 16,
    marginRight: tokens.spacing.md,
  },
  navLabel: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.medium,
  },
  navLabelActive: {
    color: tokens.colors.brand.primary,
    fontWeight: tokens.typography.weight.bold,
  },
  sidebarFooter: {
    paddingHorizontal: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border.default,
    paddingTop: tokens.spacing.lg,
  },
  footerText: {
    color: tokens.colors.text.muted,
    fontSize: 11,
  },
  footerStatus: {
    color: "#2dd4bf",
    fontSize: 10,
    fontWeight: "bold",
    marginTop: 4,
  },
  viewportContainer: {
    flex: 1,
  },
});