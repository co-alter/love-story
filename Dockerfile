# ===== Stage 1: deps =====
FROM node:22-alpine AS deps
WORKDIR /app

# 安装编译 pg (node-postgres) 所需的系统依赖
RUN apk add --no-cache libc6-compat python3 make g++

# 仅复制 lock 文件，利用 Docker 缓存层
COPY package.json package-lock.json ./
RUN npm ci

# ===== Stage 2: builder =====
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ===== Stage 3: runner =====
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# CloudBase 云托管要求监听 0.0.0.0，否则访问 503
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# 创建非 root 用户
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# standalone 产物 + 静态资源
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
