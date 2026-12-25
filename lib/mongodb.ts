import dns from "node:dns";
import { Db, MongoClient, type MongoClientOptions } from "mongodb";

const options: MongoClientOptions = {
  serverSelectionTimeoutMS: 10_000,
};

let client: MongoClient | undefined;
let clientPromise: Promise<MongoClient> | undefined;
let dnsReady: Promise<void> | undefined;

function mongoSrvHost(uri: string): string | null {
  if (!uri.startsWith("mongodb+srv://")) return null;
  const host = uri.split("@")[1]?.split("/")[0]?.split("?")[0]?.trim();
  return host || null;
}

/** Some local resolvers fail Atlas SRV lookups; fall back to public DNS. */
async function prepareMongoDns(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return;
  const host = mongoSrvHost(uri);
  if (!host) return;
  const name = `_mongodb._tcp.${host}`;
  try {
    await dns.promises.resolveSrv(name);
  } catch {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    await dns.promises.resolveSrv(name);
  }
}

function ensureMongoDns(): Promise<void> {
  if (!dnsReady) dnsReady = prepareMongoDns();
  return dnsReady;
}

function getClientPromise(): Promise<MongoClient> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (clientPromise) return clientPromise;
  if (process.env.NODE_ENV === "development") {
    const g = globalThis as typeof globalThis & {
      _mboachess_mongoClient?: Promise<MongoClient>;
    };
    if (!g._mboachess_mongoClient) {
      client = new MongoClient(uri, options);
      g._mboachess_mongoClient = client.connect();
    }
    clientPromise = g._mboachess_mongoClient;
  } else {
    client = new MongoClient(uri, options);
    clientPromise = client.connect();
  }
  return clientPromise;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb(): Promise<Db | null> {
  await ensureMongoDns();
  const p = getClientPromise();
  if (!p) return null;
  const c = await p;
  const name = process.env.MONGODB_DB_NAME || "mboachess";
  return c.db(name);
}
