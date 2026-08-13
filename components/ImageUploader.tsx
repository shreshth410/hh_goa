"use client";

import { useRef, useState, useCallback } from "react";

interface ImageUploaderProps {
  onImageLoaded: (file: File) => void;
  preview: string | null;
}

export default function ImageUploader({
  onImageLoaded,
  preview,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      const isHeic =
        file.type === "image/heic" ||
        file.type === "image/heif" ||
        /\.heic$/i.test(file.name) ||
        /\.heif$/i.test(file.name);

      if (isHeic) {
        setIsConverting(true);
      }

      onImageLoaded(file);

      // Reset converting state after a reasonable delay
      if (isHeic) {
        setTimeout(() => setIsConverting(false), 5000);
      }
    },
    [onImageLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      className={`upload-zone ${isDragging ? "upload-zone--dragging" : ""} ${
        preview ? "upload-zone--has-preview" : ""
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      id="upload-zone"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.heic,.heif,image/jpeg,image/png,image/heic,image/heif"
        capture="environment"
        onChange={handleInputChange}
        style={{ display: "none" }}
        id="photo-input"
      />

      {isConverting ? (
        <div className="upload-zone__converting">
          <div className="upload-zone__spinner" />
          <p>Converting HEIC...</p>
        </div>
      ) : preview ? (
        <div className="upload-zone__preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Uploaded preview" />
          <p className="upload-zone__change">Tap to change photo</p>
        </div>
      ) : (
        <div className="upload-zone__empty">
          <div className="upload-zone__icon">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <p className="upload-zone__text">
            Drop your photo here or <span>browse</span>
          </p>
          <p className="upload-zone__formats">JPG, PNG, or HEIC</p>
        </div>
      )}
    </div>
  );
}
