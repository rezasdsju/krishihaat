import "dotenv/config";
import { randomBytes, scrypt } from "node:crypto";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { getServerEnv } from "../config/env.js";
import {
  BatchModel,
  BATCH_STATUSES,
} from "../modules/batch/batch.model.js";
import { CropModel, CROP_CATEGORIES } from "../modules/crop/crop.model.js";
import {
  ORDER_PAYMENT_STATUSES,
  ORDER_STATUSES,
  OrderModel,
} from "../modules/order/order.model.js";
import {
  PAYMENT_STATUSES,
  PaymentModel,
} from "../modules/payment/payment.model.js";

type Database = NonNullable<typeof mongoose.connection.db>;

type SeedRole = "user" | "operator" | "admin";
type SeedAccountKey = "admin" | "operator1" | "operator2" | "buyer";

interface SeedAccount {
  key: SeedAccountKey;
  name: string;
  email: string;
  password: string;
  role: SeedRole;
  phone: string;
  district: string;
  address: string;
  farmName: string;
}

interface SeedCrop {
  name: string;
  category: (typeof CROP_CATEGORIES)[number];
  image: string;
  season: string;
  description: string;
}

interface SeedBatch {
  title: string;
  cropName: string;
  operatorKey: "operator1" | "operator2";
  description: string;
  image: string;
  district: string;
  harvestInDays: number;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: (typeof BATCH_STATUSES)[number];
}

interface SeedOrder {
  tranId: string;
  batchTitle: string;
  quantityKg: number;
  status: (typeof ORDER_STATUSES)[number];
  paymentStatus: (typeof ORDER_PAYMENT_STATUSES)[number];
  paymentStatusRecord: (typeof PAYMENT_STATUSES)[number];
  cardType: string;
}

interface SeedCropRecord {
  _id: mongoose.Types.ObjectId;
  name: string;
  category: (typeof CROP_CATEGORIES)[number];
}

