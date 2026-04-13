# Zeabur 部署指南

## 🚀 快速部署（全中文界面）

### 第 1 步：注册 Zeabur
1. 访问：https://zeabur.com
2. 点击 **"登录"**
3. 选择 **"微信登录"**（扫码）或 **"GitHub 登录"**
4. 完成注册

### 第 2 步：创建项目
1. 登录后点击 **"+ 新建项目"**
2. 输入项目名称：`kids-coding-solutions`
3. 点击 **"创建"**

### 第 3 步：部署服务
1. 在新项目中点击 **"添加服务"**
2. 选择 **"部署一个仓库"**
3. 如果你用了 GitHub，可以选择导入
4. **或者选择"从模板创建" → "Node.js"**

### 第 4 步：上传代码
**方法 A：使用 Git（推荐）**
```bash
# 在本地项目文件夹执行
git init
git add .
git commit -m "初始提交"
git branch -M main
# 然后推送到 GitHub，再在 Zeabur 导入
```

**方法 B：使用 Zeabur CLI**
```bash
# 安装 CLI
npm install -g @zeabur/cli

# 登录
zeabur login

# 部署
zeabur deploy
```

### 第 5 步：配置环境变量
在 Zeabur 控制台：
1. 点击你的服务
2. 选择 **"环境变量"** 标签
3. 添加以下变量：
   - `JWT_SECRET` = `admin-secret-key-123`
   - `NODE_ENV` = `production`
   - `PORT` = `3000`

### 第 6 步：等待部署
1. Zeabur 会自动构建和部署
2. 大约需要 3-5 分钟
3. 看到 **"运行中"** 表示成功

### 第 7 步：获取网址
1. 在服务页面点击 **"打开"**
2. 或复制网址（格式：`https://xxx.zeabur.app`）
3. 分享给朋友！

---

## ⚠️ 常见问题

### 问题 1：部署失败
**检查：**
- 所有文件都已上传
- 依赖已正确安装
- 环境变量已配置

### 问题 2：无法访问
**等待几分钟**，首次部署需要时间。

### 问题 3：后端 API 不工作
确保 `server.js` 文件存在并正确配置。

---

## 🎉 完成！

你的网站地址：`https://kids-coding-solutions.zeabur.app`

默认管理员：
- 用户名：admin
- 密码：admin123
