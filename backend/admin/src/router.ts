import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('./modules/login/index.vue')
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('./modules/dashboard/index.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/hardware',
    name: 'Hardware',
    component: () => import('./modules/hardware/index.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('./modules/users/index.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('./modules/orders/index.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory('/admin/'),
  routes
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  // 检查是否需要认证
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  
  // 检查是否已登录（从localStorage获取token）
  const isLoggedIn = localStorage.getItem('adminToken') !== null
  
  if (requiresAuth && !isLoggedIn) {
    // 需要认证但未登录，重定向到登录页
    next({ path: '/login' })
  } else if (to.path === '/login' && isLoggedIn) {
    // 已登录但访问登录页，重定向到 dashboard
    next({ path: '/dashboard' })
  } else {
    // 其他情况，正常跳转
    next()
  }
})

export default router
