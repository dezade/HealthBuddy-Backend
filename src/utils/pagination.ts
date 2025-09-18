export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationResult {
  skip: number;
  take: number;
  orderBy?: Record<string, 'asc' | 'desc'>;
}

export class PaginationHelper {
  static getPaginationParams(options: PaginationOptions): PaginationResult {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 10));
    const skip = (page - 1) * limit;

    const result: PaginationResult = {
      skip,
      take: limit,
    };

    if (options.sortBy) {
      result.orderBy = {
        [options.sortBy]: options.sortOrder || 'desc',
      };
    }

    return result;
  }
}