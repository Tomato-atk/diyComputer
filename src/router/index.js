import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user.js'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home/index.vue'),
    meta: { title: '电脑DIY装配选配系统' }
  },
  {
    path: '/assembly',
    name: 'Assembly',
    component: () => import('../views/Assembly/index.vue'),
    meta: { title: '装配选配' }
  },
  {
    path: '/plans',
    name: 'Plans',
    component: () => import('../views/Assembly/index.vue'),
    meta: { title: '方案列表' }
  },
  {
    path: '/configs',
    name: 'Configs',
    component: () => import('../views/Assembly/index.vue'),
    meta: { title: '配置列表' }
  },
  {
    path: '/hardware/:id',
    name: 'HardwareDetail',
    component: () => import('../views/HardwareDetail.vue'),
    meta: { title: '硬件详情' }
  },
  {
    path: '/plan/:id',
    name: 'PlanDetail',
    component: () => import('../views/PlanDetail.vue'),
    meta: { title: '方案详情' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '用户登录', requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { title: '用户注册', requiresAuth: false }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('../views/ForgotPassword.vue'),
    meta: { title: '忘记密码', requiresAuth: false }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Profile.vue'),
    meta: { title: '个人中心' }
  },
  {
    path: '/order/:id',
    name: 'OrderDetail',
    component: () => import('../views/OrderDetail.vue'),
    meta: { title: '订单详情' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫，设置页面标题和检查认证状态
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title
  }

  // 初始化用户状态
  const userStore = useUserStore()
  userStore.init()

  next()
})

export default router