import pool from '../config/db.js';
import jwt from 'jsonwebtoken';
import { sendFail, sendError } from '../utils/response.js';

// JWT 密钥
const JWT_SECRET = 'your-secret-key';

// 管理员认证中间件
export const adminAuth = async (req, res, next) => {
  try {
    // 1. 先验证 Token 有效性
    const decoded = verifyToken(req);
    if (!decoded || !decoded.adminId) {
      return sendFail(res, '认证失败，请重新登录', 401);
    }

    // 2. 再从数据库“提取”管理员状态，验证账号是否可用
    // 最小化查询：只查询状态字段
    const [rows] = await pool.execute(
      'SELECT admin_id, username FROM admin WHERE admin_id = ? AND username = ?',
      [decoded.adminId, decoded.username]
    );

    if (rows.length === 0) {
      return sendFail(res, '管理员不存在', 401);
    }

    const admin = rows[0];

    req.admin = admin;
    next();
  } catch (error) {
    return sendError(res, '管理员认证过程出错');
  }
};

// 用户认证中间件
export const userAuth = async (req, res, next) => {
  try {
    // 1. 先验证 Token 有效性
    const decoded = verifyToken(req);
    if (!decoded || !decoded.userId) {
      return sendFail(res, '认证失败，请重新登录', 401);
    }

    // 2. 再从数据库“提取”用户状态
    const [rows] = await pool.execute(
      'SELECT user_id, username, status FROM user WHERE user_id = ? AND username = ?',
      [decoded.userId, decoded.username]
    );

    if (rows.length === 0) {
      return sendFail(res, '用户不存在', 401);
    }

    const user = rows[0];

    // 3. 状态检查
    if (user.status === 'disabled' || user.status === '禁用' || user.status === 'active' === false) {
      // 兼容 active/disabled 或 正常/禁用
      if (user.status === 'disabled' || user.status === '禁用') {
        return sendFail(res, '账号已被禁用，请联系管理员', 403);
      }
    }

    req.user = user;
    next();
  } catch (error) {
    return sendError(res, '用户认证过程出错');
  }
};

const verifyToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
};