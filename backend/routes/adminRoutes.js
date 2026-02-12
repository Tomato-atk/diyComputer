import express from 'express';
import pool from '../config/db.js';
import { adminAuth } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// JWT 密钥
const JWT_SECRET = 'your-secret-key';

router.get('/test', (req, res) => {
  res.json({ message: '管理员测试接口' });
});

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
      // 只返回必要字段，不返回 admin_id
      const user = { username: rows[0].username };
      res.json({ success: true, user, token });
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
    const [rows] = await pool.execute('SELECT user_id, username, nickname, phone, email, status, registration_time, last_login_time FROM user');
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
    const [rows] = await pool.execute('SELECT user_id, username, nickname, phone, email, status, registration_time, last_login_time FROM user WHERE user_id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('获取用户详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新用户状态
router.put('/users/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const [result] = await pool.execute(
      'UPDATE user SET status = ? WHERE user_id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ success: true, message: '用户状态更新成功' });
  } catch (error) {
    console.error('更新用户状态失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 硬件管理接口
router.get('/hardware', adminAuth, async (req, res) => {
  try {
    // 管理员可以查看完整硬件信息
    const [rows] = await pool.execute('SELECT hardware_id, brand, model, price, category_id, stock, parameters, image_url, status FROM hardware_info');
    // 转换字段名以匹配前端
    const formattedRows = rows.map(row => ({
      id: row.hardware_id,
      brand: row.brand,
      model: row.model,
      price: row.price,
      categoryId: row.category_id,
      stock: row.stock,
      parameters: row.parameters,
      imageUrl: row.image_url,
      status: row.status
    }));
    res.json(formattedRows);
  } catch (error) {
    console.error('获取硬件列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/hardware/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    // 管理员可以查看完整硬件信息
    const [rows] = await pool.execute('SELECT hardware_id, brand, model, price, category_id, stock, parameters, image_url, status FROM hardware_info WHERE hardware_id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: '硬件不存在' });
    }
    // 转换字段名以匹配前端
    const formattedRow = {
      id: rows[0].hardware_id,
      brand: rows[0].brand,
      model: rows[0].model,
      price: rows[0].price,
      categoryId: rows[0].category_id,
      stock: rows[0].stock,
      parameters: rows[0].parameters,
      imageUrl: rows[0].image_url,
      status: rows[0].status
    };
    res.json(formattedRow);
  } catch (error) {
    console.error('获取硬件详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 添加新硬件
router.post('/hardware', adminAuth, async (req, res) => {
  try {
    let { brand, model, price, categoryId, stock, parameters, imageUrl, status } = req.body;

    // 去除品牌和型号中的空格
    brand = brand ? brand.trim() : '';
    model = model ? model.trim() : '';

    console.log('接收到的硬件数据:', { brand, model, price, categoryId, stock, parameters, imageUrl, status });

    // 检查是否已存在相同名称的硬件
    console.log('开始检查重复硬件，品牌:', brand, '型号:', model);

    // 先查询所有硬件，查看数据库中的实际存储情况
    const [allHardware] = await pool.execute(
      'SELECT hardware_id, brand, model, TRIM(brand) as trimmed_brand, TRIM(model) as trimmed_model FROM hardware_info'
    );
    console.log('数据库中的所有硬件:', allHardware);

    // 检查是否有重复的硬件
    const duplicateHardware = allHardware.find(item => {
      const isBrandMatch = item.trimmed_brand === brand;
      const isModelMatch = item.trimmed_model === model;
      console.log('检查硬件:', item.hardware_id, '品牌匹配:', isBrandMatch, '型号匹配:', isModelMatch);
      return isBrandMatch && isModelMatch;
    });

    console.log('发现的重复硬件:', duplicateHardware);

    if (duplicateHardware) {
      console.log('发现重复硬件:', duplicateHardware);
      return res.status(409).json({ error: '重复硬件已经插入此硬件' });
    }

    console.log('没有发现重复硬件，开始插入');
    const [result] = await pool.execute(
      'INSERT INTO hardware_info (brand, model, price, category_id, stock, parameters, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [brand, model, price, categoryId, stock || 0, parameters || '', imageUrl || '', status || 'online']
    );

    console.log('插入成功，硬件ID:', result.insertId);
    res.json({ success: true, data: { id: result.insertId, brand, model, price, categoryId, stock, parameters, imageUrl, status } });
  } catch (error) {
    console.error('添加硬件失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新硬件
router.put('/hardware/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { brand, model, price, categoryId, stock, parameters, imageUrl, status } = req.body;

    const [result] = await pool.execute(
      'UPDATE hardware_info SET brand = ?, model = ?, price = ?, category_id = ?, stock = ?, parameters = ?, image_url = ?, status = ? WHERE hardware_id = ?',
      [brand, model, price, categoryId, stock || 0, parameters || '', imageUrl || '', status || 'online', id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '硬件不存在' });
    }

    res.json({ success: true, data: { id, brand, model, price, categoryId, stock, parameters, imageUrl, status } });
  } catch (error) {
    console.error('更新硬件失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除硬件
router.delete('/hardware/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM hardware_info WHERE hardware_id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '硬件不存在' });
    }

    res.json({ success: true, message: '硬件删除成功' });
  } catch (error) {
    console.error('删除硬件失败:', error);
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
    // 管理员可以查看所有订单，包含收货地址信息
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name, 
             CASE 
               WHEN sa.province = sa.city THEN CONCAT(sa.city, sa.district, sa.detail_address)
               ELSE CONCAT(sa.province, sa.city, sa.district, sa.detail_address)
             END as shipping_address,
             sa.receiver_name, sa.phone
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      LEFT JOIN shipping_address sa ON o.shipping_address_id = sa.address_id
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
    // 管理员可以查看所有订单详情，包含收货地址信息
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name, 
             CASE 
               WHEN sa.province = sa.city THEN CONCAT(sa.city, sa.district, sa.detail_address)
               ELSE CONCAT(sa.province, sa.city, sa.district, sa.detail_address)
             END as shipping_address,
             sa.receiver_name, sa.phone, sa.province, sa.city, sa.district, sa.detail_address
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      LEFT JOIN shipping_address sa ON o.shipping_address_id = sa.address_id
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

    // 获取总销售额
    const [revenueResult] = await pool.execute('SELECT SUM(total_price) as revenue FROM orders');
    const totalRevenue = revenueResult[0].revenue || 0;

    // 获取订单趋势数据（过去6个月）
    const [orderTrend] = await pool.execute(`
      SELECT 
        DATE_FORMAT(order_time, '%Y-%m') as month, 
        COUNT(*) as order_count, 
        SUM(total_price) as revenue 
      FROM orders 
      WHERE order_time >= DATE_SUB(NOW(), INTERVAL 6 MONTH) 
      GROUP BY DATE_FORMAT(order_time, '%Y-%m') 
      ORDER BY month ASC
    `);

    // 获取订单状态分布数据
    const [orderStatus] = await pool.execute(`
      SELECT 
        os.status_name, 
        COUNT(*) as count 
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id 
      GROUP BY o.status_id, os.status_name
    `);

    res.json({
      userCount: userCount[0].count,
      orderCount: orderCount[0].count,
      hardwareCount: hardwareCount[0].count,
      planCount: planCount[0].count,
      revenue: totalRevenue,
      orderTrend: orderTrend,
      orderStatus: orderStatus
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
