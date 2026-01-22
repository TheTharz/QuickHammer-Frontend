import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsService } from '../jobs/services/jobsService';
import type { Bid } from '../jobs/types/index';
import Navbar from '../../shared/components/Navbar';
import JobDetailsModal from '../jobs/components/JobDetailsModal';
import './MyBidsPlaced.css';

const MyBidsPlaced = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  useEffect(() => {
    fetchMyBids(currentPage);
  }, [currentPage]);

  const fetchMyBids = async (page: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await jobsService.getBidsPlacedByMe({ page, size: 10 });
      setBids(response.bids);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load your bids');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not updated yet';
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

  const handleViewJobDetails = (jobId: number) => {
    setSelectedJobId(jobId);
  };

  return (
    <div className="my-bids-placed-container">
      <Navbar />

      <main className="my-bids-placed-content">
        <div className="my-bids-placed-section">
          <div className="section-header">
            <h2 className="section-title">My Placed Bids</h2>
            <p className="section-subtitle">View all bids you have placed on jobs</p>
          </div>

          {error && <div className="error-banner">{error}</div>}

          {loading ? (
            <div className="loading-state">Loading your bids...</div>
          ) : bids.length === 0 ? (
            <div className="empty-state">
              <p>You haven't placed any bids yet</p>
              <button onClick={() => navigate('/home')} className="browse-jobs-cta">
                Browse Available Jobs
              </button>
            </div>
          ) : (
            <>
              <div className="bids-grid">
                {bids.map((bid) => (
                  <div key={bid.bidId} className="bid-card-placed">
                    <div className="bid-card-header">
                      <div className="bid-header-left">
                        <span className="bid-amount-large">${bid.amount.toFixed(2)}</span>
                        <span className={`bid-status-badge ${getStatusClass(bid.status)}`}>
                          {bid.status}
                        </span>
                      </div>
                      <span className="bid-id">Bid #{bid.bidId}</span>
                    </div>

                    <div className="bid-card-body">
                      <div className="bid-info-row">
                        <span className="bid-label">Job ID:</span>
                        <span className="bid-value">#{bid.jobId}</span>
                      </div>
                      <div className="bid-message-section">
                        <span className="bid-label">Your Message:</span>
                        <p className="bid-message-text">{bid.message}</p>
                      </div>
                      <div className="bid-info-row">
                        <span className="bid-label">Last Updated:</span>
                        <span className="bid-value">{formatDate(bid.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="bid-card-footer">
                      <button
                        onClick={() => handleViewJobDetails(bid.jobId)}
                        className="view-job-button"
                      >
                        View Job Details
                      </button>
                    </div>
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

      {selectedJobId && (
        <JobDetailsModal
          jobId={selectedJobId}
          onClose={() => setSelectedJobId(null)}
        />
      )}
    </div>
  );
};

export default MyBidsPlaced;
