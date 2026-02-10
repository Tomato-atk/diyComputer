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
  STATUS: 'status',
  REGISTRATION_TIME: 'registration_time',
  LAST_LOGIN_TIME: 'last_login_time'
};

// 硬件信息表字段
export const HARDWARE_FIELDS = {
  ID: 'hardware_id',
  CATEGORY_ID: 'category_id',
  BRAND: 'brand',
  MODEL: 'model',
  PRICE: 'price',
  STOCK: 'stock',
  PARAMETERS: 'parameters',
  COMPATIBLE_SPECS: 'compatible_specs',
  IMAGE_URL: 'image_url',
  STATUS: 'status',
  CREATE_TIME: 'create_time',
  UPDATE_TIME: 'update_time'
};

// 硬件分类表字段
export const CATEGORY_FIELDS = {
  ID: 'category_id',
  NAME: 'category_name',
  DESCRIPTION: 'description',
  CREATE_TIME: 'create_time',
  UPDATE_TIME: 'update_time'
};

// 硬件兼容规则表字段
export const HARDWARE_COMPATIBILITY_RULE_FIELDS = {
  ID: 'rule_id',
  SOURCE_CATEGORY_ID: 'source_category_id',
  TARGET_CATEGORY_ID: 'target_category_id',
  CONDITION: 'condition',
  DESCRIPTION: 'description',
  CREATE_TIME: 'create_time',
  UPDATE_TIME: 'update_time'
};

// 方案表字段
export const PLAN_FIELDS = {
  ID: 'plan_id',
  USER_ID: 'user_id',
  NAME: 'plan_name',
  DESCRIPTION: 'description',
  TOTAL_PRICE: 'total_price',
  IS_OFFICIAL: 'is_official',
  IS_RECOMMENDED: 'is_recommended',
  STATUS: 'status',
  CREATE_TIME: 'create_time',
  UPDATE_TIME: 'update_time'
};

// 方案硬件关联表字段
export const PLAN_HARDWARE_FIELDS = {
  ID: 'plan_hardware_id',
  PLAN_ID: 'plan_id',
  HARDWARE_ID: 'hardware_id',
  QUANTITY: 'quantity'
};

// 方案标签表字段
export const PLAN_TAG_FIELDS = {
  ID: 'tag_id',
  NAME: 'tag_name',
  CREATE_TIME: 'create_time'
};

// 方案标签关联表字段
export const PLAN_TAG_RELATION_FIELDS = {
  ID: 'plan_tag_relation_id',
  PLAN_ID: 'plan_id',
  TAG_ID: 'tag_id'
};

// 订单表字段
export const ORDER_FIELDS = {
  ID: 'order_id',
  USER_ID: 'user_id',
  PLAN_ID: 'plan_id',
  TOTAL_PRICE: 'total_price',
  ORDER_TIME: 'order_time',
  STATUS_ID: 'status_id',
  SHIPPING_ADDRESS_ID: 'shipping_address_id',
  PAYMENT_METHOD: 'payment_method',
  PAYMENT_TIME: 'payment_time',
  DELIVERY_TIME: 'delivery_time',
  COMPLETION_TIME: 'completion_time'
};

// 订单状态表字段
export const ORDER_STATUS_FIELDS = {
  ID: 'status_id',
  NAME: 'status_name',
  DESCRIPTION: 'description'
};

// 订单硬件表字段
export const ORDER_HARDWARE_FIELDS = {
  ID: 'order_hardware_id',
  ORDER_ID: 'order_id',
  HARDWARE_ID: 'hardware_id',
  QUANTITY: 'quantity',
  PRICE: 'price'
};

// 收货地址表字段
export const SHIPPING_ADDRESS_FIELDS = {
  ID: 'address_id',
  USER_ID: 'user_id',
  RECEIVER_NAME: 'receiver_name',
  PHONE: 'phone',
  PROVINCE: 'province',
  CITY: 'city',
  DISTRICT: 'district',
  DETAIL_ADDRESS: 'detail_address',
  IS_DEFAULT: 'is_default',
  CREATE_TIME: 'create_time',
  UPDATE_TIME: 'update_time'
};

// 库存表字段
export const INVENTORY_FIELDS = {
  ID: 'inventory_id',
  HARDWARE_ID: 'hardware_id',
  QUANTITY: 'quantity',
  MIN_THRESHOLD: 'min_threshold',
  LAST_UPDATE_TIME: 'last_update_time'
};

// 管理员表字段
export const ADMIN_FIELDS = {
  ID: 'admin_id',
  USERNAME: 'username',
  PASSWORD: 'password',
  NICKNAME: 'nickname',
  STATUS: 'status',
  CREATE_TIME: 'create_time',
  LAST_LOGIN_TIME: 'last_login_time'
};

// 权限表字段
export const PERMISSION_FIELDS = {
  ID: 'permission_id',
  NAME: 'permission_name',
  DESCRIPTION: 'description',
  CREATE_TIME: 'create_time'
};

// 管理员权限关联表字段
export const ADMIN_PERMISSION_FIELDS = {
  ID: 'admin_permission_id',
  ADMIN_ID: 'admin_id',
  PERMISSION_ID: 'permission_id'
};

// 公告表字段
export const ANNOUNCEMENT_FIELDS = {
  ID: 'announcement_id',
  TITLE: 'title',
  CONTENT: 'content',
  IS_PUBLISHED: 'is_published',
  PUBLISH_TIME: 'publish_time',
  CREATE_TIME: 'create_time',
  UPDATE_TIME: 'update_time'
};

// 系统日志表字段
export const SYSTEM_LOG_FIELDS = {
  ID: 'log_id',
  OPERATOR: 'operator',
  OPERATION_TYPE: 'operation_type',
  OPERATION_CONTENT: 'operation_content',
  IP_ADDRESS: 'ip_address',
  OPERATION_TIME: 'operation_time'
};

// 评价表字段
export const EVALUATION_FIELDS = {
  ID: 'evaluation_id',
  USER_ID: 'user_id',
  ORDER_ID: 'order_id',
  RATING: 'rating',
  CONTENT: 'content',
  IMAGE_URL: 'image_url',
  EVALUATION_TIME: 'evaluation_time'
};

// 消息通知表字段
export const NOTIFICATION_FIELDS = {
  ID: 'notification_id',
  USER_ID: 'user_id',
  TYPE: 'type',
  TITLE: 'title',
  CONTENT: 'content',
  IS_READ: 'is_read',
  CREATE_TIME: 'create_time'
};

// 收藏表字段
export const COLLECTION_FIELDS = {
  ID: 'collection_id',
  USER_ID: 'user_id',
  PLAN_ID: 'plan_id',
  COLLECT_TIME: 'collect_time'
};

// 装配记录表字段
export const ASSEMBLY_RECORD_FIELDS = {
  ID: 'record_id',
  USER_ID: 'user_id',
  PLAN_ID: 'plan_id',
  ASSEMBLY_TIME: 'assembly_time'
};
