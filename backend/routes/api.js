import express from 'express';
const router = express.Router();

// 导入用户路由和管理员路由
import userRoutes from './userRoutes.js';
import adminRoutes from './adminRoutes.js';

// 测试接口
router.get('/test', (req, res) => {
  res.json({ message: 'API测试成功' });
});

// 挂载用户路由到 /user 路径
router.use('/user', userRoutes);

// 挂载管理员路由到 /admin 路径
router.use('/admin', adminRoutes);

// 公开的硬件和方案接口（无需认证）
import pool from '../config/db.js';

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

export default router;