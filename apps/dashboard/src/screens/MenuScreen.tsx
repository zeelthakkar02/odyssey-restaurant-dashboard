import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Switch, Pressable } from "react-native";
import {
  useGetMenuItems,
  useGetMenuItemsCategories,
  usePostMenuItems,
  usePutMenuItemsId,
  useDeleteMenuItemsId,
  usePostMenuItemsCategories,
} from "api-client";
import { tokens, Card, Button, Input, Select, Toast, Modal } from "shared";

export const MenuScreen: React.FC = () => {
  const { data: menuData, isLoading: isMenuLoading, refetch: refetchMenu } = useGetMenuItems();
  const { data: categoriesData, isLoading: isCatsLoading, refetch: refetchCats } = useGetMenuItemsCategories();

  const createItemMutation = usePostMenuItems();
  const updateItemMutation = usePutMenuItemsId();
  const deleteItemMutation = useDeleteMenuItemsId();
  const createCategoryMutation = usePostMenuItemsCategories();

  const [activeCategory, setActiveCategory] = useState<string>("all");

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null); // null means create mode
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  // Form states
  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemAvailable, setItemAvailable] = useState(true);

  const [newCatName, setNewCatName] = useState("");
  const [newCatSort, setNewCatSort] = useState("");

  // Toast state
  const [isToastOpen, setIsToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMsg(msg);
    setToastType(type);
    setIsToastOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemPrice(item.price);
    setItemDescription(item.description || "");
    setItemCategoryId(item.categoryId);
    setItemAvailable(item.isAvailable);
    setIsItemModalOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setItemName("");
    setItemPrice("");
    setItemDescription("");
    // Default to first category if available
    const firstCat = categoriesData?.data?.[0]?.id || "";
    setItemCategoryId(firstCat);
    setItemAvailable(true);
    setIsItemModalOpen(true);
  };

  const handleToggleAvailability = (item: any, newVal: boolean) => {
    updateItemMutation.mutate(
      {
        id: item.id,
        data: {
          isAvailable: newVal,
        },
      },
      {
        onSuccess: () => {
          showToast(`Marked ${item.name} as ${newVal ? "available" : "out of stock"}`);
          refetchMenu();
        },
        onError: (err: any) => {
          showToast(err.message || "Failed to update availability", "error");
        },
      }
    );
  };

  const handleSaveItem = () => {
    if (!itemName.trim() || !itemPrice.trim() || !itemCategoryId) {
      showToast("Please fill in name, price, and category", "error");
      return;
    }

    if (editingItem) {
      updateItemMutation.mutate(
        {
          id: editingItem.id,
          data: {
            name: itemName,
            price: itemPrice,
            description: itemDescription,
            categoryId: itemCategoryId,
            isAvailable: itemAvailable,
          },
        },
        {
          onSuccess: () => {
            showToast("Item updated successfully");
            setIsItemModalOpen(false);
            refetchMenu();
          },
          onError: (err: any) => {
            showToast(err.message || "Failed to update item", "error");
          },
        }
      );
    } else {
      createItemMutation.mutate(
        {
          data: {
            name: itemName,
            price: itemPrice,
            description: itemDescription,
            categoryId: itemCategoryId,
            isAvailable: itemAvailable,
          },
        },
        {
          onSuccess: () => {
            showToast("Item created successfully");
            setIsItemModalOpen(false);
            refetchMenu();
          },
          onError: (err: any) => {
            showToast(err.message || "Failed to create item", "error");
          },
        }
      );
    }
  };

  const handleDeleteItem = (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;

    deleteItemMutation.mutate(
      { id },
      {
        onSuccess: () => {
          showToast("Item deleted successfully");
          setIsItemModalOpen(false);
          refetchMenu();
        },
        onError: (err: any) => {
          showToast(err.message || "Failed to delete item", "error");
        },
      }
    );
  };

  const handleCreateCategory = () => {
    if (!newCatName.trim()) {
      showToast("Category name cannot be empty", "error");
      return;
    }
    const sortVal = parseInt(newCatSort) || 0;

    createCategoryMutation.mutate(
      {
        data: {
          name: newCatName,
          sortOrder: sortVal,
        },
      },
      {
        onSuccess: () => {
          showToast("Category created successfully");
          setIsCatModalOpen(false);
          setNewCatName("");
          setNewCatSort("");
          refetchCats();
        },
        onError: (err: any) => {
          showToast(err.message || "Failed to create category", "error");
        },
      }
    );
  };

  const categories = categoriesData?.data || [];
  const menuItemsList = menuData?.data || [];

    const filteredItems =
    activeCategory === "all"
      ? menuItemsList
      : menuItemsList.filter((item: any) => item.categoryId === activeCategory);

  if (isMenuLoading || isCatsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: tokens.colors.text.secondary }}>Loading Menu Operations...</Text>
      </View>
    );
  }

  const categoryOptions = categories.map((cat: any) => ({
    label: cat.name,
    value: cat.id,
  }));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Menu Management</Text>
          <Text style={styles.subtitle}>Manage categories, dishes, prices, and stock availability.</Text>
        </View>
        <View style={styles.actionRow}>
          <Button label="+ Add Category" onPress={() => setIsCatModalOpen(true)} variant="secondary" />
          <Button label="+ Add Dish" onPress={handleOpenCreate} variant="primary" style={{ marginLeft: tokens.spacing.md }} />
        </View>
      </View>

      {/* Main Content Layout */}
      <View style={styles.mainLayout}>
        {/* Sidebar categories */}
        <View style={styles.sidebar}>
          <Pressable
            onPress={() => setActiveCategory("all")}
            style={[styles.sidebarItem, activeCategory === "all" && styles.sidebarItemActive]}
          >
            <Text style={[styles.sidebarText, activeCategory === "all" && styles.sidebarTextActive]}>
              All Dishes ({menuItemsList.length})
            </Text>
          </Pressable>
          {categories.map((cat: any) => {
            const count = menuItemsList.filter((i: any) => i.categoryId === cat.id).length;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setActiveCategory(cat.id)}
                style={[styles.sidebarItem, activeCategory === cat.id && styles.sidebarItemActive]}
              >
                <Text style={[styles.sidebarText, activeCategory === cat.id && styles.sidebarTextActive]}>
                  {cat.name} ({count})
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Grid List */}
        <ScrollView style={styles.gridContainer} contentContainerStyle={styles.gridContent}>
          {filteredItems.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No menu dishes found in this category.</Text>
              <Button label="Create your first dish" onPress={handleOpenCreate} variant="outline" style={{ marginTop: tokens.spacing.md }} />
            </Card>
          ) : (
            <View style={styles.grid}>
              {filteredItems.map((item: any) => {
                const categoryName = categories.find((c: any) => c.id === item.categoryId)?.name || "Unknown";
                return (
                  <Card key={item.id} style={styles.dishCard}>
                    <View style={styles.dishHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.dishName}>{item.name}</Text>
                        <Text style={styles.dishCategory}>{categoryName}</Text>
                      </View>
                      <Text style={styles.dishPrice}>${parseFloat(item.price).toFixed(2)}</Text>
                    </View>
                    
                    <Text style={styles.dishDesc} numberOfLines={2}>
                      {item.description || "No description provided."}
                    </Text>

                    <View style={styles.dishFooter}>
                      <View style={styles.stockToggle}>
                        <Text style={[styles.stockLabel, !item.isAvailable && { color: tokens.colors.text.muted }]}>
                          {item.isAvailable ? "In Stock" : "Out of Stock"}
                        </Text>
                        <Switch
                          value={item.isAvailable}
                          onValueChange={(val) => handleToggleAvailability(item, val)}
                          trackColor={{ false: "#162238", true: "rgba(20, 184, 166, 0.4)" }}
                          thumbColor={item.isAvailable ? "#2dd4bf" : tokens.colors.text.secondary}
                        />
                      </View>
                      
                      <Button label="Edit" onPress={() => handleOpenEdit(item)} variant="outline" size="sm" />
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Dish Creation/Editing Modal */}
      <Modal
        visible={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        title={editingItem ? "Edit Dish Details" : "Create New Menu Dish"}
        footerActions={[
          ...(editingItem
            ? [
                {
                  label: "Delete Dish",
                  onPress: () => handleDeleteItem(editingItem.id),
                  variant: "danger" as const,
                  loading: deleteItemMutation.isPending,
                },
              ]
            : []),
          { label: "Cancel", onPress: () => setIsItemModalOpen(false), variant: "outline" as const },
          {
            label: editingItem ? "Update Details" : "Add to Menu",
            onPress: handleSaveItem,
            variant: "primary" as const,
            loading: createItemMutation.isPending || updateItemMutation.isPending,
          },
        ]}
      >
        <Input label="Dish Name" value={itemName} onChangeText={setItemName} placeholder="e.g. Pepperoni Pizza" />
        <Input label="Price ($)" value={itemPrice} onChangeText={setItemPrice} placeholder="e.g. 15.99" keyboardType="numeric" />
        <Select
          label="Category"
          value={itemCategoryId}
          onValueChange={setItemCategoryId}
          options={categoryOptions}
          placeholder="Select category"
        />
        <Input label="Description" value={itemDescription} onChangeText={setItemDescription} placeholder="Details about ingredients, portion, sizing..." />
        
        <View style={styles.modalSwitchRow}>
          <Text style={{ color: tokens.colors.text.primary, fontWeight: tokens.typography.weight.semibold }}>
            Available & In Stock
          </Text>
          <Switch
            value={itemAvailable}
            onValueChange={setItemAvailable}
            trackColor={{ false: "#162238", true: tokens.colors.brand.primary }}
          />
        </View>
      </Modal>

      {/* Category Creation Modal */}
      <Modal
        visible={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        title="Add Menu Category"
        footerActions={[
          { label: "Cancel", onPress: () => setIsCatModalOpen(false), variant: "outline" },
          {
            label: "Create Category",
            onPress: handleCreateCategory,
            variant: "primary",
            loading: createCategoryMutation.isPending,
          },
        ]}
      >
        <Input label="Category Name" value={newCatName} onChangeText={setNewCatName} placeholder="e.g. Starters, Sides, Pastas" />
        <Input label="Sort Order" value={newCatSort} onChangeText={setNewCatSort} placeholder="e.g. 1" keyboardType="numeric" />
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
  loadingContainer: {
    flex: 1,
    backgroundColor: tokens.colors.bg.default,
    justifyContent: "center",
    alignItems: "center",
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
  actionRow: {
    flexDirection: "row",
  },
  mainLayout: {
    flex: 1,
    flexDirection: "row",
  },
  sidebar: {
    width: 200,
    borderRightWidth: 1,
    borderRightColor: tokens.colors.border.default,
    backgroundColor: tokens.colors.bg.sidebar,
    padding: tokens.spacing.md,
  },
  sidebarItem: {
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    borderRadius: tokens.radius.md,
    marginBottom: tokens.spacing.xs,
  },
  sidebarItemActive: {
    backgroundColor: "rgba(249, 115, 22, 0.12)",
  },
  sidebarText: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    fontWeight: tokens.typography.weight.medium,
  },
  sidebarTextActive: {
    color: tokens.colors.brand.primary,
    fontWeight: tokens.typography.weight.bold,
  },
  gridContainer: {
    flex: 1,
  },
  gridContent: {
    padding: tokens.spacing.xl,
    paddingBottom: 80,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: tokens.spacing.xxxl,
  },
  emptyText: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.md,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing.lg,
  },
  dishCard: {
    width: "48%", // 2 columns
    minWidth: 280,
    flexGrow: 1,
  },
  dishHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: tokens.spacing.sm,
  },
  dishName: {
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
  },
  dishCategory: {
    fontSize: tokens.typography.size.xs,
    color: tokens.colors.brand.secondary,
    marginTop: 2,
  },
  dishPrice: {
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.brand.primary,
  },
  dishDesc: {
    color: tokens.colors.text.secondary,
    fontSize: tokens.typography.size.sm,
    lineHeight: 18,
    marginBottom: tokens.spacing.lg,
  },
  dishFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border.default,
    paddingTop: tokens.spacing.md,
  },
  stockToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing.sm,
  },
  stockLabel: {
    fontSize: tokens.typography.size.xs,
    color: "#2dd4bf",
    fontWeight: tokens.typography.weight.semibold,
  },
  modalSwitchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: tokens.spacing.md,
  },
});
export default MenuScreen;
