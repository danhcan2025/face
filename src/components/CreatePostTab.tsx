import React, { useState, useEffect } from "react";
import { FacebookPage, FacebookPost } from "../types";
import { 
  Sparkles, 
  Send, 
  Calendar, 
  Save, 
  Image as ImageIcon, 
  Globe, 
  ThumbsUp, 
  MessageCircle, 
  Share2, 
  Clock, 
  HelpCircle,
  Loader2,
  AlertCircle,
  CheckCircle,
  ChevronRight
} from "lucide-react";

interface CreatePostTabProps {
  pages: FacebookPage[];
  isDemoMode: boolean;
  onAddPost: (post: Omit<FacebookPost, "id" | "publishedAt" | "fbPostId" | "error">) => Promise<{ success: boolean; fbPostId?: string; error?: string; isSimulated?: boolean }>;
}

const PRESET_IMAGES = [
  { name: "Computer Hardware", url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80" },
  { name: "Workspace Tech", url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80" },
  { name: "AI Tech Sphere", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80" },
  { name: "Tech Presentation", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80" },
];

const PRESET_EMOJIS = ["🚀", "🔥", "💻", "✨", "🎉", "🔥", "⚠️", "👍", "❤️", "🔔", "⭐", "📦", "💯"];

export default function CreatePostTab({ pages, isDemoMode, onAddPost }: CreatePostTabProps) {
  const defaultPage = pages.find(p => p.isDefault) || pages[0];
  
  // State
  const [selectedPageId, setSelectedPageId] = useState(defaultPage?.id || "");
  const [message, setMessage] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  
  // AI Panel State
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiTone, setAiTone] = useState("Exciting 🚀");
  const [aiLanguage, setAiLanguage] = useState("Vietnamese 🇻🇳");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuccessMessage, setAiSuccessMessage] = useState("");

  // Publish Status
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (defaultPage && !selectedPageId) {
      setSelectedPageId(defaultPage.id);
    }
  }, [defaultPage, selectedPageId]);

  const selectedPage = pages.find(p => p.id === selectedPageId) || defaultPage;

  // AI Generation with server-side Gemini endpoint
  const handleAiGenerate = async (action: 'create' | 'improve' | 'hashtags' | 'translate') => {
    if (action === 'create' && !aiPrompt.trim()) {
      setAiError("Please provide a prompt describing what you want the post to be about.");
      return;
    }
    if (action !== 'create' && !message.trim()) {
      setAiError("Please enter some text in the main post editor first so the AI can analyze it.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiSuccessMessage("");

    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          prompt: aiPrompt,
          currentText: message,
          tone: aiTone,
          language: aiLanguage
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "Failed to generate AI content.");
      }

      if (action === 'hashtags') {
        setMessage(prev => prev ? `${prev}\n\n${data.text}` : data.text);
        setAiSuccessMessage("Hashtags generated and added to the end of your post!");
      } else {
        setMessage(data.text);
        setAiSuccessMessage(`Post successfully ${action === 'create' ? 'generated' : action === 'improve' ? 'improved' : 'translated'}!`);
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Something went wrong while talking to Gemini.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddEmoji = (emoji: string) => {
    setMessage(prev => prev + emoji);
  };

  const handlePostSubmit = async (status: 'draft' | 'scheduled' | 'published') => {
    if (!selectedPageId) {
      setPublishStatus({ type: "error", message: "Please connect and select a Facebook Page." });
      return;
    }
    if (!message.trim()) {
      setPublishStatus({ type: "error", message: "Please enter some text for your Facebook post." });
      return;
    }
    if (status === 'scheduled' && !scheduledDate) {
      setPublishStatus({ type: "error", message: "Please select a date and time to schedule this post." });
      return;
    }

    setPublishing(true);
    setPublishStatus(null);

    try {
      const response = await onAddPost({
        pageId: selectedPage.id,
        pageName: selectedPage.name,
        pagePicture: selectedPage.picture,
        message,
        mediaUrl: mediaUrl.trim() || null,
        scheduledAt: status === 'scheduled' ? new Date(scheduledDate).toISOString() : null,
        status,
      });

      if (response.success) {
        setPublishStatus({
          type: "success",
          message: status === 'published' 
            ? `Successfully posted to Facebook Page ${selectedPage.name}! ${response.isSimulated ? '(Simulated Mode)' : ''}`
            : status === 'scheduled'
            ? `Post successfully scheduled for ${new Date(scheduledDate).toLocaleString()}!`
            : "Post saved as Draft in your queue."
        });

        // Clear only if successfully published or scheduled
        if (status !== 'draft') {
          setMessage("");
          setMediaUrl("");
          setScheduledDate("");
          setIsScheduling(false);
        }
      } else {
        setPublishStatus({
          type: "error",
          message: response.error || "Failed to submit post."
        });
      }
    } catch (err: any) {
      setPublishStatus({
        type: "error",
        message: err.message || "An unexpected error occurred."
      });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 font-sans">
      {/* Editor & AI Panel (Left) */}
      <div className="xl:col-span-7 space-y-6">
        
        {/* Connection Quick Picker */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
            Target Facebook Channel
          </label>
          {pages.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {pages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => setSelectedPageId(page.id)}
                  type="button"
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    selectedPageId === page.id
                      ? "border-blue-500 bg-blue-50 text-blue-700 font-semibold"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <img src={page.picture} alt={page.name} className="w-5 h-5 rounded-md object-cover" />
                  <span>{page.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-rose-600 font-medium">
              No active connections found. Please configure a Facebook Page first in the Connections tab.
            </p>
          )}
        </div>

        {/* Post Message Editor */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Facebook Post Editor</span>
            <span className="text-xs text-slate-400 font-medium">{message.length} characters</span>
          </div>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What's on your mind? Write a post or use the Gemini AI tool below..."
            className="w-full h-44 p-3.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl text-sm focus:outline-hidden resize-none transition-all leading-relaxed placeholder:text-slate-400"
          />

          {/* Quick Emoji Clicker */}
          <div className="flex items-center flex-wrap gap-1.5 pt-1">
            <span className="text-xs font-medium text-slate-400 mr-1 select-none">Quick Emojis:</span>
            {PRESET_EMOJIS.map((e, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddEmoji(e)}
                className="w-7 h-7 text-xs bg-slate-50 hover:bg-slate-200 border border-slate-100 rounded-md transition-colors flex items-center justify-center cursor-pointer"
              >
                {e}
              </button>
            ))}
          </div>

          {/* Image media link */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                Attach Photo URL
              </label>
              {mediaUrl && (
                <button 
                  onClick={() => setMediaUrl("")} 
                  className="text-[10px] text-rose-600 font-semibold hover:underline"
                >
                  Remove Photo
                </button>
              )}
            </div>
            
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:border-blue-500"
            />

            {/* Quick Presets Grid */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Quick Photo Presets</p>
              <div className="grid grid-cols-4 gap-1.5">
                {PRESET_IMAGES.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setMediaUrl(img.url)}
                    type="button"
                    className="relative h-10 w-full rounded-md overflow-hidden border border-slate-100 group cursor-pointer hover:border-blue-500 transition-colors"
                  >
                    <img src={img.url} alt={img.name} className="w-full h-full object-cover transition-all group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[9px] text-white font-bold">Pick</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Gemini AI Writing Assistant (Using compliant server-side model pattern) */}
        <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-4 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-wide text-blue-400 flex items-center gap-1.5 uppercase">
              <Sparkles className="w-4 h-4" />
              Gemini AI Content Assistant
            </h3>
            <span className="text-[10px] font-bold bg-blue-600/30 text-blue-300 border border-blue-600/20 px-2 py-0.5 rounded">
              Online
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Write your core keywords or concept, select a tone and language, and generate highly engaging, formatted Facebook posts with emojis and hashtags automatically.
          </p>

          <div className="space-y-3">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="What are you writing about? (e.g. Computer shop May Tinh Mui Ne computer repair 15% discount)"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-blue-500"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tone</label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-xs rounded-lg text-white focus:outline-hidden focus:border-blue-500"
                >
                  <option>Exciting 🚀</option>
                  <option>Professional 💼</option>
                  <option>Friendly 😊</option>
                  <option>Urgent ⚠️</option>
                  <option>Humorous 🎭</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Language</label>
                <select
                  value={aiLanguage}
                  onChange={(e) => setAiLanguage(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-xs rounded-lg text-white focus:outline-hidden focus:border-blue-500"
                >
                  <option>Vietnamese 🇻🇳</option>
                  <option>English 🇺🇸</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => handleAiGenerate('create')}
                disabled={aiLoading}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Generate From Prompt</span>
              </button>

              <button
                type="button"
                onClick={() => handleAiGenerate('improve')}
                disabled={aiLoading || !message.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-semibold text-xs border border-slate-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Polish and elevate your current written post"
              >
                <span>Polishing Draft</span>
              </button>

              <button
                type="button"
                onClick={() => handleAiGenerate('hashtags')}
                disabled={aiLoading || !message.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-semibold text-xs border border-slate-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Generate tags based on the current draft"
              >
                <span>Add Hashtags</span>
              </button>

              <button
                type="button"
                onClick={() => handleAiGenerate('translate')}
                disabled={aiLoading || !message.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-semibold text-xs border border-slate-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Translate to {aiLanguage.includes('English') ? 'English' : 'Vietnamese'}</span>
              </button>
            </div>

            {/* AI Action feedback messages */}
            {aiError && (
              <div className="p-3 bg-red-900/40 border border-red-800/50 text-red-200 text-xs rounded-lg flex items-start gap-2 animate-in slide-in-from-top-1">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{aiError}</span>
              </div>
            )}
            {aiSuccessMessage && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 text-emerald-200 text-xs rounded-lg flex items-start gap-2 animate-in slide-in-from-top-1">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{aiSuccessMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Schedule Settings & Action Buttons */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsScheduling(!isScheduling)}
              className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider hover:text-slate-800 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{isScheduling ? "Disable Scheduling" : "Schedule for later"}</span>
            </button>
            
            <span className="text-[10px] text-slate-400">
              {isScheduling ? "Custom release date/time" : "Will release instantly"}
            </span>
          </div>

          {isScheduling && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3 animate-in fade-in duration-150">
              <Clock className="w-4 h-4 text-slate-400" />
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="bg-transparent border-0 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-0"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
          )}

          {/* Action Alerts */}
          {publishStatus && (
            <div className={`p-4 rounded-lg flex items-start gap-3 text-xs ${
              publishStatus.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              {publishStatus.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <div>
                <p className="font-semibold">{publishStatus.type === 'success' ? 'Task Completed' : 'Operation Failed'}</p>
                <p className="mt-0.5 leading-relaxed">{publishStatus.message}</p>
              </div>
            </div>
          )}

          {/* Action Buttons trigger */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            {isScheduling ? (
              <button
                type="button"
                onClick={() => handlePostSubmit('scheduled')}
                disabled={publishing}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
                <span>Schedule Post to FB Page</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handlePostSubmit('published')}
                disabled={publishing}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Publish to Facebook Now</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handlePostSubmit('draft')}
              disabled={publishing}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-sm rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 text-slate-400" />
              <span>Save Draft</span>
            </button>
          </div>
        </div>

      </div>

      {/* Interactive Mock Facebook Live Preview (Right) */}
      <div className="xl:col-span-5 space-y-4">
        <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider pl-1">Live Facebook Preview</h3>
        
        {/* Mock iPhone/Desktop Post Frame */}
        <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 shadow-inner flex justify-center">
          <div className="w-full max-w-md bg-white rounded-xl shadow-md overflow-hidden border border-slate-200/60 font-sans">
            
            {/* Page header metadata */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={selectedPage?.picture || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150&auto=format&fit=crop&q=60"}
                  alt={selectedPage?.name || "Target Page"}
                  className="w-10 h-10 rounded-full object-cover border border-slate-100"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150&auto=format&fit=crop&q=60";
                  }}
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-900 leading-tight flex items-center gap-1 hover:underline cursor-pointer">
                    {selectedPage?.name || "Target Page Channel"}
                    <span className="w-3.5 h-3.5 bg-blue-500 rounded-full text-white flex items-center justify-center text-[8px] font-bold" title="Verified Page">✓</span>
                  </h4>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                    <span>
                      {isScheduling && scheduledDate 
                        ? `Scheduled: ${new Date(scheduledDate).toLocaleDateString()}` 
                        : "Just now"}
                    </span>
                    <span>·</span>
                    <Globe className="w-3 h-3 text-slate-400" />
                  </div>
                </div>
              </div>
              
              <button className="text-slate-400 hover:text-slate-600 text-sm font-bold tracking-wider px-2">•••</button>
            </div>

            {/* Post text message */}
            <div className="px-4 pb-3">
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {message || (
                  <span className="text-slate-400 italic">
                    Type some text in the post editor on the left or click &ldquo;Generate From Prompt&rdquo; with Gemini AI to preview the post...
                  </span>
                )}
              </p>
            </div>

            {/* Attached Image section */}
            {mediaUrl && (
              <div className="border-y border-slate-100 bg-slate-50 overflow-hidden max-h-[350px] flex items-center justify-center">
                <img 
                  src={mediaUrl} 
                  alt="Post attachment preview" 
                  className="w-full h-full object-cover max-h-[350px]"
                  onError={(e) => {
                    // Soft error fallback
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            {/* Mock Reactions Stats bar */}
            <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1">
                  <span className="w-4 h-4 bg-blue-500 rounded-full text-white flex items-center justify-center text-[9px]">👍</span>
                  <span className="w-4 h-4 bg-red-500 rounded-full text-white flex items-center justify-center text-[9px]">❤️</span>
                </div>
                <span>Ba Danh and 18 others</span>
              </div>
              <div className="space-x-3">
                <span>3 comments</span>
                <span>1 share</span>
              </div>
            </div>

            {/* Interaction Buttons (Like, Comment, Share) */}
            <div className="px-2 py-1.5 flex items-center justify-between text-slate-600 text-xs font-semibold">
              <button className="flex-1 py-1.5 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer">
                <ThumbsUp className="w-4 h-4" />
                <span>Like</span>
              </button>
              <button className="flex-1 py-1.5 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer">
                <MessageCircle className="w-4 h-4" />
                <span>Comment</span>
              </button>
              <button className="flex-1 py-1.5 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer">
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>

          </div>
        </div>

        {/* Guidelines alert box */}
        <div className="p-4 bg-amber-50 text-amber-900 rounded-xl border border-amber-200/60 text-xs space-y-1.5">
          <p className="font-bold flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-amber-600" />
            Scheduling Note
          </p>
          <p className="leading-relaxed">
            In <strong>Demo Mode</strong>, scheduled posts are saved to the queue and can be posted immediately anytime. In <strong>Live Mode</strong>, they require standard cron scheduler setup or can be triggered manually in the queue dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
