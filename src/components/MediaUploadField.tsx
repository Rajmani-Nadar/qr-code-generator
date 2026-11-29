"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { formatFileSize, validateMediaFile, type MediaKind } from "@/lib/media";

type MediaUploadFieldProps = {
  kind: MediaKind;
  file: File | null;
  title: string;
  description: string;
  onFileChange: (file: File | null) => void;
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
};

const acceptFormats = {
  image: ".png,.jpg,.jpeg,.webp",
  video: ".mp4,.webm",
};

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

export default function MediaUploadField({
  kind,
  file,
  title,
  description,
  onFileChange,
  onTitleChange,
  onDescriptionChange,
}: MediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const selectFile = (selectedFile: File | undefined) => {
    if (!selectedFile) return;
    const validationError = validateMediaFile(kind, selectedFile);
    if (validationError) {
      setFileError(validationError);
      return;
    }
    setFileError("");
    setDuration(null);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    onFileChange(selectedFile);
  };

  const clearFile = () => {
    setPreviewUrl("");
    setFileError("");
    setDuration(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  };

  return (
    <>
      {file ? (
        <div className="media-selected">
          <div className="media-local-preview">
            {kind === "image" ? (
              // Local preview only; the public viewing page uses the hosted URL.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt={title || file.name} />
            ) : (
              <video
                src={previewUrl}
                controls
                preload="metadata"
                aria-label={`Preview of ${file.name}`}
                onLoadedMetadata={(event) => {
                  const seconds = event.currentTarget.duration;
                  if (Number.isFinite(seconds)) setDuration(seconds);
                }}
              />
            )}
          </div>
          <div className="media-file-details">
            <span className="media-file-name">{file.name}</span>
            <span className="media-file-meta">
              {formatFileSize(file.size)}
              {duration !== null && ` · ${formatDuration(duration)}`}
            </span>
          </div>
          <div className="media-file-actions">
            <button type="button" className="upload-action" onClick={() => inputRef.current?.click()}>
              Replace
            </button>
            <button type="button" className="upload-action remove-action" onClick={clearFile}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`upload-dropzone${isDragging ? " is-dragging" : ""}`}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsDragging(false);
            }
          }}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            className="visually-hidden"
            type="file"
            accept={acceptFormats[kind]}
            aria-label={`Choose ${kind} file`}
            onChange={(event) => {
              selectFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <span className="upload-icon" aria-hidden="true">
            {kind === "image" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3.5" y="4" width="17" height="16" rx="2.5" />
                <circle cx="9" cy="9" r="1.5" />
                <path d="m20.5 15-5-5L6 19" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" />
              </svg>
            )}
          </span>
          <h3 className="upload-heading">Upload your {kind}</h3>
          <p className="upload-subtitle">
            Drag and drop your file here, or browse your device.
          </p>
          <button
            type="button"
            className="browse-button upload-browse-button"
            onClick={() => inputRef.current?.click()}
          >
            Browse Files
          </button>
          <div className="upload-format-note">
            <span>Supported formats</span>
            <strong>
              {kind === "image" ? "PNG, JPG, JPEG, WEBP" : "MP4, WEBM"}
            </strong>
            <span className="upload-format-divider" aria-hidden="true">·</span>
            <span>Max file size</span>
            <strong>{kind === "image" ? "10 MB" : "90 MB"}</strong>
          </div>
        </div>
      )}
      {fileError && <p className="error-message upload-error" role="alert">{fileError}</p>}

      <div className="field">
        <label className="field-label" htmlFor="media-title">Title (optional)</label>
        <input
          id="media-title"
          className="text-input"
          maxLength={120}
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder={`Add a title for this ${kind}...`}
        />
      </div>
      {kind === "video" && (
        <div className="field">
          <label className="field-label" htmlFor="media-description">Description (optional)</label>
          <textarea
            id="media-description"
            className="text-input text-area"
            maxLength={1000}
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            placeholder="Add a short description..."
            rows={3}
          />
        </div>
      )}
    </>
  );
}
