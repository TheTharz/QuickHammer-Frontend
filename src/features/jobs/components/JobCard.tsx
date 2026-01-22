import { useState } from 'react';
import type { Job } from '../types/index';
import { jobsService } from '../services/jobsService';
import { authService } from '../../auth/services/authService';
import './JobCard.css';

interface JobCardProps {
  job: Job;
}

const JobCard = ({ job }: JobCardProps) => {
  const [showBidForm, setShowBidForm] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handlePlaceBid = async () => {
    setError('');
    const user = authService.getCurrentUser();

    if (!user?.userId) {
      setError('User not authenticated');
      return;
    }

    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    if (!bidMessage.trim()) {
      setError('Please enter a message');
      return;
    }

    setLoading(true);

    try {
      await jobsService.createBid({
        jobId: job.jobId.toString(),
        bidderId: user.userId.toString(),
        amount: parseFloat(bidAmount),
        message: bidMessage,
      });

      setSuccess(true);
      setTimeout(() => {
        setShowBidForm(false);
        setSuccess(false);
        setBidAmount('');
        setBidMessage('');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to place bid');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-card">
      <div className="job-card-header">
        <h3 className="job-title">{job.title}</h3>
        <span className="job-budget">${job.budget.toFixed(2)}</span>
      </div>
      
      {showBidForm && (
        <div className="bid-form">
          {error && <div className="bid-error">{error}</div>}
          {success && <div className="bid-success">Bid placed successfully!</div>}
          
          <div className="bid-input-group">
            <label htmlFor={`bid-amount-${job.jobId}`}>Your Bid Amount ($)</label>
            <input
              id={`bid-amount-${job.jobId}`}
              type="number"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              placeholder="Enter amount"
              min="0"
              step="0.01"
              disabled={loading || success}
            />
          </div>

          <div className="bid-input-group">
            <label htmlFor={`bid-message-${job.jobId}`}>Message</label>
            <textarea
              id={`bid-message-${job.jobId}`}
              value={bidMessage}
              onChange={(e) => setBidMessage(e.target.value)}
              placeholder="Why are you the best fit for this job?"
              rows={3}
              disabled={loading || success}
            />
          </div>

          <div className="bid-form-actions">
            <button
              onClick={() => {
                setShowBidForm(false);
                setError('');
                setBidAmount('');
                setBidMessage('');
              }}
              className="bid-cancel-button"
              disabled={loading || success}
            >
              Cancel
            </button>
            <button
              onClick={handlePlaceBid}
              className="bid-submit-button"
              disabled={loading || success}
            >
              {loading ? 'Submitting...' : 'Submit Bid'}
            </button>
          </div>
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-id">Job #{job.jobId}</span>
        {!showBidForm && (
          <button 
            onClick={() => setShowBidForm(true)} 
            className="bid-button"
          >
            Place Bid
          </button>
        )}
      </div>
    </div>
  );
};

export default JobCard;
