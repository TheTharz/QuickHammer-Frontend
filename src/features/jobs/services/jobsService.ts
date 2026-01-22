import apiClient from '../../../shared/utils/apiClient';
import type { JobsResponse, GetJobsParams, CreateJobRequest, CreateJobResponse, CreateBidRequest, CreateBidResponse, BidsResponse, GetBidsByJobParams, GetBidsParams, AcceptBidResponse, JobDetails } from '../types/index';

export const jobsService = {
  getAllJobs: async (params: GetJobsParams = { page: 0, size: 10 }): Promise<JobsResponse> => {
    const response = await apiClient.get<JobsResponse>('/jobs/get-all-jobs', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
      },
    });
    return response.data;
  },

  getMyJobs: async (params: GetJobsParams = { page: 0, size: 10 }): Promise<JobsResponse> => {
    const response = await apiClient.get<JobsResponse>('/jobs/get-my-jobs', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
      },
    });
    return response.data;
  },

  getJobsAssignedToMe: async (params: GetJobsParams = { page: 0, size: 10 }): Promise<JobsResponse> => {
    const response = await apiClient.get<JobsResponse>('/jobs/jobs-assigned-to-me', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
      },
    });
    return response.data;
  },

  createJob: async (data: CreateJobRequest): Promise<CreateJobResponse> => {
    const response = await apiClient.post<CreateJobResponse>('/jobs/create-job', data);
    return response.data;
  },

  createBid: async (data: CreateBidRequest): Promise<CreateBidResponse> => {
    const response = await apiClient.post<CreateBidResponse>('/bids/create-bid', data);
    return response.data;
  },

  getBidsByJob: async (params: GetBidsByJobParams): Promise<BidsResponse> => {
    const response = await apiClient.get<BidsResponse>('/bids/bids-by-job', {
      params: {
        jobId: params.jobId,
        page: params.page ?? 0,
        size: params.size ?? 10,
      },
    });
    return response.data;
  },

  acceptBid: async (bidId: number): Promise<AcceptBidResponse> => {
    const response = await apiClient.post<AcceptBidResponse>('/bids/accept-bid', null, {
      params: {
        bidId,
      },
    });
    return response.data;
  },

  getBidsPlacedByMe: async (params: GetBidsParams = { page: 0, size: 10 }): Promise<BidsResponse> => {
    const response = await apiClient.get<BidsResponse>('/bids/bids-placed-by-me', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
      },
    });
    return response.data;
  },

  getJobDetails: async (jobId: number): Promise<JobDetails> => {
    const response = await apiClient.get<JobDetails>('/jobs/get-job-details', {
      params: {
        jobId,
      },
    });
    return response.data;
  },
};
