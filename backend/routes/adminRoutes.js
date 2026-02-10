import express from 'express';
import pool from '../config/db.js';
import { ADMIN_API } from "../config/apiEndpoints.js";
import { adminAuth } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// JWT 密钥
const JWT_SECRET = 'your-secret-key';

// 管理员登录接口
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    // 只查询必要字段
    const [rows] = await pool.execute('SELECT admin_id, username FROM admin WHERE username = ? AND password = ?', [username, password]);
    if (rows.length > 0) {
      // 生成 JWT token
      const token = jwt.sign(
        { adminId: rows[0].admin_id, username: rows[0].username },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      res.json({ success: true, user: rows[0], token });
    } else {
      res.json({ success: false, message: '用户名或密码错误' });
    }
  } catch (error) {
    console.error('管理员登录失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 以下接口需要管理员认证

// 用户管理接口
router.get('/users', adminAuth, async (req, res) => {
  try {
    // 只返回必要字段，排除密码
    const [rows] = await pool.execute('SELECT user_id, username, nickname, phone, email, registration_time FROM user');
    res.json(rows);
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/users/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    // 只返回必要字段，排除密码
    const [rows] = await pool.execute('SELECT user_id, username, nickname, phone, email, registration_time FROM user WHERE user_id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取用户详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 硬件管理接口
router.get('/hardware', adminAuth, async (req, res) => {
  try {
    // 管理员可以查看完整硬件信息
    const [rows] = await pool.execute('SELECT hardware_id, brand, model, price, category_id FROM hardware_info');
    res.json(rows);
  } catch (error) {
    console.error('获取硬件列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/hardware/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    // 管理员可以查看完整硬件信息
    const [rows] = await pool.execute('SELECT hardware_id, brand, model, price, category_id FROM hardware_info WHERE hardware_id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取硬件详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 硬件分类管理接口
router.get('/categories', adminAuth, async (req, res) => {
  try {
    // 管理员可以查看完整分类信息
    const [rows] = await pool.execute('SELECT category_id, category_name, description FROM hardware_category');
    res.json(rows);
  } catch (error) {
    console.error('获取硬件分类失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 方案管理接口
router.get('/plans', adminAuth, async (req, res) => {
  try {
    // 管理员可以查看完整方案信息
    const [rows] = await pool.execute('SELECT plan_id, plan_name, description, total_price FROM assembly_plan');
    res.json(rows);
  } catch (error) {
    console.error('获取方案列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/plans/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    // 管理员可以查看完整方案信息
    const [rows] = await pool.execute('SELECT plan_id, plan_name, description, total_price FROM assembly_plan WHERE plan_id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取方案详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 订单管理接口
router.get('/orders', adminAuth, async (req, res) => {
  try {
    // 管理员可以查看所有订单
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name 
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
    `);
    res.json(rows);
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/orders/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    // 管理员可以查看所有订单详情
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name 
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      WHERE o.order_id = ?
    `, [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取订单硬件信息
router.get('/orders/:id/hardware', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(`
      SELECT oh.*, hi.brand, hi.model 
      FROM order_hardware oh 
      LEFT JOIN hardware_info hi ON oh.hardware_id = hi.hardware_id
      WHERE oh.order_id = ?
    `, [id]);
    res.json({ data: rows });
  } catch (error) {
    console.error('获取订单硬件信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新订单状态
router.put('/orders/:id/status', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status_id } = req.body;

    const [result] = await pool.execute(
      'UPDATE orders SET status_id = ? WHERE order_id = ?',
      [status_id, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '订单不存在' });
    }

    res.json({ success: true, message: '订单状态更新成功' });
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 统计数据接口
router.get('/stats', adminAuth, async (req, res) => {
  try {
    // 获取用户总数
    const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM user');

    // 获取订单总数
    const [orderCount] = await pool.execute('SELECT COUNT(*) as count FROM orders');

    // 获取硬件总数
    const [hardwareCount] = await pool.execute('SELECT COUNT(*) as count FROM hardware_info');

    // 获取方案总数
    const [planCount] = await pool.execute('SELECT COUNT(*) as count FROM assembly_plan');

    res.json({
      userCount: userCount[0].count,
      orderCount: orderCount[0].count,
      hardwareCount: hardwareCount[0].count,
      planCount: planCount[0].count
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/adminAPI', async (req, res) => { 
  res.json(ADMIN_API);
});

export default router;
