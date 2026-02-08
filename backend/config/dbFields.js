// 数据库字段映射表
// 用于统一管理数据库表的字段，方便后续修改

// 用户表字段
export const USER_FIELDS = {
  ID: 'user_id',
  USERNAME: 'username',
  NICKNAME: 'nickname',
  PHONE: 'phone',
  EMAIL: 'email',
  PASSWORD: 'password',
  REGISTRATION_TIME: 'registration_time'
};

// 硬件信息表字段
export const HARDWARE_FIELDS = {
  ID: 'hardware_id',
  BRAND: 'brand',
  MODEL: 'model',
  PRICE: 'price',
  CATEGORY_ID: 'category_id'
};

// 硬件分类表字段
export const CATEGORY_FIELDS = {
  ID: 'category_id',
  NAME: 'category_name',
  DESCRIPTION: 'description'
};

// 方案表字段
export const PLAN_FIELDS = {
  ID: 'plan_id',
  NAME: 'plan_name',
  DESCRIPTION: 'description',
  TOTAL_PRICE: 'total_price'
};

// 订单表字段
export const ORDER_FIELDS = {
  ID: 'order_id',
  USER_ID: 'user_id',
  TOTAL_PRICE: 'total_price',
  ORDER_TIME: 'order_time',
  STATUS_ID: 'status_id'
};

// 订单状态表字段
export const ORDER_STATUS_FIELDS = {
  ID: 'status_id',
  NAME: 'status_name'
};

// 管理员表字段
export const ADMIN_FIELDS = {
  ID: 'admin_id',
  USERNAME: 'username',
  PASSWORD: 'password'
};

// 订单硬件表字段
export const ORDER_HARDWARE_FIELDS = {
  ID: 'order_hardware_id',
  ORDER_ID: 'order_id',
  HARDWARE_ID: 'hardware_id',
  QUANTITY: 'quantity',
  PRICE: 'price'
};