interface SeedBatchRecord {
  _id: mongoose.Types.ObjectId;
  title: string;
  cropName: string;
  image: string;
  harvestDate: Date;
  operatorEmail: string;
  farmName: string;
  pricePerKg: number;
  deliveryCharge: number;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const seedAccounts: SeedAccount[] = [
  {
    key: "admin",
    name: "KrishiHaat Admin",
    email:
      process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase() ||
      "admin@krishihaat.com",
    password: process.env.SEED_ADMIN_PASSWORD?.trim() || "Admin@1234",
    role: "admin",
    phone: "01700000001",
    district: "Dhaka",
    address: "KrishiHaat Head Office, Dhanmondi, Dhaka",
    farmName: "",
  },
  {
    key: "operator1",
    name: "Rahim Uddin",
    email:
      process.env.SEED_OPERATOR_EMAIL?.trim().toLowerCase() ||
      "operator@krishihaat.com",
    password: process.env.SEED_OPERATOR_PASSWORD?.trim() || "Operator@1234",
    role: "operator",
    phone: "01700000002",
    district: "Rajshahi",
    address: "Charghat, Rajshahi",
    farmName: "Barind Mango Growers",
  },
  {
    key: "operator2",
    name: "Karim Sheikh",
    email:
      process.env.SEED_OPERATOR2_EMAIL?.trim().toLowerCase() ||
      "operator2@krishihaat.com",
    password: process.env.SEED_OPERATOR2_PASSWORD?.trim() || "Operator@1234",
    role: "operator",
    phone: "01700000003",
    district: "Rajshahi",
    address: "Paba, Rajshahi",
    farmName: "Padma Fresh Agro",
  },
  {
    key: "buyer",
    name: "Nusrat Jahan",
    email:
      process.env.SEED_BUYER_EMAIL?.trim().toLowerCase() ||
      "buyer@krishihaat.com",
    password: process.env.SEED_BUYER_PASSWORD?.trim() || "Buyer@1234",
    role: "user",
    phone: "01700000004",
    district: "Dhaka",
    address: "House 12, Road 5, Dhanmondi, Dhaka",
    farmName: "",
  },
];

const seedCrops: SeedCrop[] = [
  {
    name: "Himsagar Mango",
    category: "Fruit",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    season: "Summer",
    description:
      "Sweet, fiberless Rajshahi Himsagar mangoes harvested at peak ripeness.",
  },
  {
    name: "Langra Mango",
    category: "Fruit",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    season: "Summer",
    description:
      "Fragrant green-skinned Langra mangoes with a rich, tangy-sweet taste.",
  },
  {
    name: "Bombai Litchi",
    category: "Fruit",
    image:
      "https://images.unsplash.com/photo-1593351415075-3bac9f45c877?auto=format&fit=crop&w=1200&q=80",
    season: "Summer",
    description:
      "Juicy Bombai litchis picked fresh from Rajshahi and Dinajpur orchards.",
  },
  {
    name: "Gobindobhog Rice",
    category: "Rice & Grain",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
    season: "Winter",
    description:
      "Aromatic short-grain Gobindobhog rice, ideal for polao and payesh.",
  },
  {
    name: "Miniket Rice",
    category: "Rice & Grain",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
    season: "Year-round",
    description:
      "Clean, slender-grain Miniket rice sourced directly from local mills.",
  },
  {
    name: "Bogura Potatoes",
    category: "Vegetable",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1200&q=80",
    season: "Winter",
    description:
      "Freshly dug Bogura potatoes with firm texture and natural sweetness.",
  },
  {
    name: "Winter Cauliflower",
    category: "Vegetable",
    image:
      "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=1200&q=80",
    season: "Winter",
    description:
      "Tight, white cauliflower heads harvested from cold-season vegetable farms.",
  },
  {
    name: "Padma Rui Fish",
    category: "Fish",
    image:
      "https://images.unsplash.com/photo-1544943910-4c1dc44aab44?auto=format&fit=crop&w=1200&q=80",
    season: "Year-round",
    description:
      "Freshwater Rui fish raised in Padma-fed ponds and harvested on order.",
  },
  {
    name: "Sundarban Honey",
    category: "Honey & Dairy",
    image:
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1200&q=80",
    season: "Spring",
    description:
      "Raw, unfiltered wild-flower honey collected from Sundarban mangrove forests.",
  },
  {
    name: "Tangail Mustard Seed",
    category: "Spice",
    image:
      "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80",
    season: "Winter",
    description:
      "Small-batch Tangail mustard seeds for pungent fresh mustard oil.",
  },
];

const seedBatches: SeedBatch[] = [
  {
    title: "Rajshahi Himsagar Mango - Premium Harvest",
    cropName: "Himsagar Mango",
    operatorKey: "operator1",
    description:
      "Tree-ripened Himsagar mangoes from our Charghat orchards, hand-picked and packed in ventilated crates.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: 20,
    totalKg: 2000,
    availableKg: 1980,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "open",
  },
  {
    title: "Rajshahi Langra Mango - Sold Out Lot",
    cropName: "Langra Mango",
    operatorKey: "operator1",
    description:
      "A limited early-season Langra lot that sold out quickly among pre-order buyers.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: 28,
    totalKg: 1400,
    availableKg: 0,
    pricePerKg: 110,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "open",
  },
  {
    title: "Barind Bombai Litchi - Morning Picked",
    cropName: "Bombai Litchi",
    operatorKey: "operator1",
    description:
      "Morning-picked Bombai litchis packed the same day to keep their juicy sweetness intact.",
    image:
      "https://images.unsplash.com/photo-1593351415075-3bac9f45c877?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: 15,
    totalKg: 800,
    availableKg: 790,
    pricePerKg: 220,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "open",
  },
  {
    title: "Padma Fresh Litchi - Farmer Direct",
    cropName: "Bombai Litchi",
    operatorKey: "operator2",
    description:
      "Farmer-direct litchi bunches with natural aroma, chilled before dispatch across Bangladesh.",
    image:
      "https://images.unsplash.com/photo-1593351415075-3bac9f45c877?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: 18,
    totalKg: 600,
    availableKg: 585,
    pricePerKg: 200,
    minOrderKg: 5,
    deliveryCharge: 110,
    status: "open",
  },
  {
    title: "Gobindobhog Aromatic Rice - Winter Reserve",
    cropName: "Gobindobhog Rice",
    operatorKey: "operator2",
    description:
      "Small-mill processed Gobindobhog rice with full aroma, cleaned and stone-free.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
    district: "Natore",
    harvestInDays: 45,
    totalKg: 3000,
    availableKg: 2975,
    pricePerKg: 95,
    minOrderKg: 10,
    deliveryCharge: 130,
    status: "open",
  },
  {
    title: "Sundarban Raw Honey - Unfiltered",
    cropName: "Sundarban Honey",
    operatorKey: "operator2",
    description:
      "Raw wild-flower honey collected by local collectors from Sundarban forest edges.",
    image:
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1200&q=80",
    district: "Khulna",
    harvestInDays: 25,
    totalKg: 120,
    availableKg: 116,
    pricePerKg: 650,
    minOrderKg: 1,
    deliveryCharge: 80,
    status: "open",
  },
  {
    title: "Bogura Winter Potatoes - Fresh Stock",
    cropName: "Bogura Potatoes",
    operatorKey: "operator2",
    description:
      "Freshly harvested Bogura potatoes graded and bagged for families and small shops.",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1200&q=80",
    district: "Bogura",
    harvestInDays: 10,
    totalKg: 1500,
    availableKg: 1500,
    pricePerKg: 32,
    minOrderKg: 20,
    deliveryCharge: 150,
    status: "open",
  },
  {
    title: "Padma Fresh Rui Fish - Sold Out Catch",
    cropName: "Padma Rui Fish",
    operatorKey: "operator2",
    description:
      "Fresh pond-raised Rui fish harvested after pre-orders close; this catch is fully booked.",
    image:
      "https://images.unsplash.com/photo-1544943910-4c1dc44aab44?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: 6,
    totalKg: 500,
    availableKg: 0,
    pricePerKg: 280,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "open",
  },
  {
    title: "Rajshahi Himsagar Mango - Dispatched Lot",
    cropName: "Himsagar Mango",
    operatorKey: "operator1",
    description:
      "A pre-order mango lot already packed and dispatched to buyers with care.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: -8,
    totalKg: 1000,
    availableKg: 960,
    pricePerKg: 115,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "dispatched",
  },
  {
    title: "Padma Litchi - Delivered Early Batch",
    cropName: "Bombai Litchi",
    operatorKey: "operator2",
    description:
      "An early-season litchi batch successfully delivered to happy pre-order buyers.",
    image:
      "https://images.unsplash.com/photo-1593351415075-3bac9f45c877?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: -30,
    totalKg: 500,
    availableKg: 475,
    pricePerKg: 190,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "delivered",
  },
  {
    title: "Gobindobhog Rice - Delivered Winter Lot",
    cropName: "Gobindobhog Rice",
    operatorKey: "operator2",
    description:
      "A delivered winter rice batch from our partner farmers in Natore.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
    district: "Natore",
    harvestInDays: -35,
    totalKg: 1200,
    availableKg: 1175,
    pricePerKg: 90,
    minOrderKg: 10,
    deliveryCharge: 150,
    status: "delivered",
  },
  {
    title: "Barind Langra Mango - Storm Damaged (Cancelled)",
    cropName: "Langra Mango",
    operatorKey: "operator1",
    description:
      "This batch was cancelled after storm damage; affected paid orders remain refund pending.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    district: "Rajshahi",
    harvestInDays: 12,
    totalKg: 900,
    availableKg: 900,
    pricePerKg: 110,
    minOrderKg: 5,
    deliveryCharge: 100,
    status: "cancelled",
  },
];

const seedOrders: SeedOrder[] = [
  {
    tranId: "KH-SEED-ORDER-001",
    batchTitle: "Rajshahi Himsagar Mango - Premium Harvest",
    quantityKg: 20,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
  },
  {
    tranId: "KH-SEED-ORDER-002",
    batchTitle: "Barind Bombai Litchi - Morning Picked",
    quantityKg: 10,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "Nagad",
  },
  {
    tranId: "KH-SEED-ORDER-003",
    batchTitle: "Padma Fresh Litchi - Farmer Direct",
    quantityKg: 15,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
  },
  {
    tranId: "KH-SEED-ORDER-004",
    batchTitle: "Gobindobhog Aromatic Rice - Winter Reserve",
    quantityKg: 25,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "VISA",
  },
  {
    tranId: "KH-SEED-ORDER-005",
    batchTitle: "Sundarban Raw Honey - Unfiltered",
    quantityKg: 4,
    status: "confirmed",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
  },
  {
    tranId: "KH-SEED-ORDER-006",
    batchTitle: "Rajshahi Himsagar Mango - Dispatched Lot",
    quantityKg: 40,
    status: "dispatched",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
  },
  {
    tranId: "KH-SEED-ORDER-007",
    batchTitle: "Padma Litchi - Delivered Early Batch",
    quantityKg: 25,
    status: "delivered",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "VISA",
  },
  {
    tranId: "KH-SEED-ORDER-008",
    batchTitle: "Gobindobhog Rice - Delivered Winter Lot",
    quantityKg: 25,
    status: "delivered",
    paymentStatus: "paid",
    paymentStatusRecord: "VALID",
    cardType: "Nagad",
  },
  {
    tranId: "KH-SEED-ORDER-009",
    batchTitle: "Barind Langra Mango - Storm Damaged (Cancelled)",
    quantityKg: 10,
    status: "cancelled",
    paymentStatus: "refund_pending",
    paymentStatusRecord: "VALID",
    cardType: "bKash",
  },
  {
    tranId: "KH-SEED-ORDER-010",
    batchTitle: "Bogura Winter Potatoes - Fresh Stock",
    quantityKg: 30,
    status: "failed",
    paymentStatus: "unpaid",
    paymentStatusRecord: "FAILED",
    cardType: "bKash",
  },
  {
    tranId: "KH-SEED-ORDER-011",
    batchTitle: "Bogura Winter Potatoes - Fresh Stock",
    quantityKg: 20,
    status: "failed",
    paymentStatus: "unpaid",
    paymentStatusRecord: "CANCELLED",
    cardType: "VISA",
  },
];

function hashBetterAuthPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString("hex");

