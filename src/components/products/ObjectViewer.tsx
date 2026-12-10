import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  CircleAlert,
  LoaderCircle,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  MAX_PRODUCT_ZOOM,
  MIN_PRODUCT_ZOOM,
  PRODUCT_FRAME_COUNT,
  PRODUCT_ZOOM_STEP,
} from '../../constants';
import {
  clampProductPan,
  clampProductZoom,
  distanceBetweenPoints,
  getErrorMessage,
} from '../../helpers';
import type { ProductFrame } from '../../lib/api';
import { fetchAssetFrames } from '../../lib/api';

interface ObjectViewerProps {
  assetId: string;
  assetName?: string;
}

export default function ObjectViewer({
  assetId,
  assetName,
}: ObjectViewerProps) {
  const [frames, setFrames] = useState<ProductFrame[]>([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(MIN_PRODUCT_ZOOM);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragStart = useRef<{
    point: { x: number; y: number };
    pan: { x: number; y: number };
  } | null>(null);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const activeFrame = frames[frameIndex];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchAssetFrames(assetId)
      .then((result) => {
        if (active) {
          setFrames(result);
          setFrameIndex(0);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(getErrorMessage(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [assetId]);

  const rotateBy = (amount: number) => {
    if (frames.length) {
      setFrameIndex(
        (current) => (current + amount + frames.length) % frames.length,
      );
    }
  };

  // I've tested it and it seems works properly
  // But not fully understood this zoom functionality
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      (event.target as HTMLElement).closest(
        '.viewer-controls, .viewer-zoom-controls',
      )
    )
      return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size === 1) {
      dragStart.current = { point, pan };
    } else if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      pinchStart.current = {
        distance: distanceBetweenPoints(first, second),
        zoom,
      };
      dragStart.current = null;
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size >= 2 && pinchStart.current) {
      const [first, second] = [...pointers.current.values()];
      const startDistance = pinchStart.current.distance;
      if (startDistance > 0) {
        setZoom(
          clampProductZoom(
            (pinchStart.current.zoom * distanceBetweenPoints(first, second)) /
              startDistance,
          ),
        );
      }
      return;
    }
    if (!dragStart.current) return;
    const deltaX = point.x - dragStart.current.point.x;
    const deltaY = point.y - dragStart.current.point.y;
    if (zoom > MIN_PRODUCT_ZOOM) {
      const stage = stageRef.current;
      setPan(
        clampProductPan(
          {
            x: dragStart.current.pan.x + deltaX,
            y: dragStart.current.pan.y + deltaY,
          },
          stage?.clientWidth || 0,
          stage?.clientHeight || 0,
          zoom,
        ),
      );
    } else if (Math.abs(deltaX) >= 7) {
      rotateBy(deltaX > 0 ? -1 : 1);
      dragStart.current = { point, pan };
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    const remaining = [...pointers.current.values()][0];
    dragStart.current = remaining ? { point: remaining, pan } : null;
  };

  const adjustZoom = (factor: number) => {
    setZoom((current) => clampProductZoom(current * factor));
  };

  const resetZoom = () => {
    setZoom(MIN_PRODUCT_ZOOM);
    setPan({ x: 0, y: 0 });
  };

  return (
    <section className="viewer-column" aria-label="Interactive product viewer">
      <div className="viewer-topline">
        <span>
          <span className="live-dot" /> 360° OBJECT VIEW
        </span>
        <span>DRAG TO ROTATE</span>
      </div>
      <div
        ref={stageRef}
        className={`viewer-stage${zoom > MIN_PRODUCT_ZOOM ? ' is-zoomed' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDoubleClick={() =>
          zoom > MIN_PRODUCT_ZOOM ? resetZoom() : setZoom(2)
        }
      >
        {activeFrame?.url ? (
          <img
            className="viewer-image"
            src={activeFrame.url}
            alt={`${assetName || 'Product'} view ${frameIndex + 1} of ${frames.length}`}
            draggable={false}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
          />
        ) : (
          <div className="viewer-placeholder">
            {loading ? (
              <LoaderCircle className="spin" size={27} />
            ) : error ? (
              <CircleAlert size={27} />
            ) : (
              <Boxes size={34} />
            )}
            <span>
              {loading
                ? 'Loading object frames'
                : error || 'No frame images available'}
            </span>
          </div>
        )}
        <div className="viewer-controls">
          <button
            type="button"
            aria-label="Rotate left"
            onClick={() => rotateBy(-1)}
          >
            <ArrowLeft size={17} />
          </button>
          <span>
            {String(frameIndex + 1).padStart(2, '0')} <i>/</i>{' '}
            {String(frames.length || PRODUCT_FRAME_COUNT).padStart(2, '0')}
          </span>
          <button
            type="button"
            aria-label="Rotate right"
            onClick={() => rotateBy(1)}
          >
            <ArrowRight size={17} />
          </button>
        </div>
        <div className="viewer-zoom-controls" aria-label="Zoom controls">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => adjustZoom(1 / PRODUCT_ZOOM_STEP)}
            disabled={zoom <= MIN_PRODUCT_ZOOM}
          >
            <ZoomOut size={15} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => adjustZoom(PRODUCT_ZOOM_STEP)}
            disabled={zoom >= MAX_PRODUCT_ZOOM}
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            aria-label="Reset zoom"
            onClick={resetZoom}
            disabled={zoom === MIN_PRODUCT_ZOOM}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
      <div className="frame-track" aria-label="Frame position">
        <span
          className="frame-track-fill"
          style={{
            width: `${frames.length ? ((frameIndex + 1) / frames.length) * 100 : 0}%`,
          }}
        />
      </div>
    </section>
  );
}
