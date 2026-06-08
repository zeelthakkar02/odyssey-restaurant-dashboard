// Centralised types for the restaurant application

export interface UserSession {
  id: string;
  role: "admin" | "staff";
  name: string;
}

export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";
