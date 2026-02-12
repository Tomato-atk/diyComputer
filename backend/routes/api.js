import express from 'express';

// 导入路由模块
import userRoutes from './userRoutes.js';
import adminRoutes from './adminRoutes.js';
import publicRoutes from './publicRoutes.js';

const router = express.Router();

// 测试接口
router.get('/test', (req, res) => {
  res.json({ message: 'API测试成功' });
});

// 挂载路由
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);
router.use('/', publicRoutes);

export default router;