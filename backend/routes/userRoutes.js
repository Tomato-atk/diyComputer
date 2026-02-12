import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { userAuth } from '../middleware/auth.js';
import { sendSuccess, sendFail, sendError } from '../utils/response.js';

const saltRounds = 10;
const router = express.Router();
const JWT_SECRET = 'your-secret-key';
const verificationCodes = new Map();

// --- 用户账户相关 ---

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, nickname, phone, email, password } = req.body;
    if (!username || !password) return sendFail(res, '用户名和密码不能为空');

    const [existing] = await pool.execute('SELECT user_id FROM user WHERE username = ?', [username]);
    if (existing.length > 0) return sendFail(res, '用户名已存在');

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const [result] = await pool.execute(
      'INSERT INTO user (username, nickname, phone, email, password, registration_time) VALUES (?, ?, ?, ?, ?, NOW())',
      [username, nickname || '', phone || '', email || '', hashedPassword]
    );

    sendSuccess(res, { userId: result.insertId }, 201);
  } catch (error) {
    sendError(res, '注册失败');
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [users] = await pool.execute(
      'SELECT user_id, username, nickname, password, status FROM user WHERE username = ?',
      [username]
    );

    if (users.length === 0) return sendFail(res, '用户名或密码错误');
    const user = users[0];

    if (user.status === 'disabled' || user.status === '禁用') return sendFail(res, '账号已被禁用', 403);

    const match = await bcrypt.compare(password, user.password);
    if (!match) return sendFail(res, '用户名或密码错误');

    const token = jwt.sign({ userId: user.user_id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    sendSuccess(res, { user: { id: user.user_id, username: user.username, nickname: user.nickname }, token });
  } catch (error) {
    sendError(res, '登录服务异常');
  }
});

// 获取用户信息
router.get('/info', userAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT user_id, username, nickname, phone, email, registration_time FROM user WHERE user_id = ?',
      [req.user.user_id]
    );
    if (rows.length === 0) return sendFail(res, '用户不存在', 404);
    sendSuccess(res, rows[0]);
  } catch (error) {
    sendError(res, '获取用户信息失败');
  }
});

// 更新用户信息
router.put('/info', userAuth, async (req, res) => {
  try {
    const { nickname, phone, email } = req.body;
    await pool.execute(
      'UPDATE user SET nickname = ?, phone = ?, email = ? WHERE user_id = ?',
      [nickname, phone, email, req.user.user_id]
    );
    sendSuccess(res, { message: '更新成功' });
  } catch (error) {
    sendError(res, '更新用户信息失败');
  }
});

// --- 验证码与密码重置 ---

// 发送验证码
router.post('/send-code', async (req, res) => {
  try {
    const { username, email, phone } = req.body;
    const type = email ? 'email' : 'phone';
    const val = email || phone;
    if (!val) return sendFail(res, '请提供邮箱或手机号');

    const [users] = await pool.execute(`SELECT user_id FROM user WHERE username = ? AND ${type} = ?`, [username, val]);
    if (users.length === 0) return sendFail(res, '验证信息不匹配');

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes.set(`${username}:${val}`, { code, expires: Date.now() + 600000 });

    console.log(`[Verify Code] ${val}: ${code}`);
    sendSuccess(res, { message: '验证码已发送' });
  } catch (error) {
    sendError(res, '发送失败');
  }
});

// 验证验证码
router.post('/verify-code', async (req, res) => {
  try {
    const { username, contact, code } = req.body;
    const record = verificationCodes.get(`${username}:${contact}`);

    if (!record || record.expires < Date.now()) {
      if (record) verificationCodes.delete(`${username}:${contact}`);
      return sendFail(res, '验证码不存在或已过期');
    }

    if (record.code !== code) {
      return sendFail(res, '验证码错误');
    }

    sendSuccess(res, { message: '验证码验证成功' });
  } catch (error) {
    sendError(res, '验证失败');
  }
});

// 重置密码
router.post('/reset-password', async (req, res) => {
  try {
    const { username, contact, code, newPassword } = req.body;
    const record = verificationCodes.get(`${username}:${contact}`);

    if (!record || record.expires < Date.now() || record.code !== code) {
      return sendFail(res, '验证码错误或已过期');
    }

    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    await pool.execute('UPDATE user SET password = ? WHERE username = ?', [hashedPassword, username]);
    verificationCodes.delete(`${username}:${contact}`);
    sendSuccess(res, { message: '密码重置成功' });
  } catch (error) {
    sendError(res, '重置失败');
  }
});

// --- 收货地址管理 ---

router.get('/address', userAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT address_id, receiver_name, phone, province, city, district, detail_address, is_default FROM shipping_address WHERE user_id = ?',
      [req.user.user_id]
    );
    sendSuccess(res, rows);
  } catch (error) {
    sendError(res, '获取地址失败');
  }
});

