import express from 'express';
const router = express.Router();
import pool from '../config/db.js';
import bcrypt from 'bcrypt';
const saltRounds = 10;
import { filterSensitiveData } from '../middleware/auth.js';

// 存储验证码的临时存储
const verificationCodes = new Map();

// 用户注册接口
router.post('/register', async (req, res) => {
  try {
    const { username, nickname, phone, email, password } = req.body;

    // 检查用户名是否已存在
    const [existingUsers] = await pool.execute('SELECT user_id FROM user WHERE username = ?', [username]);
    if (existingUsers.length > 0) {
      return res.json({ success: false, message: '用户名已存在' });
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 插入用户数据
    const [result] = await pool.execute(
      'INSERT INTO user (username, nickname, phone, email, password, registration_time) VALUES (?, ?, ?, ?, ?, NOW())',
      [username, nickname || '', phone || '', email || '', hashedPassword]
    );

    // 获取新注册的用户信息（只返回必要字段）
    const [newUser] = await pool.execute('SELECT user_id, username, nickname, phone, email, registration_time FROM user WHERE user_id = ?', [result.insertId]);

    res.json({ success: true, user: newUser[0] });
  } catch (error) {
    console.error('用户注册失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 用户登录接口
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 查找用户（只查询必要字段）
    const [users] = await pool.execute('SELECT user_id, username, nickname, phone, email, password, registration_time FROM user WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.json({ success: false, message: '用户名或密码错误' });
    }

    const user = users[0];

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.json({ success: false, message: '用户名或密码错误' });
    }

    // 移除密码字段
    const { password: _, ...userWithoutPassword } = user;

    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('用户登录失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 发送验证码接口
router.post('/send-verification-code', async (req, res) => {
  try {
    const { username, email, phone } = req.body;

    let userField, userValue, contactInfo;
    if (email) {
      userField = 'email';
      userValue = email;
      contactInfo = email;
    } else if (phone) {
      userField = 'phone';
      userValue = phone;
      contactInfo = phone;
    } else {
      return res.json({ success: false, message: '请提供邮箱或手机号' });
    }

    // 查找用户（只查询必要字段）
    const [users] = await pool.execute(`SELECT user_id FROM user WHERE username = ? AND ${userField} = ?`, [username, userValue]);
    if (users.length === 0) {
      return res.json({ success: false, message: `用户名或${userField === 'email' ? '邮箱' : '手机号'}错误` });
    }

    // 生成 6 位验证码
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // 存储验证码，有效期 10 分钟
    const codeKey = `${username}:${contactInfo}`;
    verificationCodes.set(codeKey, {
      code: verificationCode,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    // 在实际应用中，这里应该发送邮件或短信
    console.log(`验证码已发送到 ${contactInfo}: ${verificationCode}`);

    res.json({ success: true, message: `验证码已发送到您的${userField === 'email' ? '邮箱' : '手机'}，请查收` });
  } catch (error) {
    console.error('发送验证码失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 验证验证码接口
router.post('/verify-verification-code', async (req, res) => {
  try {
    const { username, email, phone, verificationCode } = req.body;

    let contactInfo;
    if (email) {
      contactInfo = email;
    } else if (phone) {
      contactInfo = phone;
    } else {
      return res.json({ success: false, message: '请提供邮箱或手机号' });
    }

    // 查找验证码
    const codeKey = `${username}:${contactInfo}`;
    const codeData = verificationCodes.get(codeKey);

    if (!codeData) {
      return res.json({ success: false, message: '验证码不存在或已过期' });
    }

    if (Date.now() > codeData.expiresAt) {
      verificationCodes.delete(codeKey);
      return res.json({ success: false, message: '验证码已过期' });
    }

    if (codeData.code !== verificationCode) {
      return res.json({ success: false, message: '验证码错误' });
    }

    res.json({ success: true, message: '验证码验证成功' });
  } catch (error) {
    console.error('验证验证码失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 重置密码接口
router.post('/reset-password', async (req, res) => {
  try {
    const { username, email, phone, verificationCode, newPassword } = req.body;

    let userField, userValue, contactInfo;
    if (email) {
      userField = 'email';
      userValue = email;
      contactInfo = email;
    } else if (phone) {
      userField = 'phone';
      userValue = phone;
      contactInfo = phone;
    } else {
      return res.json({ success: false, message: '请提供邮箱或手机号' });
    }

    // 先验证验证码
    const codeKey = `${username}:${contactInfo}`;
    const codeData = verificationCodes.get(codeKey);

    if (!codeData || Date.now() > codeData.expiresAt || codeData.code !== verificationCode) {
      return res.json({ success: false, message: '验证码错误或已过期' });
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // 更新密码
    const [result] = await pool.execute(
      `UPDATE user SET password = ? WHERE username = ? AND ${userField} = ?`,
      [hashedPassword, username, userValue]
    );

    if (result.affectedRows === 0) {
      return res.json({ success: false, message: '用户不存在' });
    }

    // 删除验证码
    verificationCodes.delete(codeKey);

    res.json({ success: true, message: '密码重置成功' });
  } catch (error) {
    console.error('重置密码失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 硬件相关接口
router.get('/hardware', async (req, res) => {
  try {
    // 只返回必要字段
    const [rows] = await pool.execute('SELECT hardware_id, brand, model, price, category_id FROM hardware_info');
    res.json(rows);
  } catch (error) {
    console.error('获取硬件列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/hardware/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // 只返回必要字段
    const [rows] = await pool.execute('SELECT hardware_id, brand, model, price, category_id FROM hardware_info WHERE hardware_id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取硬件详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 硬件分类接口
router.get('/categories', async (req, res) => {
  try {
    // 只返回必要字段
    const [rows] = await pool.execute('SELECT category_id, category_name, description FROM hardware_category');
    res.json(rows);
  } catch (error) {
    console.error('获取硬件分类失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 方案相关接口
router.get('/plans', async (req, res) => {
  try {
    // 只返回必要字段
    const [rows] = await pool.execute('SELECT plan_id, plan_name, description, total_price FROM assembly_plan');
    res.json(rows);
  } catch (error) {
    console.error('获取方案列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/plans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // 只返回必要字段
    const [rows] = await pool.execute('SELECT plan_id, plan_name, description, total_price FROM assembly_plan WHERE plan_id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取方案详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 订单相关接口 - 只返回用户自己的订单
router.get('/orders', async (req, res) => {
  try {
    const { userId } = req.headers;

    if (!userId) {
      return res.status(401).json({ error: '请提供用户ID' });
    }

    // 只返回用户自己的订单，且只返回必要字段
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name 
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      WHERE o.user_id = ?
    `, [userId]);
    res.json(rows);
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.headers;

    if (!userId) {
      return res.status(401).json({ error: '请提供用户ID' });
    }

    // 只返回用户自己的订单详情，且只返回必要字段
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name 
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      WHERE o.order_id = ? AND o.user_id = ?
    `, [id, userId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: '订单不存在或无权访问' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
