# 给AI助手的项目学习指南

## 📌 致AI助手

你好！请按照以下步骤系统地学习这个项目。

---

## 第一阶段：快速概览（10分钟）

### 1.1 阅读项目文档

首先阅读项目主文档，了解项目全貌：
```
PROJECT_DOCUMENTATION.md
```

这个文档包含：
- 项目概述和技术栈
- 数据库表结构
- 核心业务逻辑
- API接口列表
- 常见问题

### 1.2 了解目录结构

项目分为两个主要部分：
```
saas/
├── backend/     # 后端（Node.js + Express + SQLite）
└── frontend/    # 前端（React + TypeScript + Ant Design）
```

---

## 第二阶段：后端学习（20分钟）

### 2.1 核心文件清单

按以下顺序学习：

**Step 1: 入口文件**
```
saas/backend/src/index.js
```
- 理解应用启动流程
- 数据库初始化
- 中间件配置

**Step 2: 数据库连接**
```
saas/backend/src/db.js
```
- 使用 better-sqlite3
- 数据库配置和连接

**Step 3: API路由和业务逻辑（最重要！）**
```
saas/backend/src/api.js
```
- 这是核心文件，包含所有业务逻辑
- 包含：登录认证、订单管理、商品映射、来源配置、统计功能
- **重点理解**：
  - JWT认证流程
  - CSV导入逻辑
  - 商品名称匹配算法
  - 统计计算公式

**Step 4: 配置文件**
```
saas/backend/src/config.js
```
- 端口配置
- 数据库路径
- CORS配置

**Step 5: 数据库迁移**
```
saas/backend/src/migrate.js
saas/backend/migrations/
```
- 理解表结构创建流程
- 按序号执行迁移文件

### 2.2 关键业务逻辑理解

**订单导入流程**：
```
1. 用户配置来源（字段映射） → order_sources表
2. 上传CSV文件
3. 后端解析CSV → 预览前5行
4. 确认导入 → 批量写入orders表
5. 同步商品名称 → 更新product_unified_name字段
```

**商品名称匹配算法**：
```javascript
// 标准化函数
normalizeName(name) {
  return name
    .replace(/[\s\n\r\t]+/g, '')  // 移除所有空白
    .trim()
    .toLowerCase()                  // 转小写
}
```

**统计公式**：
```sql
销售数量 = quantity - refund_quantity
销售金额 = paid_amount - refund_amount
```

---

## 第三阶段：前端学习（20分钟）

### 3.1 核心文件清单

**Step 1: 入口和路由**
```
saas/frontend/src/App.tsx
saas/frontend/src/main.tsx
```

**Step 2: API配置**
```
saas/frontend/src/lib/api.ts
saas/frontend/src/lib/orderApi.ts
```
- 理解API调用封装
- 接口类型定义

**Step 3: 页面组件**（按重要性排序）

1. **登录页**
   ```
   saas/frontend/src/pages/Login.tsx
   ```

2. **订单列表**
   ```
   saas/frontend/src/pages/TenantOrderList.tsx
   ```
   - 订单展示、同步、导出

3. **订单导入**
   ```
   saas/frontend/src/pages/TenantOrderImport.tsx
   ```
   - CSV上传、预览、导入

4. **商品映射**
   ```
   saas/frontend/src/pages/ProductMappingList.tsx
   ```
   - 映射关系管理

5. **来源配置**
   ```
   saas/frontend/src/pages/OrderSourceList.tsx
   ```
   - 字段映射配置、退货条件设置

6. **统计页面**
   ```
   saas/frontend/src/pages/DeviceStats.tsx
   saas/frontend/src/pages/UnifiedProductStats.tsx
   ```

### 3.2 UI组件使用

项目使用 **Ant Design 5** 组件库：
- ProTable：表格组件
- ProCard：卡片布局
- Modal：弹窗
- Form：表单
- Message：消息提示

---

## 第四阶段：代码修改实践（15分钟）

### 4.1 常见的修改场景

**场景1: 添加新的订单字段**
1. 数据库：`migrations/` 添加新字段
2. 后端：`api.js` 添加字段处理逻辑
3. 前端：`api.ts` 添加类型定义
4. 前端：相关页面添加字段展示

**场景2: 修改统计计算公式**
- 后端：`api.js` 修改SQL查询
- 前端：可能需要修改统计页面展示

**场景3: 添加新的API接口**
- 后端：在 `api.js` 的 `registerApi` 函数中添加
- 前端：在 `orderApi.ts` 中添加调用方法

**场景4: 修改商品匹配规则**
- 只需修改 `api.js` 中的 `normalizeName` 函数

### 4.2 代码风格指南

**后端（JavaScript）**：
- 使用 ES6+ 语法
- 使用 async/await 处理异步
- 使用模板字符串
- 使用箭头函数

**前端（TypeScript）**：
- 保持类型定义清晰
- 使用 interface 定义数据结构
- 组件使用函数式组件
- 使用 hooks 管理状态

---

## 第五阶段：调试和问题排查（10分钟）

### 5.1 常用调试命令

**后端调试**：
```bash
# 查看日志
tail -f nohup.out

# 直接运行查看错误
npm run start
```

**前端调试**：
```bash
# 开发模式
npm run dev

# 查看构建错误
npm run build
```

**数据库调试**：
```bash
# 查看数据库文件
ls -lh data/app.db

# 使用 sqlite3 客户端
sqlite3 data/app.db
```

### 5.2 常见错误处理

| 错误现象 | 可能原因 | 解决方案 |
|---------|---------|---------|
| 后端启动失败 | 端口被占用、依赖缺失 | `lsof -i:端口`检查 |
| 前端访问不了 | 防火墙、安全组 | 开放端口 |
| 数据库错误 | 表不存在、字段缺失 | 检查迁移文件 |
| API 500错误 | 代码逻辑错误 | 查看后端日志 |
| 导入失败 | CSV格式错误、映射配置错误 | 检查配置文件 |

---

## 📝 学习检查清单

完成学习后，你应该能够回答以下问题：

### 理解层面
- [ ] 项目的整体架构是什么？
- [ ] 数据库有哪些主要表？
- [ ] 订单导入的完整流程是什么？
- [ ] 商品名称如何匹配？
- [ ] 统计公式是什么？

### 动手能力
- [ ] 能否添加一个新的API接口？
- [ ] 能否修改统计计算方式？
- [ ] 能否在前端添加新的字段展示？
- [ ] 能否排查基本的运行错误？

---

## 🔗 快速参考

**项目文档**：
```
PROJECT_DOCUMENTATION.md
```

**后端核心**：
```
saas/backend/src/
├── index.js          # 入口
├── api.js            # 业务逻辑（最重要）
├── db.js             # 数据库
└── config.js         # 配置
```

**前端核心**：
```
saas/frontend/src/
├── App.tsx           # 路由和布局
├── pages/            # 页面组件
└── lib/              # API调用
```

**数据库**：
```
saas/backend/data/app.db
saas/backend/migrations/
```

---

## 💡 建议的学习顺序

1. 先看文档了解全貌
2. 看后端 `api.js` 理解业务逻辑
3. 看前端页面理解交互流程
4. 尝试修改一个小功能
5. 运行测试验证

---

**祝学习愉快！**

---

**给AI的建议**：
- 如果不确定某个功能的作用，先查看 `PROJECT_DOCUMENTATION.md`
- 如果需要修改代码，先理解现有代码风格
- 修改前先备份，修改后测试验证
- 遇到问题先查看日志，定位问题再解决
