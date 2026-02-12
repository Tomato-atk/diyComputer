export const sendSuccess = (res, data, statusCode = 200) => {
  res.status(statusCode).json({
    status: 'success',
    data,
  });
};

export const sendFail = (res, message, statusCode = 400) => {
  res.status(statusCode).json({
    status: 'fail',
    message,
  });
};

export const sendError = (res, message = '服务器内部错误', statusCode = 500) => {
  console.error(message); // 在服务器端记录错误
  res.status(statusCode).json({
    status: 'error',
    message,
  });
};
