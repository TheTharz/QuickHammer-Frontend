export interface Job {
  jobId: number;
  title: string;
  description: string;
  budget: number;
  status: string;
  category: string;
  clientId: number;
  assignedToId: number | null;
  agreedBidBudget: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobsResponse {
  jobs: Job[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface GetJobsParams {
  page?: number;
  size?: number;
}

export interface CreateJobRequest {
  title: string;
  description: string;
  budget: number;
  category: string;
  clientId: number;
}

export interface CreateJobResponse {
  jobId: number;
}

export interface CreateBidRequest {
  jobId: string;
  bidderId: string;
  amount: number;
  message: string;
}

export interface CreateBidResponse {
  bidId: number;
}

export interface AcceptBidResponse {
  bidId: number;
}

export interface Bid {
  bidId: number;
  jobId: number;
  bidderId: number;
  amount: number;
  message: string;
  status: string;
  updatedAt: string;
}

export interface BidsResponse {
  bids: Bid[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface GetBidsByJobParams {
  jobId: number;
  page?: number;
  size?: number;
}

export interface GetBidsParams {
  page?: number;
  size?: number;
}

export interface JobDetails {
  jobId: number;
  title: string;
  description: string;
  budget: number;
  status: string;
  category: string;
  clientId: number;
  createdAt: string;
  updatedAt: string;
}
