# Replit 部署指南

## 📝 部署步骤

### 第 1 步：注册 Replit（你已完成）
访问 https://replit.com 并注册账号

### 第 2 步：创建新项目
1. 登录后点击 **"+ Create Repl"**
2. 选择 **"Node.js"** 模板
3. 给项目起个名字，比如 "kids-coding-solutions"
4. 点击 **"Create Repl"**

### 第 3 步：上传代码
**方法 A：使用网页上传（推荐）**
1. 在 Replit 项目页面，点击左侧的 **"Add file"** 按钮
2. 选择 **"Upload file"**
3. 依次上传以下文件：
   - package.json
   - next.config.js
   - tailwind.config.js
   - postcss.config.js
   - tsconfig.json
   - server.js
   - server.js（新创建的）
   - replit.nix
   - .replit
   - src/ 文件夹（整个文件夹）
   - server/ 文件夹（整个文件夹）
   - public/ 文件夹（整个文件夹）

**方法 B：使用 Git（如果你熟悉 Git）**
```bash
git clone <你的项目地址>
cd demo002
replit upload
```

### 第 4 步：安装依赖
在 Replit 的 **Shell** 标签页中执行：
```bash
npm install
cd server
npm install
cd ..
```

### 第 5 步：配置环境变量
1. 点击左侧的 **"Secrets"** 工具（锁的图标）
2. 添加以下环境变量：
   - `JWT_SECRET` = `your-secret-key-123456`
   - `NODE_ENV` = `production`

### 第 6 步：运行项目
1. 点击顶部的 **"Run"** 按钮
2. 等待安装和构建完成（约 2-3 分钟）
3. 看到 "Ready on http://localhost:3000" 表示成功

### 第 7 步：获取分享链接
1. 点击顶部的 **"Open in a new tab"** 按钮
2. 或者查看地址栏，会显示类似：
   ```
   https://kids-coding-solutions.yourusername.repl.co
   ```
3. **把这个链接发给朋友就能访问了！**

---

## ⚠️ 常见问题

### 问题 1：运行时提示缺少模块
**解决方法：**
```bash
# 在 Shell 中执行
npm install express cors jsonwebtoken
```

### 问题 2：启动失败
**检查：**
1. 所有文件都已上传
2. 依赖已安装
3. 环境变量已配置

### 问题 3：无法访问
**等待几分钟**，Replit 需要时间启动服务器。第一次启动可能需要 3-5 分钟。

---

## 🎉 完成！

现在你可以：
1. 把网址分享给朋友
2. 注册账号（使用 admin/admin123 登录管理员）
3. 发布题解
4. 审核题解

**网址格式：** `https://<项目名>.<用户名>.repl.co`
