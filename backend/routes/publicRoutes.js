import express from 'express';
const router = express.Router();
import pool from '../config/db.js';
import { USER_API, ADMIN_API, PUBLIC_API, ORDER_API } from '../config/apiEndpoints.js';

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

// 硬件相关接口
router.get('/hardware', async (req, res) => {
  try {
    // 只返回必要字段
    const [rows] = await pool.execute('SELECT hardware_id, category_id, brand, model, price FROM hardware_info');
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
    const [rows] = await pool.execute('SELECT hardware_id, category_id, brand, model, price FROM hardware_info WHERE hardware_id = ?', [id]);
    res.json(rows[0]);
  } catch (error) {
    console.error('获取硬件详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// API映射端点
router.get('/api-endpoints', (req, res) => {
  try {
    const { type, field } = req.query;
    let responseData = {};

    // 如果指定了类型和字段，只返回匹配的字段
    if (type && field) {
      switch (type) {
        case 'user':
          if (USER_API[field]) {
            responseData = { [field]: USER_API[field] };
          }
          break;
        case 'admin':
          if (ADMIN_API[field]) {
            responseData = { [field]: ADMIN_API[field] };
          }
          break;
        case 'public':
          if (PUBLIC_API[field]) {
            responseData = { [field]: PUBLIC_API[field] };
          }
          break;
        case 'order':
          if (ORDER_API[field]) {
            responseData = { [field]: ORDER_API[field] };
          }
          break;
      }
    }
    // 如果没有指定参数，返回空对象
    else {
      responseData = {};
    }

    res.json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('获取API映射失败:', error);
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

export default router;