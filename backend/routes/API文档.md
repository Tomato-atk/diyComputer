# 电脑DIY装配选配系统 API文档

## 文档概览

本文档描述了重构后的电脑DIY装配选配系统后端API。系统采用 Node.js + Express + MySQL，实现了规范化的请求处理、数据库最小化查询以及统一的响应格式。

## API 基础信息

### 基础URL
- 本地开发: `http://localhost:3001/api`

### 统一响应格式

系统所有接口均遵循以下响应结构：

#### 1. 成功 (Status 200/201)
```json
{
  "status": "success",
  "data": { ... } // 业务数据
}
```

#### 2. 失败 (客户端错误 Status 4xx)
```json
{
  "status": "fail",
  "message": "错误原因描述"
}
```

#### 3. 错误 (服务器错误 Status 500)
```json
{
  "status": "error",
  "message": "服务器内部错误"
}
```

---

## 公共接口 (Public)

无需登录即可访问，主要用于首页展示和基础选购。

### 1. 硬件查询
- **GET** `/hardware` : 获取所有在线状态硬件列表
- **GET** `/hardware/:id` : 获取单个硬件详情

### 2. 分类与方案
- **GET** `/categories` : 获取所有硬件分类
- **GET** `/plans` : 获取官方推荐装配方案列表
- **GET** `/plans/:id` : 获取方案详情及包含的硬件ID列表

---

## 用户接口 (User)

所有用户私有接口（除注册登录外）需在 Header 携带：`Authorization: Bearer <token>`

### 1. 账户与认证
- **POST** `/user/register` : 用户注册
- **POST** `/user/login` : 用户登录（返回 token 及用户信息）
- **POST** `/user/send-code` : 发送验证码 (找回密码)
- **POST** `/user/verify-code` : 验证验证码有效性
- **POST** `/user/reset-password` : 重置密码

### 2. 个人信息管理
- **GET** `/user/info` : 获取个人基础资料
- **PUT** `/user/info` : 更新个人资料 (昵称、手机、邮箱)

### 3. 地址管理 (RESTful)
- **GET** `/user/address` : 获取收货地址列表
- **POST** `/user/address` : 新增收货地址
- **PUT** `/user/address/:id/default` : 设置默认地址
- **DELETE** `/user/address/:id` : 删除地址

### 4. 订单管理
- **POST** `/user/orders` : 提交订单（包含地址快照、方案ID及硬件列表）
- **GET** `/user/orders` : 获取个人订单简易列表
- **GET** `/user/orders/:id` : 获取订单详情（包含快照地址及硬件清单）

### 5. 收藏夹
- **GET** `/user/favorites` : 获取个人收藏列表
- **POST** `/user/favorites` : 收藏硬件
- **DELETE** `/user/favorites/:id` : 取消收藏

---

## 管理员接口 (Admin)

需管理员权限：`Authorization: Bearer <admin_token>`

### 1. 仪表盘
- **GET** `/admin/stats` : 获取系统统计数据（总用户、订单数、营业额及趋势图）

### 2. 资源管理
- **GET/POST/PUT/DELETE** `/admin/hardware` : 硬件全生命周期管理
- **GET/PUT** `/admin/users` : 用户列表及状态管控 (启用/禁用)
- **GET/PUT** `/admin/orders` : 全局订单查看及状态变更 (备货、发货、完成)

---

## 安全逻辑说明

1. **Token 校验**：系统先验证 JWT 签名有效性，再从数据库提取状态。
2. **状态拦截**：若用户状态被管理员设为 `disabled` 或 `禁用`，Token 即使有效也会被拦截并返回 403 错误。
3. **越权保护**：所有用户接口均强制校验 `WHERE user_id = req.user.user_id`。
4. **数据库优化**：查询严格限定字段名，避免 `SELECT *`；统计接口采用并行 Promise 查询。

## 版本信息
- **文档版本**: 2.0.0
- **最后更新**: 2026-02-12