router.post('/address', userAuth, async (req, res) => {
  try {
    const { receiver_name, phone, province, city, district, detail_address, is_default } = req.body;
    if (is_default) {
      await pool.execute('UPDATE shipping_address SET is_default = 0 WHERE user_id = ?', [req.user.user_id]);
    }
    const [result] = await pool.execute(
      'INSERT INTO shipping_address (user_id, receiver_name, phone, province, city, district, detail_address, is_default) VALUES (?,?,?,?,?,?,?,?)',
      [req.user.user_id, receiver_name, phone, province, city, district, detail_address, is_default ? 1 : 0]
    );
    sendSuccess(res, { address_id: result.insertId }, 201);
  } catch (error) {
    sendError(res, '保存地址失败');
  }
});

router.put('/address/:id/default', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('UPDATE shipping_address SET is_default = 0 WHERE user_id = ?', [req.user.user_id]);
    const [result] = await pool.execute(
      'UPDATE shipping_address SET is_default = 1 WHERE address_id = ? AND user_id = ?',
      [id, req.user.user_id]
    );
    if (result.affectedRows === 0) return sendFail(res, '地址不存在', 404);
    sendSuccess(res, { message: '设置成功' });
  } catch (error) {
    sendError(res, '设置默认地址失败');
  }
});

router.delete('/address/:id', userAuth, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM shipping_address WHERE address_id = ? AND user_id = ?',
      [req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) return sendFail(res, '地址不存在', 404);
    sendSuccess(res, { message: '删除成功' });
  } catch (error) {
    sendError(res, '删除地址失败');
  }
});

// --- 订单管理 ---

router.post('/orders', userAuth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { plan_id, total_price, address_id, hardware_ids } = req.body;

    const [addr] = await conn.execute(
      'SELECT receiver_name, phone, province, city, district, detail_address FROM shipping_address WHERE address_id = ? AND user_id = ?',
      [address_id, req.user.user_id]
    );
    if (addr.length === 0) throw new Error('无效的收货地址');
    const a = addr[0];

    const [order] = await conn.execute(
      `INSERT INTO orders (user_id, plan_id, total_price, status_id, shipping_address_id, receiver_name, phone, province, city, district, detail_address) 
       VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.user_id, plan_id || null, total_price, address_id, a.receiver_name, a.phone, a.province, a.city, a.district, a.detail_address]
    );
    const orderId = order.insertId;

    for (const hid of hardware_ids) {
      const [hw] = await conn.execute('SELECT price FROM hardware_info WHERE hardware_id = ?', [hid]);
      if (hw.length > 0) {
        await conn.execute('INSERT INTO order_hardware (order_id, hardware_id, quantity, price) VALUES (?, ?, 1, ?)', [orderId, hid, hw[0].price]);
      }
    }

    await conn.commit();
    sendSuccess(res, { orderId }, 201);
  } catch (error) {
    await conn.rollback();
    sendFail(res, error.message || '下单失败');
  } finally {
    conn.release();
  }
});

router.get('/orders', userAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.total_price, o.order_time, os.status_name, o.receiver_name
      FROM orders o JOIN order_status os ON o.status_id = os.status_id
      WHERE o.user_id = ? ORDER BY o.order_time DESC
    `, [req.user.user_id]);
    sendSuccess(res, rows);
  } catch (error) {
    sendError(res, '获取订单失败');
  }
});

router.get('/orders/:id', userAuth, async (req, res) => {
  try {
    const [order] = await pool.execute(`
      SELECT o.*, os.status_name FROM orders o 
      JOIN order_status os ON o.status_id = os.status_id
      WHERE o.order_id = ? AND o.user_id = ?
    `, [req.params.id, req.user.user_id]);

    if (order.length === 0) return sendFail(res, '订单不存在', 404);

    const [items] = await pool.execute(`
      SELECT hi.brand, hi.model, oh.price, hi.image_url 
      FROM order_hardware oh JOIN hardware_info hi ON oh.hardware_id = hi.hardware_id 
      WHERE oh.order_id = ?
    `, [req.params.id]);

    sendSuccess(res, { ...order[0], items });
  } catch (error) {
    sendError(res, '获取详情失败');
  }
});

// --- 收藏管理 ---

router.get('/favorites', userAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT f.favorite_id, hi.hardware_id, hi.brand, hi.model, hi.price, hi.image_url
      FROM favorites f JOIN hardware_info hi ON f.hardware_id = hi.hardware_id
      WHERE f.user_id = ?
    `, [req.user.user_id]);
    sendSuccess(res, rows);
  } catch (error) {
    sendError(res, '获取收藏失败');
  }
});

router.post('/favorites', userAuth, async (req, res) => {
  try {
    const { hardware_id } = req.body;
    await pool.execute('INSERT INTO favorites (user_id, hardware_id) VALUES (?, ?)', [req.user.user_id, hardware_id]);
    sendSuccess(res, { message: '收藏成功' }, 201);
  } catch (error) {
    sendError(res, '收藏失败');
  }
});

router.delete('/favorites/:id', userAuth, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM favorites WHERE favorite_id = ? AND user_id = ?',
      [req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) return sendFail(res, '收藏不存在', 404);
    sendSuccess(res, { message: '已取消收藏' });
  } catch (error) {
    sendError(res, '取消收藏失败');
  }
});

export default router;
