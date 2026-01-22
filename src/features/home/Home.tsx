import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { authService } from '../auth/services/authService';
import { jobsService } from '../jobs/services/jobsService';
import type { Job } from '../jobs/types/index';
import JobCard from '../jobs/components/JobCard';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    fetchJobs(currentPage);
  }, [currentPage]);

  const fetchJobs = async (page: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await jobsService.getAllJobs({ page, size: 10 });
      setJobs(response.jobs);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <h1 className="home-logo">QuickHammer</h1>
        <div className="header-actions">
          <button onClick={() => navigate('/create-job')} className="create-job-button">
            + Create Job
          </button>
          <button onClick={() => navigate('/my-bids')} className="my-bids-button">
            My Jobs & Bids
          </button>
          <span className="user-name">Welcome, {user?.firstName || 'User'}</span>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      <main className="home-content">
        <div className="jobs-section">
          <div className="section-header">
            <h2 className="section-title">Available Jobs</h2>
            <p className="section-subtitle">Browse and bid on jobs that match your skills</p>
          </div>

          {error && <div className="error-banner">{error}</div>}

          {loading ? (
            <div className="loading-state">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">No jobs available at the moment</div>
          ) : (
            <>
              <div className="jobs-grid">
                {jobs.map((job) => (
                  <JobCard key={job.jobId} job={job} />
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

export default Home;
