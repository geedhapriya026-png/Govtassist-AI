import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  Languages,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ListChecks,
  Info,
} from "lucide-react";
import NavBar from "./NavBar";
import { explainDocument } from "./api/client";
import { ErrorState, ButtonSpinner } from "./components/StatusStates";

const LANGUAGES = [
  "English", "Hindi", "Tamil", "Telugu", "Bengali",
  "Marathi", "Kannada", "Gujarati", "Punjabi",
];

export default function DocumentExplainer() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [language, setLanguage] = useState("English");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [explanation, setExplanation] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const inputRef = useRef(null);

  const handleFiles = (fileList) => {
    const selected = fileList?.[0];
    if (!selected) return;
    const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(selected.type)) {
      alert("Please upload a PDF, PNG, or JPG file.");
      return;
    }
    setFile(selected);
    setStatus("idle");
    setExplanation(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleExplain = async () => {
    if (!file) return;
    setStatus("loading");
    setErrorMessage("");
    try {
      const res = await explainDocument(file, language);
      setExplanation(res.data);
      setStatus("success");
    } catch (err) {
      console.error("Document explanation failed:", err);
      setErrorMessage(
        "Couldn't reach the document explainer service. Make sure the Flask backend is running at http://127.0.0.1:5000."
      );
      setStatus("error");
    }
  };

  const removeFile = () => {
    setFile(null);
    setStatus("idle");
    setExplanation(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const fileIsImage = file && file.type.startsWith("image/");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <NavBar />

      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Page intro */}
        <div className="mb-8 flex items-center gap-4 animate-fade-in">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50">
            <FileText className="h-6 w-6 text-orange-600" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Government Document Explainer
            </h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Upload a government document and get a plain-language explanation.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 animate-slide-up">
          {/* Language selector */}
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Upload Document
            </h2>
            <label className="flex items-center gap-2 text-sm">
              <Languages className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span className="font-medium text-slate-600">Explain in:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Drag and drop upload area */}
          {!file ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
              }}
              role="button"
              tabIndex={0}
              aria-label="Upload document by clicking or dragging a file here"
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
                isDragging
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
                <UploadCloud className="h-7 w-7 text-blue-700" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-700">
                Drag & drop your file here, or click to browse
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Supports PDF, PNG, JPG — up to 10MB
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => handleFiles(e.target.files)}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 animate-scale-in">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                  {fileIsImage ? (
                    <ImageIcon className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{file.name}</p>
                  <p className="text-xs text-slate-500">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={removeFile}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Upload / Explain button */}
          <button
            onClick={handleExplain}
            disabled={!file || status === "loading"}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {status === "loading" ? (
              <>
                <ButtonSpinner />
                Analyzing document...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Explain Document
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-slate-400">
            Your file is sent to the Flask backend, which forwards it to an AI
            model if one is configured.
          </p>
        </div>

        {/* Error */}
        {status === "error" && (
          <div className="mt-8">
            <ErrorState message={errorMessage} onRetry={handleExplain} />
          </div>
        )}

        {/* AI Explanation Result */}
        {status === "success" && explanation && (
          <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8 animate-slide-up">
            {/* Placeholder notice when AI isn't configured */}
            {explanation.ai_configured === false && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" aria-hidden="true" />
                <p className="text-sm leading-relaxed text-amber-800">
                  <span className="font-semibold">AI not configured on the server.</span>{" "}
                  Showing placeholder content. Set the{" "}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs">ANTHROPIC_API_KEY</code>{" "}
                  environment variable in the Flask backend to enable real explanations.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI Explanation · {explanation.language}
              </span>
              {explanation.risk_level && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  <AlertTriangle className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                  Risk level: {explanation.risk_level}
                </span>
              )}
            </div>

            <h2 className="mt-5 text-lg font-extrabold text-slate-900">
              {explanation.document_type}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {explanation.summary}
            </p>

            {explanation.key_points?.length > 0 && (
              <div className="mt-6">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <ListChecks className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  Key Points
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {explanation.key_points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {explanation.action_needed && (
              <div className="mt-6 rounded-xl bg-orange-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-orange-700">
                  What you should do
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-orange-900">
                  {explanation.action_needed}
                </p>
                {explanation.deadline && (
                  <p className="mt-3 text-xs font-semibold text-orange-700">
                    ⏱ {explanation.deadline}
                  </p>
                )}
              </div>
            )}

            <p className="mt-6 text-center text-xs text-slate-400">
              This explanation may be AI-generated and is not a substitute for
              professional or legal advice.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
