import { users, spins, type User, type InsertUser, type Spin, type InsertSpin } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(id: number, balance: number): Promise<void>;
  createSpin(spin: InsertSpin): Promise<Spin>;
  getUserSpins(userId: number): Promise<Spin[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserBalance(id: number, balance: number): Promise<void> {
    await db.update(users).set({ balance }).where(eq(users.id, id));
  }

  async createSpin(insertSpin: InsertSpin): Promise<Spin> {
    const [spin] = await db.insert(spins).values(insertSpin).returning();
    return spin;
  }

  async getUserSpins(userId: number): Promise<Spin[]> {
    return await db.select().from(spins).where(eq(spins.userId, userId));
  }
}

export const storage = new DatabaseStorage();
