export interface ErrorDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: ErrorDetail[];
  readonly retryAfter?: number;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: ErrorDetail[],
    retryAfter?: number,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

export const errors = {
  badRequest: (message = '请求参数不合法') => new AppError(400, 'BAD_REQUEST', message),
  unauthorized: (message = '未登录') => new AppError(401, 'UNAUTHORIZED', message),
  codeInvalid: (message = '验证码错误或已过期') => new AppError(401, 'CODE_INVALID', message),
  forbidden: (message = '无权访问') => new AppError(403, 'FORBIDDEN', message),
  notFound: (message = '资源不存在') => new AppError(404, 'NOT_FOUND', message),
  conflict: (message = '操作冲突') => new AppError(409, 'CONFLICT', message),
  outOfStock: (message = '库存不足') => new AppError(409, 'OUT_OF_STOCK', message),
  invalidState: (message = '当前状态不允许该操作') => new AppError(409, 'INVALID_STATE', message),
  validation: (details?: ErrorDetail[], message = '请求参数不合法') =>
    new AppError(422, 'VALIDATION_ERROR', message, details),
  rateLimited: (message = '请求过于频繁', retryAfter?: number) =>
    new AppError(429, 'RATE_LIMITED', message, undefined, retryAfter),
  internal: (message = '服务器内部错误') => new AppError(500, 'INTERNAL_ERROR', message),
};
