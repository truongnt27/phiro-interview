import {
  ArrowUpRight,
  CircleAlert,
  Clock3,
  LoaderCircle,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PRODUCT_FRAME_COUNT } from '../../constants';
import { getErrorMessage } from '../../helpers';
import { createBackendJob } from '../../lib/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addJob } from '../../store/jobsSlice';
import { Button } from '../ui/button';
import ObjectViewer from './ObjectViewer';

export default function ProductPage() {
  const { assetId = '' } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const asset = useAppSelector((state) =>
    state.catalog.items.find((item) => item.id === assetId),
  );
  const [creatingJob, setCreatingJob] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);
  const handleCreateJob = async () => {
    setCreatingJob(true);
    setJobError(null);
    try {
      const job = await createBackendJob(assetId);
      dispatch(
        addJob({
          ...job,
          assetName: asset?.name || `Asset ${assetId.slice(0, 8)}`,
        }),
      );
      navigate(`/jobs?job=${encodeURIComponent(job.id)}`);
    } catch (reason) {
      setJobError(getErrorMessage(reason));
    } finally {
      setCreatingJob(false);
    }
  };

  return (
    <main className="page detail-page">
      <div className="detail-breadcrumb">
        <Link to="/">CATALOG</Link>
        <span>/</span>
        <span>{asset?.project || 'OBJECT DETAIL'}</span>
        <span>/</span>
        <strong>{asset?.name || assetId.slice(0, 12)}</strong>
      </div>
      <div className="detail-layout">
        <ObjectViewer assetId={assetId} assetName={asset?.name} />
        <section className="detail-info">
          <p className="eyebrow">{asset?.project || 'FORM & FIELD ARCHIVE'}</p>
          <h1>{asset?.name || 'A study in form'}</h1>
          <p className="detail-description">
            A closer look at an object made to be lived with. Explore its
            silhouette, material, and proportions from every angle.
          </p>
          <div className="detail-rule" />
          <div className="detail-facts">
            <div>
              <span>CAPTURE FORMAT</span>
              <strong>360° · {PRODUCT_FRAME_COUNT} FRAMES</strong>
            </div>
            <div>
              <span>ASSET ID</span>
              <strong>{assetId}</strong>
            </div>
            <div>
              <span>COLLECTION</span>
              <strong>{asset?.project || 'Studio archive'}</strong>
            </div>
          </div>
          <div className="processing-block">
            <div className="processing-icon">
              <Sparkles size={17} />
            </div>
            <div>
              <h2>Need a production-ready render?</h2>
              <p>
                Start a processing job for this asset. You can follow its
                progress in Jobs.
              </p>
            </div>
          </div>
          {jobError && (
            <p className="form-error">
              <CircleAlert size={15} />
              {jobError}
            </p>
          )}
          <Button
            className="create-job-button"
            disabled={creatingJob}
            onClick={handleCreateJob}
          >
            {creatingJob ? (
              <>
                <LoaderCircle className="spin" size={16} /> Sending request…
              </>
            ) : (
              <>
                Create processing job <ArrowUpRight size={16} />
              </>
            )}
          </Button>
          <div className="detail-footnote">
            <Clock3 size={14} /> Typical processing time is around 60 seconds.
          </div>
        </section>
      </div>
    </main>
  );
}
