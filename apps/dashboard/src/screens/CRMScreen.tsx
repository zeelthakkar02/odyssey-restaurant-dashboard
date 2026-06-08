import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useGetCustomers, useGetOrders } from "api-client";
import {
  tokens,
  Card,
  Input,
  Table,
  TableHeader,
  TableRow,
  TableCell,
  Badge,
  Modal,
} from "shared";

export const CRMScreen: React.FC = () => {
  const { data: customersData, isLoading } = useGetCustomers();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const { data: customerOrdersData, isLoading: isLoadingOrders } = useGetOrders(
    {
      customerId: selectedCustomerId || undefined,
    },
    {
      query: {
        enabled: !!selectedCustomerId,
      },
    }
  );

  const selectedCustomer = customersData?.data?.find((c: any) => c.id === selectedCustomerId);

  const list = customersData?.data || [];
  const filteredList = list.filter(
    (c: any) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: tokens.colors.text.secondary }}>Loading CRM Database...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Customer Relationship Management (CRM)</Text>
      <Text style={styles.subtitle}>Track customer orders, contact info, total spend, and lifetime value.</Text>

      <Card style={styles.tableCard}>
        <View style={styles.tableHeaderControls}>
          <View style={{ width: 320 }}>
            <Input
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="🔍 Search customers by name or email..."
              style={{ marginBottom: 0 }}
            />
          </View>
          <Text style={styles.countIndicator}>{filteredList.length} customers found</Text>
        </View>

        {filteredList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={{ color: tokens.colors.text.muted }}>No customer records match your search.</Text>
          </View>
        ) : (
          <Table>
            <TableHeader>
              <TableCell flex={1.5} isHeader>Customer Name</TableCell>
              <TableCell flex={2} isHeader>Email</TableCell>
              <TableCell flex={1.2} isHeader>Phone</TableCell>
              <TableCell flex={1} isHeader align="center">Orders</TableCell>
              <TableCell flex={1.2} isHeader align="right">Total Spend</TableCell>
              <TableCell flex={1.8} isHeader align="right">Recent Order</TableCell>
            </TableHeader>
            {filteredList.map((cust: any) => (
              <TableRow key={cust.id} onPress={() => setSelectedCustomerId(cust.id)}>
                <TableCell flex={1.5}>
                  <Text style={styles.custNameText}>{cust.name}</Text>
                </TableCell>
                <TableCell flex={2}>{cust.email || "—"}</TableCell>
                <TableCell flex={1.2}>{cust.phone || "—"}</TableCell>
                <TableCell flex={1} align="center">
                  <Badge label={String(cust.orderCount)} status="neutral" />
                </TableCell>
                <TableCell flex={1.2} align="right">
                  <Text style={styles.spendText}>${parseFloat(cust.totalSpend).toFixed(2)}</Text>
                </TableCell>
                <TableCell flex={1.8} align="right">
                  {cust.recentOrderDate
                    ? new Date(cust.recentOrderDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Never"}
                </TableCell>
              </TableRow>
            ))}
          </Table>
        )}
      </Card>

      {/* Customer History Drawer/Modal */}
      <Modal
        visible={!!selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
        title={selectedCustomer ? `${selectedCustomer.name}'s Order History` : "Customer History"}
        size="lg"
      >
        {selectedCustomer && (
          <View style={styles.profileSection}>
            <Text style={styles.profileHeading}>Customer Information</Text>
            <View style={styles.profileGrid}>
              <Text style={styles.profileLabel}>Email: <Text style={styles.profileValue}>{selectedCustomer.email || "N/A"}</Text></Text>
              <Text style={styles.profileLabel}>Phone: <Text style={styles.profileValue}>{selectedCustomer.phone || "N/A"}</Text></Text>
              <Text style={styles.profileLabel}>Lifetime Value: <Text style={[styles.profileValue, { color: tokens.colors.brand.primary, fontWeight: "bold" }]}>${parseFloat(selectedCustomer.totalSpend).toFixed(2)}</Text></Text>
              <Text style={styles.profileLabel}>Total Orders: <Text style={styles.profileValue}>{selectedCustomer.orderCount}</Text></Text>
            </View>
          </View>
        )}

        <Text style={[styles.profileHeading, { marginTop: tokens.spacing.lg, marginBottom: tokens.spacing.sm }]}>Orders List</Text>
        
        {isLoadingOrders ? (
          <Text style={{ color: tokens.colors.text.secondary }}>Loading order list...</Text>
        ) : !customerOrdersData?.data || customerOrdersData.data.length === 0 ? (
          <Text style={{ color: tokens.colors.text.muted }}>This customer has not placed any orders.</Text>
        ) : (
          <Table>
            <TableHeader>
              <TableCell flex={1.2} isHeader>Order ID</TableCell>
              <TableCell flex={2} isHeader>Items Ordered</TableCell>
              <TableCell flex={1} isHeader align="center">Status</TableCell>
              <TableCell flex={1.2} isHeader align="right">Amount</TableCell>
              <TableCell flex={1.8} isHeader align="right">Date</TableCell>
            </TableHeader>
            {customerOrdersData.data.map((order: any) => {
              const itemSummary = order.items.map((i: any) => `${i.quantity}x ${i.menuItem.name}`).join(", ");
              return (
                <TableRow key={order.id}>
                  <TableCell flex={1.2}>
                    <Text style={styles.orderIdText}>{order.id}</Text>
                  </TableCell>
                  <TableCell flex={2}>
                    <Text style={styles.itemSummaryText} numberOfLines={1}>{itemSummary}</Text>
                  </TableCell>
                  <TableCell flex={1} align="center">
                    <Badge label={order.status} status={order.status as any} />
                  </TableCell>
                  <TableCell flex={1.2} align="right">
                    <Text style={{ fontWeight: "600", color: tokens.colors.text.primary }}>${parseFloat(order.total).toFixed(2)}</Text>
                  </TableCell>
                  <TableCell flex={1.8} align="right">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </TableCell>
                </TableRow>
              );
            })}
          </Table>
        )}
      </Modal>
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
  tableCard: {
    width: "100%",
  },
  tableHeaderControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: tokens.spacing.lg,
  },
  countIndicator: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.medium,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: tokens.spacing.xl,
  },
  custNameText: {
    fontWeight: "700",
    color: tokens.colors.text.primary,
  },
  spendText: {
    fontWeight: "700",
    color: tokens.colors.brand.primary,
  },
  profileSection: {
    backgroundColor: tokens.colors.bg.input,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
    marginBottom: tokens.spacing.md,
  },
  profileHeading: {
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.secondary,
    textTransform: "uppercase",
    marginBottom: tokens.spacing.sm,
  },
  profileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing.md,
  },
  profileLabel: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    minWidth: "45%",
  },
  profileValue: {
    color: tokens.colors.text.primary,
    fontWeight: "500",
  },
  orderIdText: {
    fontFamily: "Courier",
    fontSize: 12,
    color: tokens.colors.text.secondary,
  },
  itemSummaryText: {
    fontSize: tokens.typography.size.sm,
    color: tokens.colors.text.primary,
  },
});
export default CRMScreen;
