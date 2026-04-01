import { ActionDetail, ActionResponse } from '../types/goal';
import apiClient from './api';

const actionService = {

    generateActions: async (goalId: number): Promise<ActionResponse[]> => {
        const response = await apiClient.post(`/actions/${goalId}/actions/generate`);
        return response.data.data;
    },
    getActionsByGoal: async (goalId: number): Promise<ActionResponse[]> => {
        const response = await apiClient.get(`/actions/${goalId}/actions`);
        return response.data.data;
    },
    getActionDetail: async (actionId: number): Promise<ActionDetail> => {
        const response = await apiClient.get(`/actions/${actionId}/detail`);
        return response.data.data;
    },
};

export default actionService;