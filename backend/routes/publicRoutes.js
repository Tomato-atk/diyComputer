import express from 'express';
import pool from '../config/db.js';
import { USER_API, ADMIN_API, PUBLIC_API, ORDER_API } from '../config/apiEndpoints.js';
import { sendSuccess, sendFail, sendError } from '../utils/response.js';

const router = express.Router();

// API映射端点
// 获取 API 端点映射
router.get('/api-endpoints', (req, res) => {
  const { type, field } = req.query;
  const allApis = { user: USER_API, admin: ADMIN_API, public: PUBLIC_API, order: ORDER_API };

  // 逻辑简化：直接根据 type 和 field 过滤对象
  let data = type ? (allApis[type] || {}) : {};
  if (field && data[field]) {
    data = { [field]: data[field] };
  }

  sendSuccess(res, data);
});

// 获取硬件列表（仅限上架）
router.get('/hardware', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT hardware_id as id, brand, model, price, stock, category_id as categoryId, image_url as imageUrl FROM hardware_info WHERE status = "online"'
    );
    sendSuccess(res, rows);
  } catch (error) {
    sendError(res, '获取硬件列表失败');
  }
});

// 获取硬件详情
router.get('/hardware/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT hardware_id as id, brand, model, price, category_id as categoryId, image_url as imageUrl, parameters FROM hardware_info WHERE hardware_id = ? AND status = "online"',
      [req.params.id]
    );
    rows.length ? sendSuccess(res, rows[0]) : sendFail(res, '该硬件不存在或已下架', 404);
  } catch (error) {
    sendError(res, '获取硬件详情失败');
  }
});

// 获取分类列表
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT category_id as id, category_name as name, description FROM hardware_category');
    sendSuccess(res, rows);
  } catch (error) {
    sendError(res, '获取分类失败');
  }
});

// 获取官方推荐方案
router.get('/plans', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT plan_id as id, plan_name as name, description, total_price as totalPrice, is_recommended as isRecommended FROM assembly_plan WHERE is_official = 1 AND status = "approved"'
    );
    sendSuccess(res, rows);
  } catch (error) {
    sendError(res, '获取方案列表失败');
  }
});

// 获取方案详情（包含硬件 ID 列表）
router.get('/plans/:id', async (req, res) => {
  try {
    const planId = req.params.id;
    // 并行查询方案基础信息和硬件列表，提升速度
    const [[planRows], [hwRows]] = await Promise.all([
      pool.execute('SELECT plan_id as id, plan_name as name, description, total_price as totalPrice FROM assembly_plan WHERE plan_id = ? AND status = "approved"', [planId]),
      pool.execute('SELECT hardware_id FROM plan_hardware WHERE plan_id = ?', [planId])
    ]);

    if (!planRows.length) return sendFail(res, '方案不存在', 404);

    sendSuccess(res, {
      ...planRows[0],
      hardwareIds: hwRows.map(h => h.hardware_id)
    });
  } catch (error) {
    sendError(res, '获取方案详情失败');
  }
});

export default router;