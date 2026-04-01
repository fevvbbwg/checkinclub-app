import {
    CreateGoalRequest,
    GoalResponse
} from '../types/goal';
import apiClient from './api';

const goalService = {

    createGoal: async (data: CreateGoalRequest): Promise<GoalResponse> => {
        const response = await apiClient.post('/goals', data);
        return response.data.data;
    },

    getMyGoals: async (): Promise<GoalResponse[]> => {
        const response = await apiClient.get('/goals');
        return response.data.data;
    },

    getGoal: async (goalId: number): Promise<GoalResponse> => {
        const response = await apiClient.get(`/goals/${goalId}`);
        return response.data.data;
    },
};

export default goalService;
