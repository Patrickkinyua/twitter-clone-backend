import api from './api';
import type { StudyGroup } from '../types';

export const studyGroupService = {
  async createStudyGroup(data: {
    name: string;
    description?: string;
    subject: string;
    maxMembers?: number;
    isPublic?: boolean;
    tags?: string[];
    meetingSchedule?: {
      day?: string;
      time?: string;
      location?: string;
    };
  }) {
    const response = await api.post<{ message: string; group: StudyGroup }>('/study-groups/create', data);
    return response.data;
  },

  async getAllStudyGroups(params?: {
    subject?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const response = await api.get<{ groups: StudyGroup[]; pagination: any }>('/study-groups/all', {
      params,
    });
    return response.data;
  },

  async getStudyGroupById(id: string) {
    const response = await api.get<StudyGroup>(`/study-groups/${id}`);
    return response.data;
  },

  async getUserStudyGroups() {
    const response = await api.get<{ groups: StudyGroup[] }>('/study-groups/my-groups');
    return response.data.groups;
  },

  async joinStudyGroup(id: string) {
    const response = await api.post<{ message: string; group: StudyGroup }>(`/study-groups/join/${id}`);
    return response.data;
  },

  async leaveStudyGroup(id: string) {
    const response = await api.post<{ message: string; group: StudyGroup }>(`/study-groups/leave/${id}`);
    return response.data;
  },

  async updateStudyGroup(id: string, data: Partial<StudyGroup>) {
    const response = await api.put<{ message: string; group: StudyGroup }>(`/study-groups/update/${id}`, data);
    return response.data;
  },

  async deleteStudyGroup(id: string) {
    const response = await api.delete<{ message: string }>(`/study-groups/delete/${id}`);
    return response.data;
  },
};
