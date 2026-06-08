import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import {
  tokens,
  Card,
  Button,
  Input,
  Select,
  Badge,
  Skeleton,
  Modal,
  Toast,
  Table,
  TableHeader,
  TableRow,
  TableCell,
} from "shared";

export const DesignSystemScreen: React.FC = () => {
  const [inputText, setInputText] = useState("");
  const [selectVal, setSelectVal] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isToastOpen, setIsToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error" | "info">("success");

  const showToast = (msg: string, type: "success" | "warning" | "error" | "info" = "success") => {
    setToastMsg(msg);
    setToastType(type);
    setIsToastOpen(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Design System & Component Library</Text>
      <Text style={styles.subtitle}>
        A centralized showcase of visual design tokens and interactive core UI primitives.
      </Text>

      {/* 1. Color Palette Tokens */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>1. Color Tokens</Text>
        <View style={styles.grid}>
          {Object.entries(tokens.colors.bg).map(([key, val]) => (
            <View key={key} style={styles.colorItem}>
              <View style={[styles.colorBox, { backgroundColor: val }]} />
              <Text style={styles.colorName}>bg.{key}</Text>
              <Text style={styles.colorHex}>{val}</Text>
            </View>
          ))}
          <View style={styles.colorItem}>
            <View style={[styles.colorBox, { backgroundColor: tokens.colors.brand.primary }]} />
            <Text style={styles.colorName}>brand.primary</Text>
            <Text style={styles.colorHex}>{tokens.colors.brand.primary}</Text>
          </View>
          <View style={styles.colorItem}>
            <View style={[styles.colorBox, { backgroundColor: tokens.colors.brand.secondary }]} />
            <Text style={styles.colorName}>brand.secondary</Text>
            <Text style={styles.colorHex}>{tokens.colors.brand.secondary}</Text>
          </View>
        </View>
      </Card>

      {/* 2. Reusable Primitives - Buttons */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>2. Buttons (Variants & States)</Text>
        <View style={styles.row}>
          <Button label="Primary Button" onPress={() => showToast("Clicked Primary Button!", "success")} variant="primary" />
          <Button label="Secondary Button" onPress={() => showToast("Clicked Secondary Button!", "info")} variant="secondary" />
          <Button label="Outline Button" onPress={() => showToast("Clicked Outline Button!", "warning")} variant="outline" />
          <Button label="Danger Button" onPress={() => showToast("Clicked Danger Button!", "error")} variant="danger" />
          <Button label="Ghost Button" onPress={() => showToast("Clicked Ghost Button!", "info")} variant="ghost" />
        </View>
        <View style={[styles.row, { marginTop: tokens.spacing.md }]}>
          <Button label="Loading State" onPress={() => {}} loading={true} />
          <Button label="Disabled State" onPress={() => {}} disabled={true} />
          <Button label="Small Size" onPress={() => {}} size="sm" variant="outline" />
          <Button label="Large Size" onPress={() => {}} size="lg" />
        </View>
      </Card>

      {/* 3. Reusable Primitives - Form Controls */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>3. Input & Select Controls</Text>
        <View style={styles.formRow}>
          <View style={{ flex: 1, marginRight: tokens.spacing.md }}>
            <Input
              label="Standard Text Input"
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type something here..."
            />
          </View>
          <View style={{ flex: 1 }}>
            <Select
              label="Custom Dropdown Select"
              value={selectVal}
              onValueChange={setSelectVal}
              options={[
                { label: "Starters Category", value: "cat-1" },
                { label: "Mains Category", value: "cat-2" },
                { label: "Desserts Category", value: "cat-3" },
                { label: "Drinks Category", value: "cat-4" },
              ]}
              placeholder="Choose a menu category"
            />
          </View>
        </View>
        <View style={styles.formRow}>
          <View style={{ flex: 1, marginRight: tokens.spacing.md }}>
            <Input
              label="Input with Field Error"
              value=""
              onChangeText={() => {}}
              placeholder="Username"
              error="This field is required"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Disabled Input"
              value="Uneditable contents"
              onChangeText={() => {}}
              disabled={true}
            />
          </View>
        </View>
      </Card>

      {/* 4. Reusable Primitives - Status Badges */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>4. Status Badges</Text>
        <View style={styles.row}>
          <Badge label="Pending" status="pending" />
          <Badge label="Accepted" status="accepted" />
          <Badge label="Preparing" status="preparing" />
          <Badge label="Ready" status="ready" />
          <Badge label="Completed" status="completed" />
          <Badge label="Cancelled" status="cancelled" />
          <Badge label="Neutral/General" status="neutral" />
        </View>
      </Card>

      {/* 5. Feedback, Toasts & Overlays */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>5. Modals, Toasts & Skeleton Loading</Text>
        <View style={styles.row}>
          <Button label="Trigger Modal Dialog" onPress={() => setIsModalOpen(true)} variant="primary" />
          <Button label="Success Toast" onPress={() => showToast("Changes saved successfully!", "success")} variant="outline" />
          <Button label="Warning Toast" onPress={() => showToast("Connection speed is low", "warning")} variant="outline" />
          <Button label="Error Toast" onPress={() => showToast("Failed to create the order item", "error")} variant="outline" />
        </View>
        
        <Text style={[styles.subSectionTitle, { marginTop: tokens.spacing.lg }]}>Skeleton Loading states:</Text>
        <View style={{ gap: tokens.spacing.sm }}>
          <Skeleton width="40%" height={16} />
          <Skeleton width="100%" height={12} />
          <Skeleton width="85%" height={12} />
        </View>
      </Card>

      {/* 6. Composables - Tables & Grids */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>6. Table Layout Grid</Text>
        <Table>
          <TableHeader>
            <TableCell flex={1} isHeader>Dish Name</TableCell>
            <TableCell flex={1} isHeader>Category</TableCell>
            <TableCell flex={1} isHeader align="right">Price</TableCell>
            <TableCell flex={1} isHeader align="center">Status</TableCell>
          </TableHeader>
          <TableRow>
            <TableCell flex={1}>Margherita Pizza</TableCell>
            <TableCell flex={1}>Mains</TableCell>
            <TableCell flex={1} align="right">$14.99</TableCell>
            <TableCell flex={1} align="center"><Badge label="Available" status="completed" /></TableCell>
          </TableRow>
          <TableRow>
            <TableCell flex={1}>Garlic Truffle Bread</TableCell>
            <TableCell flex={1}>Starters</TableCell>
            <TableCell flex={1} align="right">$8.99</TableCell>
            <TableCell flex={1} align="center"><Badge label="Available" status="completed" /></TableCell>
          </TableRow>
          <TableRow>
            <TableCell flex={1}>Pan-Seared Salmon</TableCell>
            <TableCell flex={1}>Mains</TableCell>
            <TableCell flex={1} align="right">$28.50</TableCell>
            <TableCell flex={1} align="center"><Badge label="Out of Stock" status="cancelled" /></TableCell>
          </TableRow>
        </Table>
      </Card>

      {/* Modal Demonstration */}
      <Modal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Sample Overlay Dialog"
        footerActions={[
          { label: "Cancel", onPress: () => setIsModalOpen(false), variant: "outline" },
          { label: "Confirm Action", onPress: () => { setIsModalOpen(false); showToast("Action confirmed!"); }, variant: "primary" },
        ]}
      >
        <Text style={{ color: tokens.colors.text.secondary, lineHeight: 20 }}>
          This overlay modal represents the core overlay component layout. It uses a translucent backdrop, is fully scrollable, and binds to responsive layout rules.
        </Text>
      </Modal>

      {/* Toast Feedback */}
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
  headerTitle: {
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
  sectionCard: {
    marginBottom: tokens.spacing.xl,
  },
  sectionTitle: {
    fontSize: tokens.typography.size.lg,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.brand.primary,
    marginBottom: tokens.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    paddingBottom: tokens.spacing.sm,
  },
  subSectionTitle: {
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing.md,
  },
  colorItem: {
    width: 120,
    alignItems: "center",
    marginBottom: tokens.spacing.sm,
  },
  colorBox: {
    width: 100,
    height: 60,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
    marginBottom: tokens.spacing.xs,
  },
  colorName: {
    color: tokens.colors.text.primary,
    fontSize: 12,
    fontWeight: tokens.typography.weight.semibold,
  },
  colorHex: {
    color: tokens.colors.text.muted,
    fontSize: 11,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing.md,
    alignItems: "center",
  },
  formRow: {
    flexDirection: "row",
    gap: tokens.spacing.lg,
    marginBottom: tokens.spacing.sm,
  },
});
export default DesignSystemScreen;
