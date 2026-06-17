export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    statusCode?: number;
    message?: string | string[];
  };
};
