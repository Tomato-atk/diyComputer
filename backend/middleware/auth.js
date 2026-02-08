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
    const { userId } = req.headers;
    
    if (!userId) {
      return res.status(401).json({ error: '请提供用户ID' });
    }
    
    // 验证用户身份
    const [rows] = await pool.execute('SELECT * FROM user WHERE user_id = ?', [userId]);
    
    if (rows.length === 0) {
      return res.status(401).json({ error: '用户不存在' });
    }
    
    // 将用户信息存储到请求对象中
    req.user = rows[0];
    next();
  } catch (error) {
    console.error('用户认证失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

// 数据过滤函数：过滤敏感字段
export const filterSensitiveData = (data, isAdmin = false) => {
  if (!data) return data;
  
  // 处理数组
  if (Array.isArray(data)) {
    return data.map(item => filterSensitiveData(item, isAdmin));
  }
  
  // 处理对象
  if (typeof data === 'object') {
    const filteredData = { ...data };
    
    // 过滤敏感字段
    if (filteredData.password) {
      delete filteredData.password;
    }
    
    // 非管理员不返回额外敏感字段
    if (!isAdmin) {
      // 可以根据需要添加更多需要过滤的字段
    }
    
    return filteredData;
  }
  
  return data;
};
