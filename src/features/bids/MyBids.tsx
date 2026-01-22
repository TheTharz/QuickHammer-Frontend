import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../auth/services/authService';
import { jobsService } from '../jobs/services/jobsService';
import type { Job, Bid } from '../jobs/types/index';
import Navbar from '../../shared/components/Navbar';
import './MyBids.css';

interface JobWithBids extends Job {
  bids: Bid[];
  bidsLoading: boolean;
  bidsPage: number;
  bidsTotalPages: number;
  showBids: boolean;
}

const MyBids = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [activeTab, setActiveTab] = useState<'created' | 'assigned'>('created');
  const [jobs, setJobs] = useState<JobWithBids[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    if (activeTab === 'created') {
      fetchMyJobs(currentPage);
    } else {
      fetchAssignedJobs(currentPage);
    }
  }, [currentPage, activeTab]);

  const fetchMyJobs = async (page: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await jobsService.getMyJobs({ page, size: 10 });
      const jobsWithBids: JobWithBids[] = response.jobs.map(job => ({
        ...job,
        bids: [],
        bidsLoading: false,
        bidsPage: 0,
        bidsTotalPages: 0,
        showBids: false,
      }));
      setJobs(jobsWithBids);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedJobs = async (page: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await jobsService.getJobsAssignedToMe({ page, size: 10 });
      const jobsWithBids: JobWithBids[] = response.jobs.map(job => ({
        ...job,
        bids: [],
        bidsLoading: false,
        bidsPage: 0,
        bidsTotalPages: 0,
        showBids: false,
      }));
      setJobs(jobsWithBids);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load assigned jobs');
    } finally {
      setLoading(false);
    }
  };

  const toggleBids = async (jobId: number) => {
    const jobIndex = jobs.findIndex(j => j.jobId === jobId);
    if (jobIndex === -1) return;

    const job = jobs[jobIndex];
    
    // If already showing, just toggle closed
    if (job.showBids) {
      setJobs(prevJobs => {
        const updated = [...prevJobs];
        updated[jobIndex] = { ...updated[jobIndex], showBids: false };
        return updated;
      });
      return;
    }

    // Show bids section first
    setJobs(prevJobs => {
      const updated = [...prevJobs];
      updated[jobIndex] = { ...updated[jobIndex], showBids: true };
      return updated;
    });

    // Load bids if not already loaded
    if (job.bids.length === 0) {
      await fetchBidsForJob(jobId, 0);
    }
  };

  const fetchBidsForJob = async (jobId: number, page: number) => {
    const jobIndex = jobs.findIndex(j => j.jobId === jobId);
    if (jobIndex === -1) return;

    // Set loading state
    setJobs(prevJobs => {
      const updated = [...prevJobs];
      updated[jobIndex] = { ...updated[jobIndex], bidsLoading: true };
      return updated;
    });

    try {
      const response = await jobsService.getBidsByJob({ jobId, page, size: 5 });
      setJobs(prevJobs => {
        const updated = [...prevJobs];
        updated[jobIndex] = {
          ...updated[jobIndex],
          bids: response.bids,
          bidsPage: response.page,
          bidsTotalPages: response.totalPages,
          bidsLoading: false,
        };
        return updated;
      });
    } catch (err: any) {
      console.error('Failed to load bids:', err);
      setJobs(prevJobs => {
        const updated = [...prevJobs];
        updated[jobIndex] = { ...updated[jobIndex], bidsLoading: false };
        return updated;
      });
    }
  };

  const handleAcceptBid = async (bidId: number, jobId: number) => {
    if (!window.confirm('Are you sure you want to accept this bid? This action cannot be undone.')) {
      return;
    }

    try {
      await jobsService.acceptBid(bidId);
      // Refresh the job and its bids after accepting
      await fetchMyJobs(currentPage);
      // Re-fetch bids for this specific job if it's still shown
      const jobIndex = jobs.findIndex(j => j.jobId === jobId);
      if (jobIndex !== -1 && jobs[jobIndex].showBids) {
        await fetchBidsForJob(jobId, 0);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to accept bid');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'accepted':
        return 'status-accepted';
      case 'rejected':
        return 'status-rejected';
      case 'pending':
      default:
        return 'status-pending';
    }
  };

  return (
    <div className="my-bids-container">
      <Navbar />

      <main className="my-bids-content">
        <div className="my-bids-section">
          <div className="section-header">
            <h2 className="section-title">My Jobs & Bids</h2>
            <p className="section-subtitle">
              {activeTab === 'created' 
                ? 'View all bids placed on your job postings' 
                : 'View jobs that have been assigned to you'}
            </p>
          </div>

          <div className="tabs-container">
            <button
              className={`tab-button ${activeTab === 'created' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('created');
                setCurrentPage(0);
              }}
            >
              Jobs I Created
            </button>
            <button
              className={`tab-button ${activeTab === 'assigned' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('assigned');
                setCurrentPage(0);
              }}
            >
              Jobs Assigned to Me
            </button>
          </div>

          {error && <div className="error-banner">{error}</div>}

          {loading ? (
            <div className="loading-state">Loading your jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <p>
                {activeTab === 'created' 
                  ? "You haven't created any jobs yet" 
                  : "No jobs have been assigned to you yet"}
              </p>
              {activeTab === 'created' && (
                <button onClick={() => navigate('/create-job')} className="create-job-cta">
                  Create Your First Job
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="jobs-list">
                {jobs.map((job) => (
                  <div key={job.jobId} className="job-item">
                    <div className="job-item-header">
                      <div className="job-item-info">
                        <h3 className="job-item-title">{job.title}</h3>
                        <div className="job-meta">
                          <span className="job-category">{job.category}</span>
                          <span className={`job-status status-${job.status.toLowerCase()}`}>
                            {job.status}
                          </span>
                        </div>
                      </div>
                      <div className="job-item-actions">
                        <span className="job-item-budget">${job.budget.toFixed(2)}</span>
                        {activeTab === 'created' && (
                          <button
                            onClick={() => toggleBids(job.jobId)}
                            className="view-bids-button"
                          >
                            {job.showBids ? 'Hide Bids' : 'See Bids'}
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="job-item-details">
                      <p className="job-description">{job.description}</p>
                      <div className="job-stats">
                        <span className="job-date">Posted: {formatDate(job.createdAt)}</span>
                        {job.assignedToId && (
                          <span className="job-assigned">
                            {activeTab === 'created' 
                              ? `Assigned to: #${job.assignedToId}` 
                              : 'Assigned to you'}
                          </span>
                        )}
                        {job.agreedBidBudget && (
                          <span className="job-agreed-budget">Agreed: ${job.agreedBidBudget.toFixed(2)}</span>
                        )}
                      </div>
                    </div>

                    {activeTab === 'created' && job.showBids && (
                      <div className="bids-container">
                        {job.bidsLoading ? (
                          <div className="bids-loading">Loading bids...</div>
                        ) : job.bids.length === 0 ? (
                          <div className="no-bids">No bids yet for this job</div>
                        ) : (
                          <div className="bids-list">
                            {job.bids.map((bid) => (
                              <div key={bid.bidId} className="bid-card">
                                <div className="bid-header">
                                  <div className="bid-info">
                                    <span className="bid-amount">${bid.amount.toFixed(2)}</span>
                                    <span className={`bid-status ${getStatusClass(bid.status)}`}>
                                      {bid.status}
                                    </span>
                                  </div>
                                  <span className="bid-date">{formatDate(bid.updatedAt)}</span>
                                </div>
                                <p className="bid-message">{bid.message}</p>
                                <div className="bid-footer">
                                  <div className="bid-footer-info">
                                    <span className="bidder-id">Bidder ID: {bid.bidderId}</span>
                                    <span className="bid-id">Bid #{bid.bidId}</span>
                                  </div>
                                  {bid.status.toLowerCase() === 'pending' && (
                                    <button
                                      onClick={() => handleAcceptBid(bid.bidId, job.jobId)}
                                      className="accept-bid-button"
                                    >
                                      Accept Bid
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                            
                            {job.bidsTotalPages > 1 && (
                              <div className="bids-pagination">
                                <button
                                  onClick={() => fetchBidsForJob(job.jobId, Math.max(0, job.bidsPage - 1))}
                                  disabled={job.bidsPage === 0}
                                  className="pagination-button"
                                >
                                  Previous
                                </button>
                                <span className="pagination-info">
                                  Page {job.bidsPage + 1} of {job.bidsTotalPages}
                                </span>
                                <button
                                  onClick={() => fetchBidsForJob(job.jobId, Math.min(job.bidsTotalPages - 1, job.bidsPage + 1))}
                                  disabled={job.bidsPage === job.bidsTotalPages - 1}
                                  className="pagination-button"
                                >
                                  Next
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-button"
                    onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
                    disabled={currentPage === 0}
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {currentPage + 1} of {totalPages}
                  </span>
                  <button
                    className="pagination-button"
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
                    disabled={currentPage === totalPages - 1}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyBids;
