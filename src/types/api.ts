export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?:{
        message: string,
        code: string;
    }
}

export interface PaginatedResponse<T>{
    items: T[],
    total: number;
    page: number;
    pageSize: number;
}

