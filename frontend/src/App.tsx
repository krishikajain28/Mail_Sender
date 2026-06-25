import { useEffect, useState } from "react";
import { AddEmailForm } from "./components/AddEmailForm";
import { ConfirmModal } from "./components/ConfirmModal";
import { ConnectScreen } from "./components/ConnectScreen";
import { EmailForm } from "./components/EmailForm";
import { Header } from "./components/Header";
import { ProgressPage } from "./components/ProgressPage";
import { StatusMessage } from "./components/StatusMessage";
import { api, type AuthStatus, removeToken, setToken } from "./lib/api";

interface PendingSend {
  emails: string;
  subject: string;
  body: string;
  attachment: File | null;
  sentBy: string;
  checkSupabase: boolean;
}

interface ActiveBatch {
  batchId: string;
  totalEmails: number;
  emails: string[];
  subject: string;
  body: string;
  attachment: File | null;
  skippedEmails: string[];
}

function App() {
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    authenticated: false,
  });
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [pendingSend, setPendingSend] = useState<PendingSend | null>(null);
  const [activeBatch, setActiveBatch] = useState<ActiveBatch | null>(null);
  const [activeTab, setActiveTab] = useState<"compose" | "add-db">("compose");

  useEffect(() => {
    // Handle OAuth callback
    const params = new URLSearchParams(window.location.search);
    const authResult = params.get("auth");
    const token = params.get("token");

    if (authResult === "success" && token) {
      setToken(token);
      window.history.replaceState({}, "", "/");
      // Check auth to get email from JWT
      checkAuth();
      return;
    } else if (authResult === "error") {
      setStatus({ type: "error", message: "Failed to connect Gmail account" });
      window.history.replaceState({}, "", "/");
      setCheckingAuth(false);
      return;
    }

    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const status = await api.checkAuthStatus();
      setAuthStatus(status);
    } catch (error) {
      console.error("Failed to check auth:", error);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleDisconnect = async () => {
    await api.disconnect();
    removeToken();
    setAuthStatus({ authenticated: false });
    setStatus({ type: "info", message: "Gmail account disconnected" });
  };

  const handlePreSend = (
    emails: string,
    subject: string,
    body: string,
    attachment: File | null,
    sentBy: string,
    checkSupabase: boolean,
  ) => {
    setPendingSend({
      emails,
      subject,
      body,
      attachment,
      sentBy,
      checkSupabase,
    });
  };

  const handleConfirmSend = async () => {
    if (!pendingSend) return;

    const emailData = pendingSend;
    setPendingSend(null);
    setLoading(true);

    try {
      const response = await api.sendEmails(
        emailData.emails,
        emailData.subject,
        emailData.body,
        emailData.attachment,
        emailData.sentBy,
        emailData.checkSupabase,
      );

      if (response.success && response.batchId) {
        // Parse email list to get array
        const emailList =
          response.emails ||
          emailData.emails
            .split(/[\n,;]/)
            .map((e) => e.trim())
            .filter((e) => e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));

        // Show skipped emails info if any
        const skipped = response.skippedEmails || [];
        if (skipped.length > 0) {
          setStatus({
            type: "info",
            message: `${skipped.length} email${skipped.length !== 1 ? "s" : ""} skipped (already sent): ${skipped.join(", ")}`,
          });
        }

        // Navigate to progress page
        setActiveBatch({
          batchId: response.batchId,
          totalEmails: response.totalEmails || emailList.length,
          emails: emailList,
          subject: emailData.subject,
          body: emailData.body,
          attachment: emailData.attachment,
          skippedEmails: skipped,
        });
      } else if (response.success && !response.batchId) {
        // All emails were already sent
        const skipped = response.skippedEmails || [];
        setStatus({
          type: "info",
          message: `All ${skipped.length} email${skipped.length !== 1 ? "s" : ""} were already sent previously: ${skipped.join(", ")}`,
        });
      } else {
        setStatus({
          type: "error",
          message: response.message || "Failed to send emails",
        });
      }
    } catch (error) {
      setStatus({ type: "error", message: "Failed to connect to server" });
    } finally {
      setLoading(false);
    }
  };

  const handleProgressComplete = () => {
    setActiveBatch(null);
    setStatus({
      type: "success",
      message: "All emails sent successfully! 🎉",
    });
  };

  const handleRetryFailed = async (failedEmails: string[]) => {
    if (!activeBatch) return;
    setLoading(true);
    try {
      const emailString = failedEmails.join(", ");
      const response = await api.sendEmails(
        emailString,
        activeBatch.subject,
        activeBatch.body,
        activeBatch.attachment,
      );
      if (response.success && response.batchId) {
        setActiveBatch({
          batchId: response.batchId,
          totalEmails: response.totalEmails || failedEmails.length,
          emails: failedEmails,
          subject: activeBatch.subject,
          body: activeBatch.body,
          attachment: activeBatch.attachment,
          skippedEmails: [],
        });
      } else {
        setStatus({
          type: "error",
          message: response.message || "Failed to retry emails",
        });
      }
    } catch (error) {
      setStatus({ type: "error", message: "Failed to connect to server" });
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (checkingAuth) {
    return (
      <div className="h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 relative">
            <div className="absolute inset-0 rounded-full border-4 border-gray-700"></div>
            <div className="absolute inset-0 rounded-full border-4 border-violet-500 border-t-transparent animate-spin"></div>
          </div>
          <span className="text-gray-400 font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  // Not authenticated - show connect screen
  if (!authStatus.authenticated) {
    return <ConnectScreen />;
  }

  // Show progress page if there's an active batch
  if (activeBatch) {
    return (
      <ProgressPage
        batchId={activeBatch.batchId}
        totalEmails={activeBatch.totalEmails}
        emails={activeBatch.emails}
        subject={activeBatch.subject}
        skippedEmails={activeBatch.skippedEmails}
        onComplete={handleProgressComplete}
        onBack={() => setActiveBatch(null)}
        onRetry={handleRetryFailed}
      />
    );
  }

  // Authenticated - show main app
  return (
    <div className="h-screen bg-gray-950 overflow-hidden font-sans selection:bg-violet-500/30">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-violet-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse delay-700"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-green-900/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 h-full flex flex-col">
        <Header
          email={authStatus.email || ""}
          onDisconnect={handleDisconnect}
        />

        <main className="flex-1 min-h-0 overflow-hidden">
          <div className="h-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col">
            {/* Status Message */}
            {status && (
              <div className="mb-6 shrink-0 animate-in slide-in-from-top-2 fade-in duration-300">
                <StatusMessage
                  type={status.type}
                  message={status.message}
                  onClose={() => setStatus(null)}
                />
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col">
              {/* Main Email Form */}
              <div className="min-h-0 flex flex-col flex-1">
                <div className="flex-1 min-h-0 bg-gray-900/40 backdrop-blur-2xl border border-gray-800/50 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/5 flex flex-col transition-all duration-300 hover:shadow-violet-900/10 hover:border-gray-700/50">
                  {/* Card Header with Tabs */}
                  <div className="bg-linear-to-r from-gray-900/90 to-gray-800/90 border-b border-gray-800/50 px-6 py-3 shrink-0 relative overflow-hidden">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveTab("compose")}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          activeTab === "compose"
                            ? "bg-violet-500/15 text-violet-400 border border-violet-500/30 shadow-lg shadow-violet-500/10"
                            : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/60"
                        }`}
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
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          />
                        </svg>
                        Compose
                      </button>
                      <button
                        onClick={() => setActiveTab("add-db")}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          activeTab === "add-db"
                            ? "bg-violet-500/15 text-violet-400 border border-violet-500/30 shadow-lg shadow-violet-500/10"
                            : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/60"
                        }`}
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
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        Add to DB
                      </button>
                    </div>
                  </div>

                  {/* Form Content */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 custom-scrollbar">
                    {activeTab === "compose" ? (
                      <EmailForm onSend={handlePreSend} loading={loading} />
                    ) : (
                      <AddEmailForm />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Confirmation Modal */}
      {pendingSend && (
        <ConfirmModal
          emails={pendingSend.emails}
          onConfirm={handleConfirmSend}
          onCancel={() => setPendingSend(null)}
        />
      )}
    </div>
  );
}

export default App;
