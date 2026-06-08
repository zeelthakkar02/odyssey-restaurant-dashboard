import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useGetStats } from "api-client";
import { tokens, Card, Table, TableHeader, TableRow, TableCell } from "shared";

export const HomeScreen: React.FC = () => {
  const { data: statsData, isLoading } = useGetStats();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: tokens.colors.text.secondary }}>Loading Restaurant Analytics...</Text>
      </View>
    );
  }

  const stats = statsData?.data || {
    totalOrders: 0,
    totalRevenue: "0.00",
    pendingOrdersCount: 0,
    customerCount: 0,
    popularItems: [],
    revenueTrend: [],
  };

  // Find max revenue for scaling chart bars
  const maxRevenue = Math.max(
    ...stats.revenueTrend.map((t: any) => parseFloat(t.revenue) || 1),
    1
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Bistro Dashboard Overview</Text>
      <Text style={styles.subtitle}>Real-time restaurant KPIs, sales trends, and order volumes.</Text>

      {/* KPI Cards Grid */}
      <View style={styles.kpiGrid}>
        {[
          {
            label: "Gross Revenue",
            value: `$${parseFloat(stats.totalRevenue).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
            desc: "Lifetime sales volume",
            color: tokens.colors.brand.primary,
          },
          {
            label: "Total Orders",
            value: String(stats.totalOrders),
            desc: "Successful checkout count",
            color: tokens.colors.brand.secondary,
          },
          {
            label: "Pending Orders",
            value: String(stats.pendingOrdersCount),
            desc: "Awaiting staff response",
            color: tokens.colors.status.pending.text,
          },
          {
            label: "Customers CRM",
            value: String(stats.customerCount),
            desc: "Total client database size",
            color: tokens.colors.status.ready.text,
          },
        ].map((kpi, idx) => (
          <Card key={idx} style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
            <Text style={[styles.kpiValue, { color: kpi.color }]}>{kpi.value}</Text>
            <Text style={styles.kpiDesc}>{kpi.desc}</Text>
          </Card>
        ))}
      </View>

      {/* Charts & Trends */}
      <View style={styles.trendRow}>
        <Card style={styles.chartCard}>
          <Text style={styles.sectionTitle}>7-Day Revenue Trend</Text>
          <View style={styles.chartWrapper}>
            {stats.revenueTrend.map((day: any, idx: number) => {
              const val = parseFloat(day.revenue);
              const heightPercent = `${Math.max(10, Math.min(100, (val / maxRevenue) * 100))}%`;
              return (
                <View key={idx} style={styles.chartBarCol}>
                  <View style={styles.barTooltip}>
                    <Text style={styles.tooltipText}>${val.toFixed(0)}</Text>
                    <Text style={styles.tooltipSubText}>{day.orderCount} ord</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height: heightPercent as any }]} />
                  </View>
                  <Text style={styles.barLabel}>{day.date}</Text>
                </View>
              );
            })}
          </View>
        </Card>
      </View>

      {/* Popular Items & Details */}
      <View style={styles.detailsGrid}>
        {/* Top Items */}
        <Card style={styles.detailsColumn}>
          <Text style={styles.sectionTitle}>Popular Menu Dishes</Text>
          {stats.popularItems.length === 0 ? (
            <Text style={{ color: tokens.colors.text.muted }}>No menu orders recorded yet.</Text>
          ) : (
            <Table>
              <TableHeader>
                <TableCell flex={2} isHeader>Dish Name</TableCell>
                <TableCell flex={1} isHeader align="center">Sold</TableCell>
                <TableCell flex={1.2} isHeader align="right">Revenue</TableCell>
              </TableHeader>
              {stats.popularItems.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell flex={2}>
                    <Text style={styles.itemNameText}>{item.name}</Text>
                  </TableCell>
                  <TableCell flex={1} align="center">
                    <Text style={{ fontWeight: "700", color: tokens.colors.text.primary }}>{item.quantitySold}</Text>
                  </TableCell>
                  <TableCell flex={1.2} align="right">
                    <Text style={styles.itemRevenueText}>${parseFloat(item.revenueGenerated).toFixed(2)}</Text>
                  </TableCell>
                </TableRow>
              ))}
            </Table>
          )}
        </Card>
      </View>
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
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.spacing.lg,
    marginBottom: tokens.spacing.xl,
  },
  kpiCard: {
    flex: 1,
    minWidth: 200,
  },
  kpiLabel: {
    fontSize: tokens.typography.size.xs,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: tokens.typography.weight.bold,
    marginVertical: tokens.spacing.xs,
  },
  kpiDesc: {
    fontSize: tokens.typography.size.xs,
    color: tokens.colors.text.muted,
  },
  trendRow: {
    flexDirection: "row",
    gap: tokens.spacing.lg,
    marginBottom: tokens.spacing.xl,
  },
  chartCard: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: tokens.typography.size.md,
    fontWeight: tokens.typography.weight.bold,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    paddingBottom: tokens.spacing.xs,
  },
  chartWrapper: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 180,
    paddingTop: 32,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border.default,
    paddingBottom: tokens.spacing.xs,
  },
  chartBarCol: {
    alignItems: "center",
    width: "12%",
    height: "100%",
    justifyContent: "flex-end",
    position: "relative",
  },
  barTrack: {
    width: 14,
    height: "75%",
    backgroundColor: tokens.colors.bg.input,
    borderRadius: tokens.radius.full,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    backgroundColor: tokens.colors.brand.primary,
    borderRadius: tokens.radius.full,
  },
  barLabel: {
    color: tokens.colors.text.secondary,
    fontSize: 10,
    marginTop: tokens.spacing.sm,
  },
  barTooltip: {
    position: "absolute",
    top: 0,
    backgroundColor: tokens.colors.bg.surfaceHover,
    borderRadius: tokens.radius.xs,
    paddingVertical: 2,
    paddingHorizontal: 6,
    alignItems: "center",
    borderWidth: 1,
    borderColor: tokens.colors.border.light,
  },
  tooltipText: {
    color: tokens.colors.text.primary,
    fontSize: 9,
    fontWeight: "bold",
  },
  tooltipSubText: {
    color: tokens.colors.text.muted,
    fontSize: 7,
  },
  detailsGrid: {
    flexDirection: "row",
    gap: tokens.spacing.lg,
  },
  detailsColumn: {
    flex: 1,
  },
  itemNameText: {
    fontWeight: "600",
    color: tokens.colors.text.primary,
  },
  itemRevenueText: {
    fontWeight: "600",
    color: tokens.colors.brand.primary,
  },
});
export default HomeScreen;
