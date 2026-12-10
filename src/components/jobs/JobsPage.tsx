import { ArrowRight, CircleAlert, Clock3, LoaderCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ACTIVE_JOB_STATUSES } from '../../constants';
import {
  formatDate,
  getApiUrl,
  getErrorMessage,
  normalizeJob,
} from '../../helpers';
import type { Job } from '../../lib/api';
import { cancelBackendJob, getBackendJob } from '../../lib/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateJob } from '../../store/jobsSlice';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import JobStatusIcon from './JobStatusIcon';

export default function JobsPage() {
  const dispatch = useAppDispatch();
  const jobs = useAppSelector((state) => state.jobs.items);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('job') || jobs[0]?.id || '';
  const selectedJob = jobs.find((job) => job.id === selectedId);
  const selectedJobName = selectedJob?.assetName;
  const [syncError, setSyncError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!selectedId) return;
    let live = true;
    let fallbackTimer: number | undefined;
    const sync = () =>
      getBackendJob(selectedId)
        .then((job) => {
          if (live) dispatch(updateJob({ ...job, assetName: selectedJobName }));
        })
        .catch((reason: unknown) => {
          if (live) setSyncError(getErrorMessage(reason));
        });
    void sync();
    const source = new EventSource(
      getApiUrl(`/api/jobs/${encodeURIComponent(selectedId)}/events`),
    );

    source.addEventListener('status', (event) => {
      try {
        dispatch(
          updateJob({
            ...normalizeJob(JSON.parse(event.data)),
            assetName: selectedJobName,
          }),
        );
        setSyncError(null);
      } catch {
        setSyncError('A job update could not be read.');
      }
    });

    source.onerror = () => {
      source.close();
      if (fallbackTimer === undefined)
        fallbackTimer = window.setInterval(() => {
          void sync();
        }, 5000);
    };
    return () => {
      live = false;

      source.close();
      if (fallbackTimer !== undefined) window.clearInterval(fallbackTimer);
    };
  }, [dispatch, selectedId, selectedJobName]);

  const selectJob = (job: Job) => {
    setSearchParams({ job: job.id });
    setSyncError(null);
  };
  const handleCancel = async () => {
    if (!selectedJob) return;
    setCancelling(true);
    setSyncError(null);
    try {
      dispatch(
        updateJob({
          ...(await cancelBackendJob(selectedJob.id)),
          assetName: selectedJob.assetName,
        }),
      );
    } catch (reason) {
      setSyncError(getErrorMessage(reason));
    } finally {
      setCancelling(false);
    }
  };
  const isActive =
    selectedJob &&
    ACTIVE_JOB_STATUSES.includes(selectedJob.status.toLowerCase());
  const progress = Math.max(0, Math.min(100, selectedJob?.progress || 0));

  return (
    <main className="page jobs-page">
      <section className="jobs-heading">
        <div>
          <p className="eyebrow">Processing desk</p>
          <h1>
            Work in
            <br className="mobile-break" /> progress
          </h1>
        </div>
        <div className="jobs-heading-note">
          <span className="live-dot" /> LIVE JOB MONITOR
        </div>
      </section>
      {jobs.length === 0 ? (
        <div className="jobs-empty">
          <div className="empty-icon">
            <Clock3 size={22} />
          </div>
          <p className="eyebrow">NOTHING IN THE QUEUE</p>
          <h2>Good work takes time.</h2>
          <p>
            Start a processing job from any product detail page and its progress
            will appear here.
          </p>
          <Link to="/" className="text-action">
            Explore the catalog <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="jobs-layout">
          <aside className="jobs-list">
            <div className="jobs-list-heading">
              <span>RECENT ACTIVITY</span>
              <Badge variant="outline">
                {jobs.length} JOB{jobs.length === 1 ? '' : 'S'}
              </Badge>
            </div>
            {jobs.map((job, index) => (
              <button
                key={job.id}
                type="button"
                className={`job-list-item ${job.id === selectedId ? 'selected' : ''}`}
                onClick={() => selectJob(job)}
              >
                <span className={`job-list-icon ${job.status.toLowerCase()}`}>
                  <JobStatusIcon status={job.status} />
                </span>
                <span className="job-list-copy">
                  <strong>
                    {job.assetName ||
                      `Asset ${job.asset_id || job.assetId || ''}`}
                  </strong>
                  <small>
                    {job.id.slice(0, 12)} ·{' '}
                    {index === 0
                      ? 'LATEST'
                      : formatDate(job.created_at || job.createdAt)}
                  </small>
                </span>
                <Badge
                  variant={
                    job.status.toLowerCase() === 'failed'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {job.status}
                </Badge>
              </button>
            ))}
          </aside>
          {selectedJob ? (
            <section className="job-detail-panel">
              <div className="job-panel-top">
                <div>
                  <p className="eyebrow">JOB DETAILS</p>
                  <h2>
                    {selectedJob.assetName ||
                      `Asset ${selectedJob.asset_id || selectedJob.assetId || ''}`}
                  </h2>
                </div>
                <Badge
                  variant={
                    selectedJob.status.toLowerCase() === 'failed'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {selectedJob.status}
                </Badge>
              </div>
              <div className="job-id-row">
                <span>JOB REFERENCE</span>
                <code>{selectedJob.id}</code>
              </div>
              <div className="job-progress-area">
                <div className="progress-label">
                  <span>PROCESSING PROGRESS</span>
                  <strong>{progress}%</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-value"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="progress-caption">
                  <span>
                    {isActive
                      ? 'Your asset is being prepared'
                      : `Job ${selectedJob.status.toLowerCase()}`}
                  </span>
                  <span>
                    {isActive
                      ? 'EST. 60 SEC'
                      : formatDate(
                          selectedJob.updated_at ||
                            selectedJob.created_at ||
                            selectedJob.createdAt,
                        )}
                  </span>
                </div>
              </div>
              {syncError && (
                <p className="form-error">
                  <CircleAlert size={15} />
                  {syncError}
                </p>
              )}
              <div className="job-panel-bottom">
                {isActive && (
                  <Button
                    variant="outline"
                    className="cancel-button"
                    disabled={cancelling}
                    onClick={handleCancel}
                  >
                    {cancelling ? (
                      <LoaderCircle className="spin" size={15} />
                    ) : (
                      <X size={15} />
                    )}{' '}
                    Cancel job
                  </Button>
                )}
              </div>
            </section>
          ) : (
            <div className="job-detail-panel missing-job">
              <CircleAlert size={20} />
              <p>
                Unable to load this job. Select another activity or open a valid
                job reference.
              </p>
            </div>
          )}
        </div>
      )}
      <footer className="page-footer">
        <span>FORM & FIELD / PROCESSING DESK</span>
        <span>STATUS UPDATES IN REAL TIME</span>
      </footer>
    </main>
  );
}
