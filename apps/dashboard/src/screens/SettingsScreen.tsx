import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Switch } from "react-native";
import { useGetSettings, usePutSettings } from "api-client";
import { tokens, Card, Button, Input, Toast } from "shared";

export const SettingsScreen: React.FC = () => {
  const { data: settingsData, isLoading, refetch } = useGetSettings();
  const updateSettingsMutation = usePutSettings();

  const [restaurantName, setRestaurantName] = useState("");
  const [prepTimeMinutes, setPrepTimeMinutes] = useState("");
  const [autoAccept, setAutoAccept] = useState(false);
  const [orderingEnabled, setOrderingEnabled] = useState(true);

  const [isToastOpen, setIsToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // Sync state with fetched settings
  useEffect(() => {
    if (settingsData?.data) {
      const s = settingsData.data;
      setRestaurantName(s.restaurantName || "");
      setPrepTimeMinutes(String(s.prepTimeMinutes || 25));
      setAutoAccept(!!s.autoAcceptOrders);
      setOrderingEnabled(!!s.orderingEnabled);
    }
  }, [settingsData]);

  const handleSave = () => {
    const prepTime = parseInt(prepTimeMinutes);
    if (!restaurantName.trim()) {
      setToastMsg("Restaurant name cannot be empty");
      setToastType("error");
      setIsToastOpen(true);
      return;
    }
    if (isNaN(prepTime) || prepTime <= 0) {
      setToastMsg("Preparation time must be a positive number");
      setToastType("error");
      setIsToastOpen(true);
      return;
    }

    updateSettingsMutation.mutate(
      {
        data: {
          restaurantName,
          prepTimeMinutes: prepTime,
          autoAcceptOrders: autoAccept,
          orderingEnabled,
        },
      },
      {
        onSuccess: () => {
          setToastMsg("Settings updated successfully!");
          setToastType("success");
          setIsToastOpen(true);
          refetch();
        },
        onError: (err: any) => {
          setToastMsg(err.message || "Failed to update settings");
          setToastType("error");
          setIsToastOpen(true);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: tokens.colors.text.secondary }}>Loading Settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Configure restaurant business hours, rules, and preparation times.</Text>

      <Card style={styles.formCard}>
        <Text style={styles.sectionTitle}>General Configurations</Text>

        <Input
          label="Restaurant Display Name"
          value={restaurantName}
          onChangeText={setRestaurantName}
          placeholder="e.g. The Odyssey Bistro"
        />

        <Input
          label="Average Preparation Time (Minutes)"
          value={prepTimeMinutes}
          onChangeText={setPrepTimeMinutes}
          keyboardType="numeric"
          placeholder="e.g. 25"
        />

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>Auto-Accept Orders</Text>
            <Text style={styles.switchDesc}>Automatically mark incoming pending orders as accepted.</Text>
          </View>
          <Switch
            value={autoAccept}
            onValueChange={setAutoAccept}
            trackColor={{ false: "#162238", true: tokens.colors.brand.primary }}
            thumbColor={autoAccept ? "#ffffff" : tokens.colors.text.secondary}
          />
        </View>

        <View style={[styles.switchRow, { borderBottomWidth: 0 }]}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>Ordering Service Enabled</Text>
            <Text style={styles.switchDesc}>Enable or disable customer ordering access immediately.</Text>
          </View>
          <Switch
            value={orderingEnabled}
            onValueChange={setOrderingEnabled}
            trackColor={{ false: "#162238", true: tokens.colors.brand.primary }}
            thumbColor={orderingEnabled ? "#ffffff" : tokens.colors.text.secondary}
          />
        </View>

        <Button
          label="Save Settings"
          onPress={handleSave}
          loading={updateSettingsMutation.isPending}
          variant="primary"
          style={styles.saveBtn}
        />
      </Card>

      <Toast
        visible={isToastOpen}
        message={toastMsg}
        type={toastType}
        onClose={() => setIsToastOpen(false)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.bg.default,
  },
  content: {
    padding: tokens.spacing.xl,
    paddingBottom: 80,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: tokens.colors.bg.default,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: tokens.typography.size.xxxl,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing.xs,
  },
  subtitle: {
    fontSize: tokens.typography.size.md,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing.xxl,
  },
  formCard: {
    maxWidth: 600,
    width: "100%",
  },
  sectionTitle: {
    fontSize: tokens.typography.size.lg,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    paddingBottom: tokens.spacing.sm,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: tokens.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
  },
  switchInfo: {
    flex: 1,
    marginRight: tokens.spacing.lg,
  },
  switchLabel: {
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.semibold,
    color: tokens.colors.text.primary,
  },
  switchDesc: {
    fontSize: tokens.typography.size.sm,
    color: tokens.colors.text.secondary,
    marginTop: tokens.spacing.xs,
  },
  saveBtn: {
    marginTop: tokens.spacing.xl,
    alignSelf: "flex-end",
    minWidth: 140,
  },
});
export default SettingsScreen;
