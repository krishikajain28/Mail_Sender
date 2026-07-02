import { useEffect, useState } from "react";
import { parseEmails } from "../lib/api";

interface EmailFormProps {
  onSend: (
    emails: string,
    subject: string,
    body: string,
    attachment: File | null,
    sentBy: string,
    checkSupabase: boolean,
  ) => void;
  loading: boolean;
}

// senders
const SENDERS = {
  sagar : {
    name:"Sagar Yadav",
  },
  viraj : {
    name: "Viraj Chauhan",
  },
  gourang :
  {
    name: "Gourang Shah",
  },
}

// subjects 
const SUBJECTS = [
  "Manufacturer & Exporter - Industrial Metal Products",
  "Stockist & Supplier of Industrial Metal Products",
  "Custom Subject..."
];


// Email templates configuration
const EMAIL_TEMPLATES = [
  { id: "", name: "Select a template...", file: "" },
  {
    id: "domestic-sagar",
    name: "🏭 Domestic - Sagar",
    file: "/templates/Domestic.html",
    sender:"sagar",
  },
  {
    id: "export-sagar",
    name: "🌍 Export - Sagar",
    file: "/templates/Export.html",
    sender: "sagar",
  },
  {
    id: "domestic-viraj",
    name: "🏭 Domestic - Viraj",
    file: "/templates/Domestic.html",
    sender:"viraj",
  },
  {
    id: "export-viraj",
    name: "🌍 Export - Viraj",
    file: "/templates/Export.html",
    sender: "viraj",
  },
  {
    id: "domestic-gourang",
    name: "🏭 Domestic - Gourang",
    file: "/templates/Domestic.html",
    sender:"gourang",
  },
  {
    id: "export-gourang",
    name: "🌍 Export - Gourang",
    file: "/templates/Export.html",
    sender: "gourang",
  },
];

// Pre-saved PDF attachments in public/attachments/
const PDF_ATTACHMENTS = [
  {
    id: "catalogue",
    name: "📄 Catalogue",
    file: "/attachments/Catalogue.pdf",
  },
];

