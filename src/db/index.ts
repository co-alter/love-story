import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

// 构建阶段（npm run build）CloudBase 尚未注入 DATABASE_URL，
// 不能在模块加载时抛错，否则页面数据收集会失败。
// Pool 构造本身不会立即建连，延迟到首次查询时校验环境变量即可。
export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
