import { Response } from 'express';

export interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
  error?: any;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

export class ResponseHandler {
  static success(res: Response, data?: any, message?: string, statusCode: number = 200): void {
    const response: ApiResponse = {
      success: true,
      ...(message && { message }),
      ...(data && { data }),
    };
    res.status(statusCode).json(response);
  }

  static error(res: Response, message: string, statusCode: number = 500, error?: any): void {
    const response: ApiResponse = {
      success: false,
      message,
      ...(error && process.env.NODE_ENV === 'development' && { error }),
    };
    res.status(statusCode).json(response);
  }

  static paginated(res: Response, data: any, total: number, page: number, limit: number, message?: string): void {
    const totalPages = Math.ceil(total / limit);
    const response: ApiResponse = {
      success: true,
      ...(message && { message }),
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
    res.json(response);
  }
}