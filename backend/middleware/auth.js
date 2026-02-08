import pool from '../config/db.js';
import jwt from 'jsonwebtoken';

// JWT 密钥
const JWT_SECRET = 'your-secret-key';

// 管理员认证中间件
export const adminAuth = async (req, res, next) => {
  try {
    // 从请求头获取认证信息
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: '请提供认证信息' });
    }
    
    // 提取 token
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: '请提供认证信息' });
    }
    
    // 验证 token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 验证管理员身份
    const [rows] = await pool.execute('SELECT * FROM admin WHERE admin_id = ? AND username = ?', [decoded.adminId, decoded.username]);
    
    if (rows.length === 0) {
      return res.status(401).json({ error: '认证失败，管理员不存在' });
    }
    
    // 将管理员信息存储到请求对象中
    req.admin = rows[0];
    next();
  } catch (error) {
    console.error('管理员认证失败:', error);
    res.status(401).json({ error: '认证失败，无效的 token' });
  }
};

// 用户认证中间件
export const userAuth = async (req, res, next) => {
  try {
    // 从请求头获取认证信息
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: '请提供认证信息' });
    }
    
    // 提取 token
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: '请提供认证信息' });
    }
    
    // 验证 token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 验证用户身份
    const [rows] = await pool.execute('SELECT * FROM user WHERE user_id = ? AND username = ?', [decoded.userId, decoded.username]);
    
    if (rows.length === 0) {
      return res.status(401).json({ error: '认证失败，用户不存在' });
    }
    
    // 将用户信息存储到请求对象中
    req.user = rows[0];
    next();
  } catch (error) {
    console.error('用户认证失败:', error);
    res.status(401).json({ error: '认证失败，无效的 token' });
  }
};


