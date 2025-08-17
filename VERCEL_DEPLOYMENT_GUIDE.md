# Vercel 子路径部署方案实施指南

## 项目概述

本指南详细说明如何将手势绘图项目部署到 Vercel，并配置为在单域名的子路径 `/draw/` 下运行。

## 已完成的配置修改

### 1. Vite 配置修改

**文件**: `vite.config.ts`

```typescript
export default defineConfig({
  plugins: [react()],
  base: '/draw/', // 设置子路径
  server: {
    host: true,
    port: 3000
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
```

### 2. React Router 配置

**文件**: `src/main.tsx`

```typescript
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename="/draw"> {/* 设置路由基础路径 */}
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
```

### 3. Vercel 配置文件

**文件**: `vercel.json`

```json
{
  "rewrites": [
    {
      "source": "/draw/(.*)",
      "destination": "/draw/$1"
    },
    {
      "source": "/draw",
      "destination": "/draw/index.html"
    }
  ],
  "routes": [
    {
      "src": "/draw/(.*)",
      "dest": "/draw/$1"
    },
    {
      "src": "/draw",
      "dest": "/draw/index.html"
    }
  ],
  "trailingSlash": false,
  "cleanUrls": true,
  "headers": [
    {
      "source": "/draw/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

## Vercel 部署步骤

### 步骤 1: 准备代码仓库

1. 确保所有修改已提交到 Git 仓库
2. 推送代码到 GitHub/GitLab/Bitbucket

```bash
git add .
git commit -m "配置 Vercel 子路径部署"
git push origin main
```

### 步骤 2: 连接 Vercel

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 "New Project"
3. 选择你的 Git 仓库
4. 点击 "Import"

### 步骤 3: 配置项目设置

**构建设置**:
- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

**环境变量** (如需要):
- 在 Vercel Dashboard 中添加必要的环境变量

### 步骤 4: 部署项目

1. 点击 "Deploy" 开始部署
2. 等待构建完成
3. 部署成功后，项目将在 `https://your-project.vercel.app/draw/` 访问

### 步骤 5: 配置自定义域名

1. 在 Vercel Dashboard 中进入项目设置
2. 点击 "Domains" 标签
3. 添加你的自定义域名
4. 配置 DNS 记录指向 Vercel

**DNS 配置示例**:
```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
```

## 多项目部署架构

### 域名结构

```
yourdomain.com/
├── /draw/          # 手势绘图应用 (当前项目)
├── /blog/          # 博客项目
├── /docs/          # 文档项目
└── /portfolio/     # 作品集项目
```

### 其他项目配置

对于其他项目，需要类似的配置：

**博客项目** (`/blog/`):
```typescript
// vite.config.ts
export default defineConfig({
  base: '/blog/',
  // ...
})

// main.tsx
<BrowserRouter basename="/blog">
```

**文档项目** (`/docs/`):
```typescript
// vite.config.ts
export default defineConfig({
  base: '/docs/',
  // ...
})

// main.tsx
<BrowserRouter basename="/docs">
```

## 验证部署

### 本地测试

1. 运行开发服务器:
```bash
npm run dev
```

2. 访问 `http://localhost:3000/draw/` 验证路径正确

### 生产环境测试

1. 构建项目:
```bash
npm run build
```

2. 预览构建结果:
```bash
npm run preview
```

3. 访问 `http://localhost:4173/draw/` 验证构建结果

## 常见问题解决

### 1. 路由 404 错误

**问题**: 直接访问子路径时出现 404
**解决**: 确保 `vercel.json` 中的重写规则正确配置

### 2. 静态资源加载失败

**问题**: CSS/JS 文件路径错误
**解决**: 检查 `vite.config.ts` 中的 `base` 配置

### 3. React Router 路由错误

**问题**: 页面跳转不正确
**解决**: 确保 `BrowserRouter` 的 `basename` 属性正确设置

## 性能优化建议

### 1. 缓存策略

```json
{
  "headers": [
    {
      "source": "/draw/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### 2. 压缩优化

```json
{
  "functions": {
    "app/api/**/*.js": {
      "maxDuration": 30
    }
  }
}
```

### 3. 预加载关键资源

在 `index.html` 中添加:
```html
<link rel="preload" href="/draw/assets/main.js" as="script">
<link rel="preload" href="/draw/assets/main.css" as="style">
```

## 监控和分析

### Vercel Analytics

1. 在 Vercel Dashboard 中启用 Analytics
2. 安装 `@vercel/analytics` 包:
```bash
npm install @vercel/analytics
```

3. 在应用中集成:
```typescript
import { Analytics } from '@vercel/analytics/react'

function App() {
  return (
    <>
      {/* 你的应用组件 */}
      <Analytics />
    </>
  )
}
```

## 总结

通过以上配置，你的手势绘图项目现在可以:

1. ✅ 在 `/draw/` 子路径下正常运行
2. ✅ 支持 React Router 路由
3. ✅ 正确加载静态资源
4. ✅ 与其他项目共享同一域名
5. ✅ 支持 Vercel 的所有优化功能

部署完成后，你的应用将在 `https://yourdomain.com/draw/` 下可访问。