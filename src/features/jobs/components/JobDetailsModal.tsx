import { useEffect, useState } from 'react';
import { jobsService } from '../services/jobsService';
import type { JobDetails } from '../types/index';
import './JobDetailsModal.css';

interface JobDetailsModalProps {
  jobId: number;
  onClose: () => void;
}

const JobDetailsModal = ({ jobId, onClose }: JobDetailsModalProps) => {
  const [jobDetails, setJobDetails] = useState<JobDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJobDetails();
  }, [jobId]);

  const fetchJobDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await jobsService.getJobDetails(jobId);
      setJobDetails(response);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status: string) => {
    switch (status.toUpperCase()) {
      case 'OPEN':
        return 'status-open';
      case 'IN_PROGRESS':
        return 'status-in-progress';
      case 'COMPLETED':
        return 'status-completed';
      case 'CANCELLED':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Job Details</h2>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="modal-loading">Loading job details...</div>
          ) : error ? (
            <div className="modal-error">{error}</div>
          ) : jobDetails ? (
            <div className="job-details-content">
              <div className="detail-section">
                <div className="detail-header">
                  <h3 className="job-details-title">{jobDetails.title}</h3>
                  <span className={`job-status-badge ${getStatusClass(jobDetails.status)}`}>
                    {jobDetails.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="detail-section">
                <label className="detail-label">Job ID</label>
                <p className="detail-value">#{jobDetails.jobId}</p>
              </div>

              <div className="detail-section">
                <label className="detail-label">Category</label>
                <p className="detail-value">{jobDetails.category}</p>
              </div>

              <div className="detail-section">
                <label className="detail-label">Budget</label>
                <p className="detail-value budget-value">${jobDetails.budget.toFixed(2)}</p>
              </div>

              <div className="detail-section">
                <label className="detail-label">Description</label>
                <p className="detail-description">{jobDetails.description}</p>
              </div>

              <div className="detail-section">
                <label className="detail-label">Client ID</label>
                <p className="detail-value">#{jobDetails.clientId}</p>
              </div>

              <div className="detail-section">
                <label className="detail-label">Posted On</label>
                <p className="detail-value">{formatDate(jobDetails.createdAt)}</p>
              </div>

              <div className="detail-section">
                <label className="detail-label">Last Updated</label>
                <p className="detail-value">{formatDate(jobDetails.updatedAt)}</p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="modal-footer">
          <button className="modal-button-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsModal;
