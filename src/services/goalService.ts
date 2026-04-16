import {
    CreateGoalRequest, GoalCheckinsResponse, GoalDayTasksResponse, GoalFeedResponse, GoalHeatmapResponse,
    GoalResponse
} from '../types/goal';
import apiClient from './api';

const goalService = {

    createGoal: async (data: CreateGoalRequest): Promise<GoalResponse> => {
        const response = await apiClient.post('/goals', data);
        return response.data.data;
    },
    getGoalHeatmap: async (goalId: number): Promise<GoalHeatmapResponse> => {
        const response = await apiClient.get(`/goals/${goalId}/heatmap`);
        return response.data.data;
    },
    getGoalFeed: async (
        goalId: number,
        filter: 'ALL' | 'EXECUTION' | 'MEASUREMENT' = 'ALL'
    ): Promise<GoalFeedResponse> => {
        const response = await apiClient.get(`/goals/${goalId}/feed`, {
            params: { filter },
        });
        return response.data.data;
    },
    async getGoalDayTasks(goalId: number, date: string): Promise<GoalDayTasksResponse> {
        const response = await apiClient.get(`/goals/${goalId}/days/${date}`);
        return response.data.data;
    },

    getMyGoals: async (): Promise<GoalResponse[]> => {
        const response = await apiClient.get('/goals');
        return response.data.data;
    },
    getGoalCheckins: async (goalId: number): Promise<GoalCheckinsResponse> => {
        const response = await apiClient.get(`/goals/${goalId}/checkins`);
        return response.data.data;
    },

    getGoal: async (goalId: number): Promise<GoalResponse> => {
        const response = await apiClient.get(`/goals/${goalId}`);
        return response.data.data;
    },
};

export default goalService;
