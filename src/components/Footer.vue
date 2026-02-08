<template>
  <footer class="footer">
    <div class="footer-content">
      <div class="footer-info">
        <h3>电脑DIY装配选配系统</h3>
        <p>为您提供专业的电脑DIY装配方案，让您轻松打造专属电脑</p>
      </div>
      <div class="footer-links">
        <h4>快速链接</h4>
        <ul>
          <li><router-link to="/">首页</router-link></li>
          <li><router-link to="/assembly">装配选配</router-link></li>
          <li><router-link to="/login">登录</router-link></li>
        </ul>
      </div>
      <div class="footer-contact">
        <h4>联系我们</h4>
        <p>客服电话：400-123-4567</p>
        <p>邮箱：service@diycomputer.com</p>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 电脑DIY装配选配系统 版权所有</p>
    </div>
  </footer>
</template>

<script setup>
// Footer 组件
</script>

<style scoped>
.footer {
  background-color: #333;
  color: #fff;
  padding: 60px 20px 30px;
  margin-top: 60px;
  text-align: center;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
  margin-bottom: 40px;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
}

.footer-info h3 {
  font-size: 20px;
  margin-bottom: 20px;
  color: #409eff;
  text-align: center;
}

.footer-info p {
  color: #ccc;
  line-height: 1.5;
  font-size: 14px;
  text-align: center;
}

.footer-links h4,
.footer-contact h4 {
  font-size: 16px;
  margin-bottom: 20px;
  color: #409eff;
  text-align: center;
}

.footer-links ul {
  list-style: none;
  padding: 0;
  margin: 0;
  text-align: center;
}

.footer-links li {
  margin-bottom: 10px;
}

.footer-links a {
  color: #ccc;
  text-decoration: none;
  transition: color 0.3s ease;
  font-size: 14px;
}

.footer-links a:hover {
  color: #409eff;
}

.footer-contact p {
  color: #ccc;
  margin-bottom: 10px;
  font-size: 14px;
  text-align: center;
}

.footer-bottom {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #555;
  color: #ccc;
  font-size: 14px;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .footer-content {
    gap: 30px;
    max-width: 90%;
  }
  
  .footer-bottom {
    max-width: 90%;
  }
}

@media (max-width: 768px) {
  .footer {
    padding: 40px 15px 20px;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .footer-info h3 {
    font-size: 18px;
  }
  
  .footer-links h4,
  .footer-contact h4 {
    font-size: 14px;
  }
  
  .footer-bottom {
    padding-top: 20px;
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .footer {
    padding: 30px 10px 15px;
  }
  
  .footer-content {
    gap: 20px;
  }
  
  .footer-info h3 {
    font-size: 16px;
    margin-bottom: 15px;
  }
  
  .footer-info p {
    font-size: 12px;
  }
  
  .footer-links li {
    margin-bottom: 8px;
  }
  
  .footer-links a {
    font-size: 12px;
  }
  
  .footer-contact p {
    font-size: 12px;
    margin-bottom: 8px;
  }
  
  .footer-bottom {
    padding-top: 15px;
    font-size: 10px;
  }
}
</style>