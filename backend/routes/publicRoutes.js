import express from 'express';
const router = express.Router();
import { USER_API, ADMIN_API, PUBLIC_API, ORDER_API } from '../config/apiEndpoints.js';

// API映射端点
router.get('/api-endpoints', (req, res) => {
  try {
    const { type, field } = req.query;
    let responseData = {};

    // 根据参数返回不同的API映射
    if (type) {
      // 指定了类型
      if (field) {
        // 指定了类型和字段，只返回匹配的字段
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
      } else {
        // 只指定了类型，返回该类型的所有API端点
        switch (type) {
          case 'user':
            responseData = USER_API;
            break;
          case 'admin':
            responseData = ADMIN_API;
            break;
          case 'public':
            responseData = PUBLIC_API;
            break;
          case 'order':
            responseData = ORDER_API;
            break;
        }
      }
    } else {
      // 没有指定参数，返回所有类型的API端点
      responseData = {
        user: USER_API,
        admin: ADMIN_API,
        public: PUBLIC_API,
        order: ORDER_API
      };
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