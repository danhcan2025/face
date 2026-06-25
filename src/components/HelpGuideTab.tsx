import React from "react";
import { Key, ShieldAlert, CheckCircle2, ChevronRight, ExternalLink, HelpCircle, Code } from "lucide-react";

export default function HelpGuideTab() {
  return (
    <div className="space-y-6 font-sans max-w-4xl">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">API Setup & Guide</h1>
        <p className="text-sm text-slate-500 mt-1">
          Follow these steps to connect your real Facebook Pages and post directly from this dashboard
        </p>
      </div>

      {/* Intro box */}
      <div className="p-4 bg-blue-50 text-blue-900 rounded-xl border border-blue-200/60 text-xs space-y-1.5 flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <p className="font-bold">Real Live Publishing Supported!</p>
          <p className="mt-1">
            This dashboard is fully equipped with both a <strong>Demo Mode</strong> (which simulates successful postings) and a <strong>Live API Mode</strong>. In Live mode, our backend makes real, secure HTTP requests to the Facebook Graph API to publish your written content.
          </p>
        </div>
      </div>

      {/* Setup Steps Timeline */}
      <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        
        {/* Step 1 */}
        <div className="flex gap-4 relative">
          <div className="w-6.5 h-6.5 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 z-10 border-2 border-white shadow-xs">
            1
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              Create a Facebook Developer Account
              <a 
                href="https://developers.facebook.com/" 
                target="_blank" 
                rel="noreferrer" 
                className="text-xs text-blue-600 hover:underline inline-flex items-center gap-0.5"
              >
                developers.facebook.com <ExternalLink className="w-3 h-3" />
              </a>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Log in to the Meta Developer platform and register as a developer. Create a new App (choose the &ldquo;Business&rdquo; or &ldquo;Other&rdquo; type to get access to Page management APIs).
            </p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="flex gap-4 relative">
          <div className="w-6.5 h-6.5 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 z-10 border-2 border-white shadow-xs">
            2
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              Locate Your Facebook Page ID
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Go to your Facebook Page, click on the **About** tab, and navigate to **Page Transparency**. There you will find your unique numeric **Page ID** (e.g. `102495818375`). Copy this ID.
            </p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="flex gap-4 relative">
          <div className="w-6.5 h-6.5 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 z-10 border-2 border-white shadow-xs">
            3
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              Generate Page Access Token
              <a 
                href="https://developers.facebook.com/tools/explorer/" 
                target="_blank" 
                rel="noreferrer" 
                className="text-xs text-blue-600 hover:underline inline-flex items-center gap-0.5"
              >
                Graph API Explorer <ExternalLink className="w-3 h-3" />
              </a>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              In the Meta Developer Portal, navigate to the **Graph API Explorer** tool.
            </p>
            <ul className="list-disc list-inside pl-1 text-[11px] text-slate-500 space-y-1">
              <li>Select your Facebook App on the top right.</li>
              <li>Under User or Page, select **Get Page Access Token**.</li>
              <li>Add the following required permissions: <code className="px-1.5 py-0.5 bg-slate-100 font-mono text-slate-700 rounded">pages_manage_posts</code>, <code className="px-1.5 py-0.5 bg-slate-100 font-mono text-slate-700 rounded">pages_read_engagement</code>, and <code className="px-1.5 py-0.5 bg-slate-100 font-mono text-slate-700 rounded">pages_show_list</code>.</li>
              <li>Click **Generate Access Token**, authenticate, and copy the token string that begins with <code className="font-mono text-xs">EAA...</code>.</li>
            </ul>
          </div>
        </div>

        {/* Step 4 */}
        <div className="flex gap-4 relative">
          <div className="w-6.5 h-6.5 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 z-10 border-2 border-white shadow-xs">
            4
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-800 text-sm">
              Save Connection in Dashboard
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Navigate to the **Connections** tab in this app, click **New Connection**, fill in your Page Name, Page ID, and paste the generated **Page Access Token**. Click save.
            </p>
          </div>
        </div>

        {/* Step 5 */}
        <div className="flex gap-4 relative">
          <div className="w-6.5 h-6.5 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 z-10 border-2 border-white shadow-xs">
            5
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-800 text-sm">
              Activate Live Publishing Mode
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Toggle the mode button on the left sidebar to **Live API**. Now, whenever you write a post and click **Publish**, it will instantly appear on your real Facebook Page!
            </p>
          </div>
        </div>

      </div>

      {/* API Reference Box */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 pt-6 mt-8">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <Code className="w-4 h-4 text-slate-400" />
          Technical SDK / Graph API Implementation
        </h3>
        
        <p className="text-xs text-slate-500 leading-relaxed">
          The server handles token authorization securely, forwarding your media payload and messages via native endpoints to protect your credentials:
        </p>

        <div className="p-3 bg-slate-950 text-slate-200 rounded-lg font-mono text-[10px] space-y-1">
          <p className="text-sky-400"># For text-only posts:</p>
          <p>POST https://graph.facebook.com/v18.0/&lt;page_id&gt;/feed</p>
          <p className="text-slate-400">body: &#123; message: message, access_token: token &#125;</p>
          
          <p className="text-sky-400 mt-3"># For image attachment posts:</p>
          <p>POST https://graph.facebook.com/v18.0/&lt;page_id&gt;/photos</p>
          <p className="text-slate-400">body: &#123; url: mediaUrl, caption: message, access_token: token &#125;</p>
        </div>
      </div>
    </div>
  );
}
