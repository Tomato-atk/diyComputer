import express from 'express';
import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { userAuth } from '../middleware/auth.js';

const saltRounds = 10;
const router = express.Router();

// JWT 密钥
const JWT_SECRET = 'your-secret-key';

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
    const [users] = await pool.execute('SELECT user_id, username, nickname, phone, email, password, status, registration_time FROM user WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.json({ success: false, message: '用户名或密码错误' });
    }

    const user = users[0];

    // 检查用户状态
    if (user.status === 'disabled') {
      return res.json({ success: false, message: '账号已被禁用，请联系管理员' });
    }

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, user.password);
    console.log('密码验证结果:', passwordMatch);
    if (!passwordMatch) {
      return res.json({ success: false, message: '用户名或密码错误' });
    }

    // 移除密码字段
    const { password: _, ...userWithoutPassword } = user;

    // 生成 JWT token
    const token = jwt.sign(
      { userId: user.user_id, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ success: true, user: userWithoutPassword, token });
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

// 保存方案接口 - 修改为提交到订单表
router.post('/plans', userAuth, async (req, res) => {
  try {
    const { name, description, total_price, hardware_ids, shipping_address_id, plan_id } = req.body;
    const user_id = req.user.user_id;

    // 验证必要字段
    if (!shipping_address_id) {
      return res.status(400).json({ error: '请提供收货地址ID' });
    }

    // 验证地址是否属于当前用户
    const [address] = await pool.execute('SELECT * FROM shipping_address WHERE address_id = ? AND user_id = ?', [shipping_address_id, user_id]);
    if (address.length === 0) {
      return res.status(404).json({ error: '地址不存在或无权访问' });
    }

    // 获取完整的地址信息
    const addressInfo = address[0];

    // 开始事务
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 获取完整的地址信息
      const [addressInfo] = await connection.execute(
        'SELECT receiver_name, phone, province, city, district, detail_address FROM shipping_address WHERE address_id = ? AND user_id = ?',
        [shipping_address_id, user_id]
      );

      // 插入订单 - 存储完整的地址信息，包含plan_id
      const [orderResult] = await connection.execute(
        'INSERT INTO orders (user_id, plan_id, total_price, status_id, shipping_address_id, receiver_name, phone, province, city, district, detail_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [user_id, plan_id || null, total_price, 1, shipping_address_id, addressInfo[0].receiver_name, addressInfo[0].phone, addressInfo[0].province, addressInfo[0].city, addressInfo[0].district, addressInfo[0].detail_address]
      );

      const order_id = orderResult.insertId;

      // 插入订单硬件关联
      for (const hardware_id of hardware_ids) {
        // 获取硬件价格
        const [hardware] = await connection.execute(
          'SELECT price FROM hardware_info WHERE hardware_id = ?',
          [hardware_id]
        );

        if (hardware.length > 0) {
          await connection.execute(
            'INSERT INTO order_hardware (order_id, hardware_id, quantity, price) VALUES (?, ?, ?, ?)',
            [order_id, hardware_id, 1, hardware[0].price]
          );
        }
      }

      await connection.commit();

      // 返回订单信息和地址信息
      res.json({
        success: true,
        message: '订单提交成功',
        order_id,
        address: addressInfo
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('提交订单失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取方案包含的硬件详情
router.get('/plans/:id/hardware', userAuth, async (req, res) => {
  try {
    const { id } = req.params;

    // 获取方案关联的硬件详情
    const [hardwareResult] = await pool.execute(`
      SELECT hi.hardware_id, hi.brand, hi.model, hi.price, hi.category_id, hi.image_url 
      FROM hardware_info hi
      INNER JOIN plan_hardware ph ON hi.hardware_id = ph.hardware_id
      WHERE ph.plan_id = ? AND hi.status = 'online'
    `, [id]);

    // 转换数据格式
    const hardwareList = hardwareResult.map(hardware => ({
      id: hardware.hardware_id,
      brand: hardware.brand,
      model: hardware.model,
      price: hardware.price,
      categoryId: hardware.category_id,
      imageUrl: hardware.image_url
    }));

    res.json({ success: true, data: hardwareList });
  } catch (error) {
    console.error('获取方案硬件详情失败:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 保存收货地址接口
router.post('/shipping-address', userAuth, async (req, res) => {
  try {
    const { receiver_name, phone, province, city, district, detail_address, is_default } = req.body;
    const user_id = req.user.user_id;

    // 验证必要字段
    if (!receiver_name || !phone || !province || !city || !district || !detail_address) {
      return res.status(400).json({ error: '请提供完整的收货地址信息' });
    }

    // 确保is_default字段是整数类型（0或1）
    // 处理各种可能的输入类型：布尔值、字符串、数字
    let isDefaultInt = 0;
    if (is_default === true || is_default === 'true' || is_default === 1 || is_default === '1') {
      isDefaultInt = 1;
    }

    // 插入收货地址
    const [result] = await pool.execute(
      'INSERT INTO shipping_address (user_id, receiver_name, phone, province, city, district, detail_address, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [user_id, receiver_name, phone, province, city, district, detail_address, isDefaultInt]
    );

    res.json({ success: true, address_id: result.insertId, message: '收货地址保存成功' });
  } catch (error) {
    console.error('保存收货地址失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 订单相关接口 - 只返回用户自己的订单
router.get('/orders', userAuth, async (req, res) => {
  try {
    const user_id = req.user.user_id;

    // 返回用户自己的订单，包含地址信息
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name,
             o.receiver_name, o.phone, o.province, o.city, o.district, o.detail_address
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      WHERE o.user_id = ?
    `, [user_id]);
    res.json(rows);
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

router.get('/orders/:id', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // 返回订单详情，包括存储的地址信息
    const [rows] = await pool.execute(`
      SELECT o.order_id, o.user_id, o.total_price, o.order_time, o.status_id, os.status_name, o.shipping_address_id, 
             o.receiver_name, o.phone, o.province, o.city, o.district, o.detail_address
      FROM orders o 
      LEFT JOIN order_status os ON o.status_id = os.status_id
      WHERE o.order_id = ? AND o.user_id = ?
    `, [id, user_id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: '订单不存在或无权访问' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取订单硬件信息接口
router.get('/orders/:id/hardware', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // 验证订单是否属于当前用户
    const [order] = await pool.execute('SELECT order_id FROM orders WHERE order_id = ? AND user_id = ?', [id, user_id]);
    if (order.length === 0) {
      return res.status(404).json({ error: '订单不存在或无权访问' });
    }

    // 获取订单硬件信息
    const [hardwareResult] = await pool.execute(`
      SELECT hi.hardware_id, hi.brand, hi.model, hi.price, hi.parameters
      FROM hardware_info hi
      INNER JOIN order_hardware oh ON hi.hardware_id = oh.hardware_id
      WHERE oh.order_id = ?
    `, [id]);

    res.json(hardwareResult);
  } catch (error) {
    console.error('获取订单硬件信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取用户收货地址列表接口
router.get('/shipping-address', userAuth, async (req, res) => {
  try {
    const user_id = req.user.user_id;

    console.log('获取用户收货地址列表请求:', { user_id: user_id });

    // 查询用户的所有收货地址
    const [addresses] = await pool.execute('SELECT * FROM shipping_address WHERE user_id = ?', [user_id]);
    console.log('用户收货地址列表:', addresses);

    res.json(addresses);
  } catch (error) {
    console.error('获取收货地址列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取收货地址信息接口
router.get('/shipping-address/:id', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // 验证地址是否属于当前用户
    const [address] = await pool.execute('SELECT * FROM shipping_address WHERE address_id = ? AND user_id = ?', [id, user_id]);
    console.log('地址查询结果:', address);

    if (address.length === 0) {
      console.log('地址不存在或不属于当前用户:', { address_id: id, user_id });
      // 地址不存在时返回一个默认地址对象，确保订单地址显示不受影响
      return res.json({
        address_id: id,
        user_id: user_id,
        receiver_name: '未知',
        phone: '未知',
        province: '',
        city: '',
        district: '',
        detail_address: '该地址已被删除',
        is_default: 0,
        creation_time: null,
        update_time: null
      });
    }

    res.json(address[0]);
  } catch (error) {
    console.error('获取收货地址信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新收货地址接口
router.put('/shipping-address/:id', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const { receiver_name, phone, province, city, district, detail_address, is_default } = req.body;

    console.log('更新收货地址请求:', { address_id: id, user_id: user_id, ...req.body });

    // 验证地址是否属于当前用户
    const [existingAddress] = await pool.execute('SELECT * FROM shipping_address WHERE address_id = ? AND user_id = ?', [id, user_id]);
    if (existingAddress.length === 0) {
      return res.status(404).json({ error: '地址不存在或无权访问' });
    }

    // 更新地址
    // 确保is_default字段是整数类型（0或1）
    // 处理各种可能的输入类型：布尔值、字符串、数字
    let isDefaultInt = 0;
    if (is_default === true || is_default === 'true' || is_default === 1 || is_default === '1') {
      isDefaultInt = 1;
    }
    await pool.execute(
      'UPDATE shipping_address SET receiver_name = ?, phone = ?, province = ?, city = ?, district = ?, detail_address = ?, is_default = ?, update_time = NOW() WHERE address_id = ? AND user_id = ?',
      [receiver_name, phone, province, city, district, detail_address, isDefaultInt, id, user_id]
    );

    res.json({ success: true, message: '地址更新成功' });
    console.log('地址更新成功:', { address_id: id, user_id: user_id });
  } catch (error) {
    console.error('更新收货地址失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除收货地址接口
router.delete('/shipping-address/:id', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    console.log('删除收货地址请求:', { address_id: id, user_id: user_id });

    // 验证地址是否属于当前用户
    const [existingAddress] = await pool.execute('SELECT * FROM shipping_address WHERE address_id = ? AND user_id = ?', [id, user_id]);
    if (existingAddress.length === 0) {
      return res.status(404).json({ error: '地址不存在或无权访问' });
    }

    // 开始事务
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 暂时禁用外键约束
      await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

      // 删除地址
      await connection.execute('DELETE FROM shipping_address WHERE address_id = ? AND user_id = ?', [id, user_id]);

      // 重新启用外键约束
      await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

      await connection.commit();
      res.json({ success: true, message: '地址删除成功' });
      console.log('地址删除成功:', { address_id: id, user_id: user_id });
    } catch (error) {
      await connection.rollback();
      console.error('删除收货地址失败:', error);
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('删除收货地址失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取用户信息接口
router.get('/info', userAuth, async (req, res) => {
  try {
    const user_id = req.user.user_id;

    // 查询用户信息
    const [users] = await pool.execute('SELECT user_id, username, nickname, phone, email, registration_time FROM user WHERE user_id = ?', [user_id]);
    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新用户信息接口
router.put('/info', userAuth, async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { username, nickname, phone, email } = req.body;

    // 更新用户信息
    await pool.execute(
      'UPDATE user SET username = ?, nickname = ?, phone = ?, email = ? WHERE user_id = ?',
      [username, nickname, phone, email, user_id]
    );

    // 返回更新后的用户信息
    const [users] = await pool.execute('SELECT user_id, username, nickname, phone, email, registration_time FROM user WHERE user_id = ?', [user_id]);
    res.json(users[0]);
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 设置默认地址接口
router.put('/shipping-address/:id/default', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // 验证地址是否属于当前用户
    const [existingAddress] = await pool.execute('SELECT * FROM shipping_address WHERE address_id = ? AND user_id = ?', [id, user_id]);
    if (existingAddress.length === 0) {
      return res.status(404).json({ error: '地址不存在或无权访问' });
    }

    // 开始事务
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 将用户的所有地址设置为非默认
      await connection.execute('UPDATE shipping_address SET is_default = 0 WHERE user_id = ?', [user_id]);

      // 将指定地址设置为默认
      await connection.execute('UPDATE shipping_address SET is_default = 1 WHERE address_id = ? AND user_id = ?', [id, user_id]);

      await connection.commit();
      res.json({ success: true, message: '地址已设置为默认' });
    } catch (error) {
      await connection.rollback();
      console.error('设置默认地址失败:', error);
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('设置默认地址失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取收藏列表接口
router.get('/favorites', userAuth, async (req, res) => {
  try {
    const user_id = req.user.user_id;

    // 查询用户的收藏列表
    const [favorites] = await pool.execute(`
      SELECT f.favorite_id, f.hardware_id, hi.brand, hi.model, hi.price, hi.category_id, hi.image_url
      FROM favorites f
      INNER JOIN hardware_info hi ON f.hardware_id = hi.hardware_id
      WHERE f.user_id = ?
    `, [user_id]);

    res.json(favorites);
  } catch (error) {
    console.error('获取收藏列表失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除收藏接口
router.delete('/favorites/:id', userAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // 验证收藏是否属于当前用户
    const [existingFavorite] = await pool.execute('SELECT * FROM favorites WHERE favorite_id = ? AND user_id = ?', [id, user_id]);
    if (existingFavorite.length === 0) {
      return res.status(404).json({ error: '收藏不存在或无权访问' });
    }

    // 删除收藏
    await pool.execute('DELETE FROM favorites WHERE favorite_id = ? AND user_id = ?', [id, user_id]);

    res.json({ success: true, message: '收藏已删除' });
  } catch (error) {
    console.error('删除收藏失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
