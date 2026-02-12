<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-main">
        <!-- 1. 品牌信息 -->
        <div class="footer-column brand-col">
          <div class="footer-logo"> <el-icon :size="24" color="#f56c6c">
              <Monitor />
            </el-icon>
            <h3>电脑DIY系统</h3>
          </div>
          <p class="brand-desc">
            为您提供专业、中立、高效的电脑DIY装配方案。无论办公还是电竞，在这里都能找到您的专属配置。
          </p>
          <div class="social-links">
            <el-link :underline="false" class="social-icon"><el-icon :size="20">
                <Platform />
              </el-icon></el-link>
            <el-link :underline="false" class="social-icon"><el-icon :size="20">
                <ChatDotRound />
              </el-icon></el-link>
            <el-link :underline="false" class="social-icon"><el-icon :size="20">
                <VideoCamera />
              </el-icon></el-link>
          </div>
        </div>

        <!-- 2. 快速选配 -->
        <div class="footer-column">
          <h4>装机推荐</h4>
          <ul>
            <li><router-link to="/assembly">装配中心</router-link></li>
            <li><router-link to="/plans">官方方案</router-link></li>
            <li><router-link to="/hardware">硬件库</router-link></li>
          </ul>
        </div>

        <!-- 3. 用户支持 -->
        <div class="footer-column">
          <h4>个人中心</h4>
          <ul>
            <li><router-link to="/profile">我的订单</router-link></li>
            <li><router-link to="/register">立即注册</router-link></li>
            <li><router-link to="/login">用户登录</router-link></li>
          </ul>
        </div>

        <!-- 4. 联系我们 -->
        <div class="footer-column contact-col">
          <h4>联系我们</h4>
          <div class="contact-item">
            <el-icon>
              <Phone />
            </el-icon>
            <span>400-123-4567</span>
          </div>
          <div class="contact-item">
            <el-icon>
              <Message />
            </el-icon>
            <span>service@diy.com</span>
          </div>
          <div class="contact-item">
            <el-icon>
              <Location />
            </el-icon>
            <span>北京市海淀区中关村大街</span>
          </div>
        </div>
      </div>

      <el-divider class="footer-divider" />

      <div class="footer-bottom">
        <p>© 2026 电脑DIY装配选配系统 · Powered by Element Plus</p>
        <div class="bottom-links">
          <span>隐私政策</span>
          <span class="dot">·</span>
          <span>服务协议</span>
          <span class="dot">·</span>
          <span>关于我们</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import {
  Monitor, Phone, Message, Location,
  Platform, ChatDotRound, VideoCamera
} from '@element-plus/icons-vue'
</script>

<style scoped>
.footer {
  background-color: #1a1a1a;
  color: #fff;
  padding: 80px 0 40px;
  margin-top: 80px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-main {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
  gap: 40px;
}

.footer-column h4 {
  color: #fff;
  font-size: 16px;
  margin: 0 0 24px;
  font-weight: 600;
}

/* 品牌列 */
.footer-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.footer-logo h3 {
  margin: 0;
  font-size: 20px;
  letter-spacing: 1px;
}

.brand-desc {
  color: #a3acb9;
  font-size: 14px;
  line-height: 1.8;
  margin-bottom: 24px;
}

.social-links {
  display: flex;
  gap: 16px;
}

.social-icon {
  color: #606266 !important;
  transition: color 0.3s;
}

.social-icon:hover {
  color: #f56c6c !important;
}

/* 列表链接 */
.footer-column ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-column li {
  margin-bottom: 12px;
}

.footer-column a {
  color: #a3acb9;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s;
  display: inline-block;
}

.footer-column a:hover {
  color: #f56c6c;
  transform: translateX(5px);
}

/* 联系方式 */
.contact-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  color: #a3acb9;
  font-size: 14px;
}

.contact-item .el-icon {
  color: #f56c6c;
}

/* 底部区域 */
.footer-divider {
  margin: 60px 0 30px;
  border-color: rgba(255, 255, 255, 0.05);
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #606266;
  font-size: 13px;
}

.bottom-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  opacity: 0.5;
}

/* 响应式适配 */
@media (max-width: 992px) {
  .footer-main {
    grid-template-columns: repeat(2, 1fr);
    gap: 40px;
  }
}

@media (max-width: 768px) {
  .footer {
    padding: 60px 0 30px;
  }

  .footer-main {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .footer-logo,
  .social-links,
  .contact-item {
    justify-content: center;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
}
</style>