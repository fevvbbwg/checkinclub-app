import { DashboardResponse } from '../types/goal';
import apiClient from './api';

const dashboardService = {

    getDashboard: async (): Promise<DashboardResponse> => {
        const response = await apiClient.get('/dashboard');
        return response.data.data;
    },
};

export default dashboardService;