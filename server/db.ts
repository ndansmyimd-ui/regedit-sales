import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, transactions, InsertTransaction, Transaction } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.id) {
    throw new Error("User ID is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      id: user.id,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role === undefined) {
      if (user.id === ENV.ownerId) {
        user.role = 'admin';
        values.role = 'admin';
        updateSet.role = 'admin';
      }
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUser(id: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Funções para transações
export async function createTransaction(transaction: InsertTransaction): Promise<Transaction> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.insert(transactions).values(transaction);
  
  const result = await db.select().from(transactions).where(eq(transactions.id, transaction.id!)).limit(1);
  
  if (result.length === 0) {
    throw new Error("Failed to create transaction");
  }
  
  return result[0];
}

export async function getTransaction(id: string): Promise<Transaction | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get transaction: database not available");
    return undefined;
  }

  const result = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getTransactionByTransactionId(transactionId: string): Promise<Transaction | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get transaction: database not available");
    return undefined;
  }

  const result = await db.select().from(transactions).where(eq(transactions.transactionId, transactionId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateTransactionStatus(
  id: string, 
  status: "pending" | "paid" | "expired" | "cancelled"
): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(transactions).set({ status }).where(eq(transactions.id, id));
}

export async function updateTransactionNotificationSent(id: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(transactions).set({ notificationSent: "yes" }).where(eq(transactions.id, id));
}