    scrypt(
      password.normalize("NFKC"),
      salt,
      64,
      {
        N: 16384,
        r: 16,
        p: 1,
        maxmem: 128 * 16384 * 16 * 2,
      },
      (error, key) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(`${salt}:${key.toString("hex")}`);
      },
    );
  });
}

async function upsertAuthAccount(db: Database, account: SeedAccount) {
  const now = new Date();
  const existingUser = await db
    .collection("user")
    .findOne({ email: account.email });
  const userId = existingUser?._id ?? new mongoose.Types.ObjectId();

  await db.collection("user").updateOne(
    { _id: userId },
    {
      $set: {
        name: account.name,
        email: account.email,
        emailVerified: true,
        image: "",
        role: account.role,
        phone: account.phone,
        district: account.district,
        address: account.address,
        farmName: account.role === "operator" ? account.farmName : "",
        isVerified: account.role === "operator",
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true },
  );

  const passwordHash = await hashBetterAuthPassword(account.password);

  await db.collection("account").updateOne(
    { userId, providerId: "credential" },
    {
      $set: {
        accountId: String(userId),
        password: passwordHash,
        updatedAt: now,
      },
      $setOnInsert: {
        _id: new mongoose.Types.ObjectId(),
        createdAt: now,
      },
    },
    { upsert: true },
  );

  return {
    userId,
    email: account.email,
    name: account.name,
    account,
  };
}

async function seed() {
  const env = getServerEnv();

  if (!env.mongoUri) {
    throw new Error("MONGODB_URI is required to seed the database");
  }

  await connectDatabase(env.mongoUri, env.mongoDbName);

  try {
    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("Database connection is not ready");
    }

    const accountRecords = new Map<
      SeedAccountKey,
      Awaited<ReturnType<typeof upsertAuthAccount>>
    >();

    for (const account of seedAccounts) {
      const record = await upsertAuthAccount(db, account);
      accountRecords.set(account.key, record);
    }

    const cropRecords = new Map<string, SeedCropRecord>();

    for (const crop of seedCrops) {
      const savedCrop = await CropModel.findOneAndUpdate(
        { name: crop.name },
        {
          $set: {
            name: crop.name,
            category: crop.category,
            image: crop.image,
            season: crop.season,
            description: crop.description,
            isActive: true,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        },
      );

      if (!savedCrop) {
        throw new Error(`Failed to seed crop: ${crop.name}`);
      }

      cropRecords.set(crop.name, {
        _id: savedCrop._id,
        name: savedCrop.name,
        category: savedCrop.category,
      });
    }

    const batchRecords = new Map<string, SeedBatchRecord>();

    for (const item of seedBatches) {
      const crop = cropRecords.get(item.cropName);
      const operator = accountRecords.get(item.operatorKey);

      if (!crop || !operator) {
        throw new Error(`Missing crop or operator for batch: ${item.title}`);
      }

      const harvestDate = new Date(
        Date.now() + item.harvestInDays * DAY_IN_MS,
      );

      const savedBatch = await BatchModel.findOneAndUpdate(
        { title: item.title, operatorEmail: operator.email },
        {
          $set: {
            cropId: crop._id,
            cropName: crop.name,
            category: crop.category,
            title: item.title,
            description: item.description,
            image: item.image,
            district: item.district,
            harvestDate,
            totalKg: item.totalKg,
            availableKg: item.availableKg,
            pricePerKg: item.pricePerKg,
            minOrderKg: item.minOrderKg,
            deliveryCharge: item.deliveryCharge,
            status: item.status,
            operatorName: operator.name,
            operatorEmail: operator.email,
            farmName: operator.account.farmName,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        },
      );

      if (!savedBatch) {
        throw new Error(`Failed to seed batch: ${item.title}`);
      }

      batchRecords.set(item.title, {
        _id: savedBatch._id,
        title: savedBatch.title,
        cropName: savedBatch.cropName,
        image: savedBatch.image,
        harvestDate: savedBatch.harvestDate,
        operatorEmail: savedBatch.operatorEmail,
        farmName: savedBatch.farmName,
        pricePerKg: savedBatch.pricePerKg,
        deliveryCharge: savedBatch.deliveryCharge,
      });
    }

    const buyer = accountRecords.get("buyer");

    if (!buyer) {
      throw new Error("Buyer account is missing");
    }

    for (const item of seedOrders) {
      const batch = batchRecords.get(item.batchTitle);

      if (!batch) {
        throw new Error(`Missing batch for order: ${item.tranId}`);
      }

      const totalAmount =
        item.quantityKg * batch.pricePerKg + batch.deliveryCharge;

      const savedOrder = await OrderModel.findOneAndUpdate(
        { tranId: item.tranId },
        {
          $set: {
            batchId: batch._id,
            batchTitle: batch.title,
            cropName: batch.cropName,
            image: batch.image,
            harvestDate: batch.harvestDate,
            operatorEmail: batch.operatorEmail,
            farmName: batch.farmName,
            buyerName: buyer.name,
            buyerEmail: buyer.email,
            buyerPhone: buyer.account.phone,
            deliveryAddress: buyer.account.address,
            deliveryDistrict: buyer.account.district,
            quantityKg: item.quantityKg,
            pricePerKg: batch.pricePerKg,
            deliveryCharge: batch.deliveryCharge,
            totalAmount,
            status: item.status,
            paymentStatus: item.paymentStatus,
            tranId: item.tranId,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        },
      );

      if (!savedOrder) {
        throw new Error(`Failed to seed order: ${item.tranId}`);
      }

      await PaymentModel.findOneAndUpdate(
        { tranId: item.tranId },
        {
          $set: {
            orderId: savedOrder._id,
            batchId: batch._id,
            tranId: item.tranId,
            valId:
              item.paymentStatusRecord === "VALID"
                ? `SEED-VAL-${item.tranId}`
                : "",
            amount: totalAmount,
            currency: "BDT",
            status: item.paymentStatusRecord,
            cardType: item.cardType,
            buyerEmail: buyer.email,
            operatorEmail: batch.operatorEmail,
            cropName: batch.cropName,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        },
      );
    }

    console.log(
      `Seed complete: ${seedCrops.length} crops, ${seedAccounts.length} accounts (2 verified operators), ${seedBatches.length} batches, ${seedOrders.length} orders/payments.`,
    );
    console.log(
      `Seed accounts: ${seedAccounts.map((account) => account.email).join(", ")}`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

void seed().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
