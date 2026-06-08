import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import {
  useGetOrders,
  usePostOrders,
  usePostOrdersIdStatus,
  useGetMenuItems,
  useGetCustomers,
  useGetStats,
} from "api-client";
import {
  tokens,
  Card,
  Button,
  Input,
  Select,
  Badge,
  Toast,
  Modal,
  Table,
  TableHeader,
  TableRow,
  TableCell,
} from "shared";

const orderStatusFilters = [
  { label: "All Queue", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Preparing", value: "preparing" },
  { label: "Ready", value: "ready" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const OrdersScreen: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // API Data Hooks
  const { data: ordersData, isLoading: isOrdersLoading, refetch: refetchOrders } = useGetOrders({
    status: activeFilter === "all" ? undefined : activeFilter,
  });
  const { data: menuData } = useGetMenuItems();
  const { data: customersData } = useGetCustomers();
  const { refetch: refetchStats } = useGetStats();

  const transitionStatusMutation = usePostOrdersIdStatus();
  const createOrderMutation = usePostOrders();

  // Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  // New Order Form State
  const [selectedCustId, setSelectedCustId] = useState("");
  const [newCustName, setNewCustName] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");

  const [orderItemsList, setOrderItemsList] = useState<Array<{ menuItemId: string; quantity: number }>>([]);
  const [currentSelectedItemId, setCurrentSelectedItemId] = useState("");

  // Toast State
  const [isToastOpen, setIsToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMsg(msg);
    setToastType(type);
    setIsToastOpen(true);
  };

  const handleSelectOrder = (id: string) => {
    setSelectedOrderId(id);
  };

  const handleTransitionStatus = (orderId: string, nextStatus: string) => {
    transitionStatusMutation.mutate(
      {
        id: orderId,
        data: {
          status: nextStatus as any,
        },
      },
      {
        onSuccess: () => {
          showToast(`Order status updated to '${nextStatus}'!`);
          refetchOrders();
          refetchStats();
        },
        onError: (err: any) => {
          showToast(err.message || "Failed to transition status", "error");
        },
      }
    );
  };

  const handleOpenCreateOrder = () => {
    setSelectedCustId("");
    setIsNewCustomer(false);
    setNewCustName("");
    setNewCustEmail("");
    setNewCustPhone("");
    setOrderItemsList([]);
    setCurrentSelectedItemId("");
    setIsCreateModalOpen(true);
  };

  const handleAddLineItem = () => {
    if (!currentSelectedItemId) return;
    
    // Check if item already added
    const existing = orderItemsList.find((item) => item.menuItemId === currentSelectedItemId);
    if (existing) {
      setOrderItemsList(
        orderItemsList.map((item) =>
          item.menuItemId === currentSelectedItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setOrderItemsList([...orderItemsList, { menuItemId: currentSelectedItemId, quantity: 1 }]);
    }
    setCurrentSelectedItemId("");
  };

  const handleUpdateQuantity = (itemId: string, increment: boolean) => {
    setOrderItemsList(
      orderItemsList
        .map((item) => {
          if (item.menuItemId === itemId) {
            const nextQty = increment ? item.quantity + 1 : item.quantity - 1;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveLineItem = (itemId: string) => {
    setOrderItemsList(orderItemsList.filter((item) => item.menuItemId !== itemId));
  };

  const handleSubmitOrder = () => {
    if (orderItemsList.length === 0) {
      showToast("Please add at least one menu item to the order", "error");
      return;
    }

    const payload: any = {
      items: orderItemsList,
    };

    if (isNewCustomer) {
      if (!newCustName.trim()) {
        showToast("Please provide customer name", "error");
        return;
      }
      payload.customerDetails = {
        name: newCustName,
        email: newCustEmail.trim() || undefined,
        phone: newCustPhone.trim() || undefined,
      };
    } else {
      if (!selectedCustId) {
        showToast("Please select a customer", "error");
        return;
      }
      payload.customerId = selectedCustId;
    }

    createOrderMutation.mutate(
      {
        data: payload,
      },
      {
        onSuccess: (res: any) => {
          showToast("Order placed successfully!");
          setIsCreateModalOpen(false);
          refetchOrders();
          refetchStats();
          if (res?.data?.id) {
            setSelectedOrderId(res.data.id);
          }
        },
        onError: (err: any) => {
          showToast(err.message || "Failed to create order", "error");
        },
      }
    );
  };

  const ordersList = ordersData?.data || [];
  const selectedOrder = ordersList.find((o: any) => o.id === selectedOrderId);
  const menuItemsList = menuData?.data || [];
  const customersList = customersData?.data || [];

  // Calculate Running Total
  const runningTotal = orderItemsList.reduce((sum, line) => {
    const dish = menuItemsList.find((item: any) => item.id === line.menuItemId);
    const price = dish ? parseFloat(dish.price) : 0;
    return sum + price * line.quantity;
  }, 0);

  // Available Menu Items for selector (exclude out-of-stock items)
  const availableMenuItemsOptions = menuItemsList
    .filter((item: any) => item.isAvailable)
    .map((item: any) => ({
      label: `${item.name} ($${parseFloat(item.price).toFixed(2)})`,
      value: item.id,
    }));

  const customerSelectOptions = customersList.map((c: any) => ({
    label: `${c.name} (${c.email || c.phone || "No contact info"})`,
    value: c.id,
  }));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Orders Console</Text>
          <Text style={styles.subtitle}>Dispatch incoming order tickets and track chef workloads.</Text>
        </View>
        <Button label="+ Place New Order" onPress={handleOpenCreateOrder} variant="primary" />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        {orderStatusFilters.map((filter) => (
          <Pressable
            key={filter.value}
            onPress={() => setActiveFilter(filter.value)}
            style={[styles.filterTab, activeFilter === filter.value && styles.filterTabActive]}
          >
            <Text style={[styles.filterText, activeFilter === filter.value && styles.filterTextActive]}>
              {filter.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Split viewport layout */}
      <View style={styles.contentLayout}>
        {/* Left Column: Tickets Queue */}
        <View style={styles.ordersQueue}>
          {isOrdersLoading ? (
            <Text style={styles.loadingText}>Refreshing queue...</Text>
          ) : ordersList.length === 0 ? (
            <View style={styles.emptyQueueContainer}>
              <Text style={{ color: tokens.colors.text.muted }}>No orders in this status queue.</Text>
            </View>
          ) : (
            <ScrollView style={{ flex: 1 }}>
              {ordersList.map((order: any) => {
                const itemSummary = order.items.map((i: any) => `${i.quantity}x ${i.menuItem.name}`).join(", ");
                const timeStr = new Date(order.createdAt).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const isActive = order.id === selectedOrderId;

                return (
                  <Pressable
                    key={order.id}
                    onPress={() => handleSelectOrder(order.id)}
                    style={[styles.orderTicketCard, isActive && styles.orderTicketCardActive]}
                  >
                    <View style={styles.ticketHeader}>
                      <Text style={styles.ticketId}>#{order.id.slice(-5).toUpperCase()}</Text>
                      <Text style={styles.ticketTime}>{timeStr}</Text>
                    </View>
                    <Text style={styles.ticketCustomer}>{order.customer.name}</Text>
                    <Text style={styles.ticketSummary} numberOfLines={1}>{itemSummary}</Text>
                    <View style={styles.ticketFooter}>
                      <Badge label={order.status} status={order.status as any} />
                      <Text style={styles.ticketTotal}>${parseFloat(order.total).toFixed(2)}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Right Column: Ticket Inspector Details View */}
        <View style={styles.orderInspector}>
          {selectedOrder ? (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: tokens.spacing.xl }}>
              <View style={styles.inspectorHeader}>
                <View>
                  <Text style={styles.inspectorTitle}>Order ID: {selectedOrder.id}</Text>
                  <Text style={styles.inspectorTime}>
                    Placed at{" "}
                    {new Date(selectedOrder.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
                <Badge label={selectedOrder.status} status={selectedOrder.status as any} style={{ alignSelf: "center" }} />
              </View>

              {/* Customer summary */}
              <Card style={styles.inspectorCard}>
                <Text style={styles.cardHeaderTitle}>Customer Contact Details</Text>
                <Text style={styles.infoRow}><Text style={styles.infoLabel}>Name: </Text>{selectedOrder.customer.name}</Text>
                <Text style={styles.infoRow}><Text style={styles.infoLabel}>Email: </Text>{selectedOrder.customer.email || "N/A"}</Text>
                <Text style={styles.infoRow}><Text style={styles.infoLabel}>Phone: </Text>{selectedOrder.customer.phone || "N/A"}</Text>
              </Card>

              {/* Item lists */}
              <Card style={[styles.inspectorCard, { marginTop: tokens.spacing.lg }] as any}>
                <Text style={styles.cardHeaderTitle}>Order Items</Text>
                <Table>
                  <TableHeader>
                    <TableCell flex={2.5} isHeader>Dish Name</TableCell>
                    <TableCell flex={0.8} isHeader align="center">Qty</TableCell>
                    <TableCell flex={1.2} isHeader align="right">Unit Price</TableCell>
                    <TableCell flex={1.2} isHeader align="right">Subtotal</TableCell>
                  </TableHeader>
                  {selectedOrder.items.map((line: any) => (
                    <TableRow key={line.id}>
                      <TableCell flex={2.5}>{line.menuItem.name}</TableCell>
                      <TableCell flex={0.8} align="center">{line.quantity}</TableCell>
                      <TableCell flex={1.2} align="right">${parseFloat(line.unitPrice).toFixed(2)}</TableCell>
                      <TableCell flex={1.2} align="right" style={{ fontWeight: "700" } as any}>${parseFloat(line.lineTotal).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </Table>
                
                <View style={styles.inspectorTotalRow}>
                  <Text style={styles.totalLabel}>Total Bill</Text>
                  <Text style={styles.totalAmount}>${parseFloat(selectedOrder.total).toFixed(2)}</Text>
                </View>
              </Card>

              {/* Action transitions buttons */}
              <View style={styles.inspectorActionsPanel}>
                {selectedOrder.status === "pending" && (
                  <View style={styles.btnActionRow}>
                    <Button
                      label="Cancel Order"
                      onPress={() => handleTransitionStatus(selectedOrder.id, "cancelled")}
                      variant="danger"
                      style={{ flex: 1 }}
                      loading={transitionStatusMutation.isPending}
                    />
                    <Button
                      label="Accept Order"
                      onPress={() => handleTransitionStatus(selectedOrder.id, "accepted")}
                      variant="primary"
                      style={{ flex: 2, marginLeft: tokens.spacing.md }}
                      loading={transitionStatusMutation.isPending}
                    />
                  </View>
                )}
                {selectedOrder.status === "accepted" && (
                  <View style={styles.btnActionRow}>
                    <Button
                      label="Cancel Order"
                      onPress={() => handleTransitionStatus(selectedOrder.id, "cancelled")}
                      variant="danger"
                      style={{ flex: 1 }}
                      loading={transitionStatusMutation.isPending}
                    />
                    <Button
                      label="Start Preparing"
                      onPress={() => handleTransitionStatus(selectedOrder.id, "preparing")}
                      variant="primary"
                      style={{ flex: 2, marginLeft: tokens.spacing.md }}
                      loading={transitionStatusMutation.isPending}
                    />
                  </View>
                )}
                {selectedOrder.status === "preparing" && (
                  <Button
                    label="Mark as Ready for Pickup"
                    onPress={() => handleTransitionStatus(selectedOrder.id, "ready")}
                    variant="primary"
                    style={{ width: "100%" }}
                    loading={transitionStatusMutation.isPending}
                  />
                )}
                {selectedOrder.status === "ready" && (
                  <Button
                    label="Complete & Serve Order"
                    onPress={() => handleTransitionStatus(selectedOrder.id, "completed")}
                    variant="primary"
                    style={{ width: "100%" }}
                    loading={transitionStatusMutation.isPending}
                  />
                )}
                {(selectedOrder.status === "completed" || selectedOrder.status === "cancelled") && (
                  <View style={styles.archivedActionNotice}>
                    <Text style={styles.archivedNoticeText}>
                      This ticket is {selectedOrder.status}. No operations actions are remaining.
                    </Text>
                  </View>
                )}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.inspectorEmpty}>
              <Text style={{ color: tokens.colors.text.muted, fontSize: 16 }}>
                Select an order ticket from the queue list to view details and update workflow status.
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* New Order Modal Dialog */}
      <Modal
        visible={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Place New Order Ticket"
        size="lg"
        footerActions={[
          { label: "Cancel", onPress: () => setIsCreateModalOpen(false), variant: "outline" },
          {
            label: "Create Order Ticket",
            onPress: handleSubmitOrder,
            variant: "primary",
            loading: createOrderMutation.isPending,
          },
        ]}
      >
        <ScrollView style={{ maxHeight: 400 }}>
          {/* Customer selection */}
          <Text style={styles.modalSubheading}>Customer Selection</Text>
          <View style={styles.modalCustToggle}>
            <Button
              label="Existing Customer"
              onPress={() => setIsNewCustomer(false)}
              variant={!isNewCustomer ? "primary" : "outline"}
              size="sm"
              style={{ flex: 1 }}
            />
            <Button
              label="New Customer"
              onPress={() => setIsNewCustomer(true)}
              variant={isNewCustomer ? "primary" : "outline"}
              size="sm"
              style={{ flex: 1, marginLeft: tokens.spacing.md }}
            />
          </View>

          {isNewCustomer ? (
            <View>
              <Input label="Name" value={newCustName} onChangeText={setNewCustName} placeholder="e.g. David Tennant" />
              <View style={{ flexDirection: "row", gap: tokens.spacing.md }}>
                <View style={{ flex: 1 }}>
                  <Input label="Email" value={newCustEmail} onChangeText={setNewCustEmail} placeholder="e.g. david@example.com" />
                </View>
                <View style={{ flex: 1 }}>
                  <Input label="Phone" value={newCustPhone} onChangeText={setNewCustPhone} placeholder="e.g. 555-987-1234" />
                </View>
              </View>
            </View>
          ) : (
            <Select
              label="Select Customer Account"
              value={selectedCustId}
              onValueChange={setSelectedCustId}
              options={customerSelectOptions}
              placeholder="Search / Choose customer..."
            />
          )}

          {/* Items selection */}
          <Text style={[styles.modalSubheading, { marginTop: tokens.spacing.lg }]}>Line Items Builder</Text>
          
          <View style={styles.addItemRow}>
            <View style={{ flex: 2, marginRight: tokens.spacing.md }}>
              <Select
                value={currentSelectedItemId}
                onValueChange={setCurrentSelectedItemId}
                options={availableMenuItemsOptions}
                placeholder="Choose dish item to add..."
              />
            </View>
            <Button label="+ Add" onPress={handleAddLineItem} variant="secondary" style={{ height: 44 }} />
          </View>

          {/* Selected items list */}
          {orderItemsList.length === 0 ? (
            <Text style={{ color: tokens.colors.text.muted, marginVertical: tokens.spacing.md, fontStyle: "italic" }}>
              No dishes added to this order ticket yet.
            </Text>
          ) : (
            <Card style={styles.modalItemsCard}>
              {orderItemsList.map((line: any) => {
                const dish = menuItemsList.find((i: any) => i.id === line.menuItemId);
                if (!dish) return null;
                const price = parseFloat(dish.price);
                const subtotal = price * line.quantity;

                return (
                  <View key={line.menuItemId} style={styles.modalItemRow}>
                    <View style={{ flex: 2 }}>
                      <Text style={styles.modalItemName}>{dish.name}</Text>
                      <Text style={styles.modalItemPrice}>${price.toFixed(2)} each</Text>
                    </View>
                    
                    <View style={styles.qtyControls}>
                      <Pressable onPress={() => handleUpdateQuantity(line.menuItemId, false)} style={styles.qtyBtn}>
                        <Text style={{ color: "white", fontSize: 16 }}>-</Text>
                      </Pressable>
                      <Text style={styles.qtyText}>{line.quantity}</Text>
                      <Pressable onPress={() => handleUpdateQuantity(line.menuItemId, true)} style={styles.qtyBtn}>
                        <Text style={{ color: "white", fontSize: 16 }}>+</Text>
                      </Pressable>
                    </View>

                    <Text style={styles.modalItemSubtotal}>${subtotal.toFixed(2)}</Text>
                    
                    <Pressable onPress={() => handleRemoveLineItem(line.menuItemId)} style={styles.itemRemoveBtn}>
                      <Text style={{ color: tokens.colors.status.cancelled.text, fontSize: 16 }}>×</Text>
                    </Pressable>
                  </View>
                );
              })}

              <View style={styles.modalTotalRow}>
                <Text style={styles.modalTotalLabel}>Subtotal</Text>
                <Text style={styles.modalTotalVal}>${runningTotal.toFixed(2)}</Text>
              </View>
            </Card>
          )}
        </ScrollView>
      </Modal>

      <Toast visible={isToastOpen} message={toastMsg} type={toastType} onClose={() => setIsToastOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.bg.default,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: tokens.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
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
  },
  filterBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    backgroundColor: tokens.colors.bg.sidebar,
    paddingHorizontal: tokens.spacing.xl,
    paddingVertical: tokens.spacing.xs,
  },
  filterTab: {
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  filterTabActive: {
    borderBottomColor: tokens.colors.brand.primary,
  },
  filterText: {
    color: tokens.colors.text.secondary,
    fontWeight: tokens.typography.weight.semibold,
  },
  filterTextActive: {
    color: tokens.colors.brand.primary,
  },
  contentLayout: {
    flex: 1,
    flexDirection: "row",
  },
  ordersQueue: {
    width: 340,
    borderRightWidth: 1,
    borderRightColor: tokens.colors.border.default,
    backgroundColor: tokens.colors.bg.sidebar,
  },
  loadingText: {
    color: tokens.colors.text.secondary,
    textAlign: "center",
    marginTop: tokens.spacing.xl,
  },
  emptyQueueContainer: {
    alignItems: "center",
    marginTop: 64,
  },
  orderTicketCard: {
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    padding: tokens.spacing.lg,
    backgroundColor: "transparent",
  },
  orderTicketCardActive: {
    backgroundColor: tokens.colors.bg.surface,
    borderLeftWidth: 4,
    borderLeftColor: tokens.colors.brand.primary,
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: tokens.spacing.xs,
  },
  ticketId: {
    fontFamily: "Courier",
    color: tokens.colors.text.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
  ticketTime: {
    color: tokens.colors.text.muted,
    fontSize: tokens.typography.size.xs,
  },
  ticketCustomer: {
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
  },
  ticketSummary: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    marginVertical: tokens.spacing.xs,
  },
  ticketFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: tokens.spacing.sm,
  },
  ticketTotal: {
    color: tokens.colors.text.primary,
    fontWeight: "bold",
  },
  orderInspector: {
    flex: 1,
    backgroundColor: tokens.colors.bg.default,
  },
  inspectorEmpty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: tokens.spacing.xxxl,
  },
  inspectorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: tokens.spacing.xl,
    paddingBottom: tokens.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
  },
  inspectorTitle: {
    fontSize: tokens.typography.size.xl,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
  },
  inspectorTime: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    marginTop: 2,
  },
  inspectorCard: {
    width: "100%",
  },
  cardHeaderTitle: {
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.secondary,
    textTransform: "uppercase",
    marginBottom: tokens.spacing.md,
  },
  infoRow: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.md,
    marginBottom: tokens.spacing.sm,
  },
  infoLabel: {
    color: tokens.colors.text.secondary,
  },
  inspectorTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border.default,
    paddingTop: tokens.spacing.lg,
    marginTop: tokens.spacing.lg,
  },
  totalLabel: {
    fontSize: tokens.typography.size.lg,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
  },
  totalAmount: {
    fontSize: tokens.typography.size.lg,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.brand.primary,
  },
  inspectorActionsPanel: {
    marginTop: tokens.spacing.xl,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radius.lg,
    backgroundColor: "rgba(18, 27, 45, 0.4)",
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
  },
  btnActionRow: {
    flexDirection: "row",
  },
  archivedActionNotice: {
    alignItems: "center",
    padding: tokens.spacing.sm,
  },
  archivedNoticeText: {
    color: tokens.colors.text.muted,
    fontStyle: "italic",
    fontSize: tokens.typography.size.sm,
  },
  modalSubheading: {
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.secondary,
    textTransform: "uppercase",
    marginBottom: tokens.spacing.md,
  },
  modalCustToggle: {
    flexDirection: "row",
    marginBottom: tokens.spacing.lg,
  },
  addItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: tokens.spacing.lg,
  },
  modalItemsCard: {
    marginTop: tokens.spacing.sm,
  },
  modalItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: tokens.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
  },
  modalItemName: {
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
  },
  modalItemPrice: {
    color: tokens.colors.text.muted,
    fontSize: tokens.typography.size.xs,
    marginTop: 2,
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: tokens.colors.border.default,
    borderRadius: tokens.radius.xs,
    overflow: "hidden",
  },
  qtyBtn: {
    width: 28,
    height: 28,
    backgroundColor: tokens.colors.bg.input,
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: {
    color: "white",
    width: 32,
    textAlign: "center",
    fontWeight: "bold",
  },
  modalItemSubtotal: {
    color: tokens.colors.text.primary,
    fontWeight: "700",
    width: 70,
    textAlign: "right",
  },
  itemRemoveBtn: {
    paddingLeft: tokens.spacing.md,
  },
  modalTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: tokens.spacing.md,
    marginTop: tokens.spacing.sm,
  },
  modalTotalLabel: {
    fontWeight: "bold",
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.md,
  },
  modalTotalVal: {
    fontWeight: "bold",
    color: tokens.colors.brand.primary,
    fontSize: tokens.typography.size.md,
  },
});
export default OrdersScreen;
