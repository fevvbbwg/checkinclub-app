import { DashboardResponse } from '../types/goal';
import apiClient from './api';

const homeService = {

    getDashboard: async (): Promise<DashboardResponse> => {
        const response = await apiClient.get('/home');
        console.log(response.data.data);
        return response.data.data;
    },
};

export default homeService;