export function EmailForm({ onSend, loading }: EmailFormProps) {
  const [emails, setEmails] = useState("");
  const [subject, setSubject] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [selectedAttachment, setSelectedAttachment] = useState("catalogue");
  const [loadingAttachment, setLoadingAttachment] = useState(false);
  const [sentBy, setSentBy] = useState("");
  const [checkSupabase, setCheckSupabase] = useState(true);
  const [uncheckedEmails, setUncheckedEmails] = useState<Set<string>>(
    new Set(),
  );

  const validEmails = parseEmails(emails);
  const selectedEmails = validEmails.filter((e) => !uncheckedEmails.has(e));

  const toggleEmail = (email: string) => {
    setUncheckedEmails((prev) => {
      const next = new Set(prev);
      if (next.has(email)) {
        next.delete(email);
      } else {
        next.add(email);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedEmails.length === validEmails.length) {
      setUncheckedEmails(new Set(validEmails));
    } else {
      setUncheckedEmails(new Set());
    }
  };

  // Auto-load catalogue on mount
  useEffect(() => {
    handleAttachmentChange("catalogue");
  }, []);

  const handleTemplateChange = async (templateId: string) => {
    setSelectedTemplate(templateId);

    if (!templateId) {
      return;
    }

    const template = EMAIL_TEMPLATES.find((t) => t.id === templateId);
    if (!template || !template.file) return;

    setLoadingTemplate(true);
    try {
      const response = await fetch(template.file);
      if (response.ok) {
        let htmlContent = await response.text();

        const sender = SENDERS[template.sender as keyof typeof SENDERS];

        htmlContent = htmlContent
        .replaceAll("{{NAME}}", sender.name);

        setBody(htmlContent);
      } else {
        setError("Failed to load template");
      }
    } catch (err) {
      setError("Failed to load template");
    } finally {
      setLoadingTemplate(false);
    }
  };

  const handleAttachmentChange = async (attachmentId: string) => {
    setSelectedAttachment(attachmentId);

    if (!attachmentId) {
      setAttachment(null);
      return;
    }

    const pdfItem = PDF_ATTACHMENTS.find((a) => a.id === attachmentId);
    if (!pdfItem || !pdfItem.file) return;

    setLoadingAttachment(true);
    try {
      const response = await fetch(pdfItem.file);
      if (response.ok) {
        const blob = await response.blob();
        const fileName = pdfItem.file.split("/").pop() || "attachment.pdf";
        const file = new File([blob], fileName, { type: "application/pdf" });
        setAttachment(file);
      } else {
        setError("Failed to load attachment");
        setSelectedAttachment("");
        setAttachment(null);
      }
    } catch (err) {
      setError("Failed to load attachment");
      setSelectedAttachment("");
      setAttachment(null);
    } finally {
      setLoadingAttachment(false);
    }
  };

  const handleSubmit = () => {
    setError("");

    const finalSubject =
      subject === "Custom Subject..."
    ? customSubject
    : subject;

    if (selectedEmails.length === 0) {
      setError("Please select at least one email address to send");
      return;
    }

    if (!finalSubject.trim()) {
  setError("Please enter a subject");
  return;
}

    if (!body.trim()) {
      setError("Please enter an email body");
      return;
    }

    if (!sentBy.trim()) {
      setError("Please enter your name (Sent By)");
      return;
    }

    if (!attachment) {
      setError("Catalogue attachment is required");
      return;
    }

    onSend(
  selectedEmails.join(", "),
  finalSubject,
  body,
  attachment,
  sentBy.trim(),
  checkSupabase,
);
  };

  return (
    <div className="space-y-4">
      {/* Recipients */}
      <div className="group">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2 transition-colors group-focus-within:text-violet-400">
          <svg
            className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          Recipients
        </label>
        <div className="relative">
          <textarea
            value={emails}
            onChange={(e) => {
              setEmails(e.target.value);
              setUncheckedEmails(new Set());
            }}
            disabled={loading}
            rows={3}
            placeholder="Enter email addresses separated by commas or new lines&#10;e.g., john@company.com, sarah@business.com"
            className="w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 resize-none transition-all disabled:opacity-50 text-sm leading-relaxed"
          />
        </div>

        {/* Email Checklist */}
        {validEmails.length > 0 && (
          <div className="mt-3 bg-gray-900/40 border border-gray-800/60 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-800/60">
              <button
                type="button"
                onClick={toggleAll}
                disabled={loading}
                className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-violet-400 transition-colors disabled:opacity-50"
              >
                <div
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                    selectedEmails.length === validEmails.length
                      ? "bg-violet-500 border-violet-500"
                      : selectedEmails.length > 0
                        ? "bg-violet-500/50 border-violet-500"
                        : "border-gray-600"
                  }`}
                >
                  {selectedEmails.length > 0 && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
                {selectedEmails.length === validEmails.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                {selectedEmails.length}/{validEmails.length} selected
              </span>
            </div>
            <div className="max-h-36 overflow-y-auto custom-scrollbar">
              {validEmails.map((email) => {
                const isChecked = !uncheckedEmails.has(email);
                return (
                  <button
                    key={email}
                    type="button"
                    onClick={() => toggleEmail(email)}
                    disabled={loading}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-all hover:bg-gray-800/50 disabled:opacity-50 border-b border-gray-800/30 last:border-0 ${
                      isChecked ? "" : "opacity-50"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                        isChecked
                          ? "bg-violet-500 border-violet-500"
                          : "border-gray-600"
                      }`}
                    >
                      {isChecked && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${isChecked ? "text-gray-200" : "text-gray-500 line-through"}`}
                    >
                      {email}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Subject */}
<div className="group">
  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2 transition-colors group-focus-within:text-violet-400">
    <svg
      className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
      />
    </svg>
    Subject
  </label>

  <select
    value={subject}
    onChange={(e) => setSubject(e.target.value)}
    disabled={loading}
    className="w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50 text-sm font-medium"
  >
    <option value="">Select Subject</option>

    {SUBJECTS.map((subjectOption) => (
      <option
        key={subjectOption}
        value={subjectOption}
        className="bg-gray-900"
      >
        {subjectOption}
      </option>
    ))}
  </select>

  {subject === "Custom Subject..." && (
    <input
      type="text"
      value={customSubject}
      onChange={(e) => setCustomSubject(e.target.value)}
      placeholder="Enter custom subject"
      disabled={loading}
      className="mt-3 w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50 text-sm font-medium"
    />
  )}
</div>

      {/* Body */}
      <div className="group">
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300 transition-colors group-focus-within:text-violet-400">
            <svg
              className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h7"
              />
            </svg>
            Email Body
          </label>

          {/* Template Dropdown */}
          <div className="relative">
            <select
              value={selectedTemplate}
              onChange={(e) => handleTemplateChange(e.target.value)}
              disabled={loading || loadingTemplate}
              className="appearance-none bg-gray-800/80 hover:bg-gray-700/80 border border-gray-600 hover:border-violet-500/50 text-gray-300 text-xs font-medium py-2 pl-3 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50"
            >
              {EMAIL_TEMPLATES.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
              {loadingTemplate ? (
                <svg
                  className="w-4 h-4 text-violet-400 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Selected template indicator */}
        {selectedTemplate && (
          <div className="flex items-center gap-2 py-3 px-4 bg-violet-500/10 border border-violet-500/20 rounded-xl">
            <svg
              className="w-4 h-4 text-violet-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="text-violet-400 text-sm font-medium">
              Template loaded:{" "}
              {EMAIL_TEMPLATES.find((t) => t.id === selectedTemplate)?.name}
            </span>
          </div>
        )}
      </div>

      {/* PDF Attachment */}
      <div className="group">
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
            <svg
              className="w-4 h-4 text-violet-500/70"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
            Attachment
            <span className="text-gray-500 font-normal">(optional)</span>
          </label>

          {/* Attachment Dropdown */}
          <div className="relative">
            <select
              value={selectedAttachment}
              onChange={(e) => handleAttachmentChange(e.target.value)}
              disabled={loading || loadingAttachment}
              className="appearance-none bg-gray-800/80 hover:bg-gray-700/80 border border-gray-600 hover:border-violet-500/50 text-gray-300 text-xs font-medium py-2 pl-3 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50"
            >
              {PDF_ATTACHMENTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
              {loadingAttachment ? (
                <svg
                  className="w-4 h-4 text-violet-400 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Selected attachment indicator */}
        {selectedAttachment && attachment && (
          <div className="flex items-center justify-between bg-violet-500/10 border border-violet-500/20 rounded-xl py-3 px-4">
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 text-red-400 shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z" />
              </svg>
              <span className="text-violet-400 text-sm font-medium">
                {attachment.name}
              </span>
              <span className="text-gray-500 text-xs">
                ({(attachment.size / 1024).toFixed(0)} KB)
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedAttachment("");
                setAttachment(null);
              }}
              disabled={loading}
              className="text-gray-400 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10"
              title="Remove attachment"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Sent By */}
      <div className="group">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2 transition-colors group-focus-within:text-violet-400">
          <svg
            className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          Sent By
        </label>
        <input
          type="text"
          value={sentBy}
          onChange={(e) => setSentBy(e.target.value)}
          disabled={loading}
          placeholder="Your name (e.g., Sagar)"
          className="w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50 text-sm font-medium"
        />
      </div>

      {/* Check Supabase Toggle */}
      <div
        className="flex items-center gap-3 px-4 py-3 bg-gray-900/40 border border-gray-800/60 rounded-xl cursor-pointer hover:bg-gray-900/60 transition-all"
        onClick={() => !loading && setCheckSupabase(!checkSupabase)}
      >
        <div
          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
            checkSupabase
              ? "bg-violet-500 border-violet-500"
              : "border-gray-600"
          }`}
        >
          {checkSupabase && (
            <svg
              className="w-3.5 h-3.5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
        <div className="flex-1">
          <span
            className={`text-sm font-medium ${checkSupabase ? "text-violet-400" : "text-gray-400"}`}
          >
            Check database before sending
          </span>
          <p className="text-xs text-gray-500 mt-0.5">
            {checkSupabase
              ? "Will skip emails already in Supabase"
              : "Send to all selected emails without checking"}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-in fade-in slide-in-from-left-2">
          <svg
            className="w-5 h-5 text-red-500 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={loading || selectedEmails.length === 0}
        className="w-full group bg-linear-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white font-bold py-3 px-5 rounded-xl transition-all duration-300 shadow-xl shadow-violet-500/20 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3 ring-1 ring-white/20"
      >
        {loading ? (
          <>
            <svg
              className="animate-spin w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Sending Emails...</span>
          </>
        ) : (
          <>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
            <span>
              Send{" "}
              {selectedEmails.length > 0
                ? `${selectedEmails.length} Email${selectedEmails.length !== 1 ? "s" : ""}`
                : "Emails"}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
