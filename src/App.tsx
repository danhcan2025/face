import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import ConnectionsTab from "./components/ConnectionsTab";
import MessengerTab from "./components/MessengerTab";
import CreatePostTab from "./components/CreatePostTab";
import PostQueueTab from "./components/PostQueueTab";
import AnalyticsTab from "./components/AnalyticsTab";
import HelpGuideTab from "./components/HelpGuideTab";
import { FacebookPage, FacebookPost } from "./types";

// Pre-populated default connection page (matches user's screenshot exactly!)
const DEFAULT_PAGES: FacebookPage[] = [
  {
    id: "10249581837582",
    name: "May Tinh Mui Ne",
    accessToken: "demo_token_maytinhmuine",
    picture: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=60",
    isConnected: true,
    createdAt: new Date("2026-06-25T02:00:00.000Z").toISOString(),
    isDefault: true
  }
];

// Pre-populated queue history for realistic preview
const DEFAULT_POSTS: FacebookPost[] = [
  {
    id: "post_1",
    pageId: "10249581837582",
    pageName: "May Tinh Mui Ne",
    pagePicture: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=60",
    message: "💻 CHƯƠNG TRÌNH KHUYẾN MÃI ĐẶC BIỆT THÁNG 6! 💻\n\nBạn đang tìm kiếm linh kiện nâng cấp máy tính hay cần một chiếc PC mượt mà phục vụ học tập, chơi game? Hãy đến ngay Máy Tính Mũi Né!\n\n🔥 Giảm giá ngay 15% tất cả dịch vụ sửa chữa phần cứng.\n🔥 Tặng kèm lót chuột cao cấp khi mua ổ cứng SSD bất kỳ.\n👉 Inbox ngay để nhận tư vấn cấu hình tốt nhất!\n\n#maytinhmuine #suachuapc #gamingpc #khuyenmai",
    mediaUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
    scheduledAt: null,
    publishedAt: new Date("2026-06-25T02:30:00.000Z").toISOString(),
    status: "published",
    error: null,
    fbPostId: "10249581837582_1293847562019"
  },
  {
    id: "post_2",
    pageId: "10249581837582",
    pageName: "May Tinh Mui Ne",
    pagePicture: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=60",
    message: "🚀 AI ĐANG LÀM CHỦ CÔNG NGHỆ? 🚀\n\nNâng cấp CPU và Card đồ họa thế hệ mới để trải nghiệm Render thiết kế đồ họa & chiến Game không độ trễ. Sản phẩm chính hãng bảo hành 36 tháng tại Máy Tính Mũi Né.\n\n📞 Hotline hỗ trợ kỹ thuật: 0905.XXX.XXX\n\n#maytinhmuine #gaminggear #intel #rtx",
    mediaUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80",
    scheduledAt: new Date("2026-06-26T15:00:00.000Z").toISOString(),
    publishedAt: null,
    status: "scheduled",
    error: null,
    fbPostId: null
  },
  {
    id: "post_3",
    pageId: "10249581837582",
    pageName: "May Tinh Mui Ne",
    pagePicture: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=60",
    message: "[DRAFT] Hướng dẫn vệ sinh máy tính tại nhà đơn giản, an toàn giúp tăng tuổi thọ linh kiện máy tính lên gấp đôi.",
    mediaUrl: null,
    scheduledAt: null,
    publishedAt: null,
    status: "draft",
    error: null,
    fbPostId: null
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("connections");
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);

  // Load from LocalStorage or fallback to defaults
  const [pages, setPages] = useState<FacebookPage[]>(() => {
    const saved = localStorage.getItem("fb_pages");
    return saved ? JSON.parse(saved) : DEFAULT_PAGES;
  });

  const [posts, setPosts] = useState<FacebookPost[]>(() => {
    const saved = localStorage.getItem("fb_posts");
    return saved ? JSON.parse(saved) : DEFAULT_POSTS;
  });

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem("fb_pages", JSON.stringify(pages));
  }, [pages]);

  useEffect(() => {
    localStorage.setItem("fb_posts", JSON.stringify(posts));
  }, [posts]);

  // Page Management Handlers
  const handleAddPage = (newPage: Omit<FacebookPage, "id" | "createdAt" | "isConnected"> & { id?: string }) => {
    const randomId = newPage.id || Math.floor(Math.random() * 1000000000000000).toString();
    const createdPage: FacebookPage = {
      id: randomId,
      name: newPage.name,
      accessToken: newPage.accessToken,
      picture: newPage.picture,
      isConnected: true,
      createdAt: new Date().toISOString(),
      isDefault: newPage.isDefault || pages.length === 0,
    };

    setPages((prev) => {
      // If setting as default, clear defaults on other pages
      let list = prev;
      if (createdPage.isDefault) {
        list = prev.map(p => ({ ...p, isDefault: false }));
      }
      return [...list, createdPage];
    });
  };

  const handleDisconnectPage = (id: string) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSetDefaultPage = (id: string) => {
    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        isDefault: p.id === id,
      }))
    );
  };

  // Post Publishing / Scheduling Helper
  const handleAddPost = async (
    newPost: Omit<FacebookPost, "id" | "publishedAt" | "fbPostId" | "error">
  ): Promise<{ success: boolean; fbPostId?: string; error?: string; isSimulated?: boolean }> => {
    const randomId = "post_" + Math.random().toString(36).substring(2, 9);
    
    // Check if post status is direct publish (needs instant API request)
    if (newPost.status === 'published') {
      const page = pages.find(p => p.id === newPost.pageId);
      if (!page) {
        return { success: false, error: "Selected Page is no longer connected." };
      }

      try {
        const response = await fetch("/api/facebook/publish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pageId: page.id,
            accessToken: page.accessToken,
            message: newPost.message,
            mediaUrl: newPost.mediaUrl,
            isMock: isDemoMode
          })
        });

        const data = await response.json();

        if (!response.ok || data.error) {
          // Record failed publish in history
          const failedPost: FacebookPost = {
            id: randomId,
            ...newPost,
            publishedAt: null,
            status: "failed",
            error: data.error || "Facebook publishing rejected.",
            fbPostId: null
          };
          setPosts(prev => [failedPost, ...prev]);
          return { success: false, error: data.error };
        }

        // Successfully published post
        const successPost: FacebookPost = {
          id: randomId,
          ...newPost,
          publishedAt: new Date().toISOString(),
          status: "published",
          error: null,
          fbPostId: data.fbPostId
        };

        setPosts(prev => [successPost, ...prev]);
        return { 
          success: true, 
          fbPostId: data.fbPostId,
          isSimulated: data.isSimulated
        };

      } catch (err: any) {
        const failedPost: FacebookPost = {
          id: randomId,
          ...newPost,
          publishedAt: null,
          status: "failed",
          error: err.message || "Failed to establish server connection.",
          fbPostId: null
        };
        setPosts(prev => [failedPost, ...prev]);
        return { success: false, error: err.message };
      }
    } else {
      // Just scheduling or saving as draft locally
      const savedPost: FacebookPost = {
        id: randomId,
        ...newPost,
        publishedAt: null,
        error: null,
        fbPostId: null
      };

      setPosts(prev => [savedPost, ...prev]);
      return { success: true };
    }
  };

  // Immediate queue trigger publication
  const handlePublishNow = async (id: string): Promise<void> => {
    const post = posts.find(p => p.id === id);
    if (!post) return;

    const page = pages.find(p => p.id === post.pageId);
    if (!page) {
      setPosts(prev => prev.map(p => p.id === id ? { ...p, status: 'failed', error: 'Page connection not found.' } : p));
      return;
    }

    try {
      const response = await fetch("/api/facebook/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageId: page.id,
          accessToken: page.accessToken,
          message: post.message,
          mediaUrl: post.mediaUrl,
          isMock: isDemoMode
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setPosts(prev => prev.map(p => p.id === id ? { 
          ...p, 
          status: 'failed', 
          error: data.error || 'Meta server rejected token.' 
        } : p));
        throw new Error(data.error || "Facebook publishing failed.");
      }

      // Success!
      setPosts(prev => prev.map(p => p.id === id ? {
        ...p,
        status: 'published',
        publishedAt: new Date().toISOString(),
        error: null,
        fbPostId: data.fbPostId
      } : p));

    } catch (err: any) {
      setPosts(prev => prev.map(p => p.id === id ? {
        ...p,
        status: 'failed',
        error: err.message || "Network request failed."
      } : p));
      throw err;
    }
  };

  const handleDeletePost = (id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  // Render correct tab view
  const renderContent = () => {
    switch (activeTab) {
      case "connections":
        return (
          <ConnectionsTab
            pages={pages}
            onAddPage={handleAddPage}
            onDisconnectPage={handleDisconnectPage}
            onSetDefaultPage={handleSetDefaultPage}
          />
        );
      case "messenger":
        return (
          <MessengerTab
            pages={pages}
            isDemoMode={isDemoMode}
            onNavigateToConnections={() => setActiveTab("connections")}
          />
        );
      case "create-post":
        return (
          <CreatePostTab
            pages={pages}
            isDemoMode={isDemoMode}
            onAddPost={handleAddPost}
          />
        );
      case "post-queue":
        return (
          <PostQueueTab
            posts={posts}
            onPublishNow={handlePublishNow}
            onDeletePost={handleDeletePost}
          />
        );
      case "analytics":
        return <AnalyticsTab pages={pages} />;
      case "api-guide":
        return <HelpGuideTab />;
      default:
        return (
          <ConnectionsTab
            pages={pages}
            onAddPage={handleAddPage}
            onDisconnectPage={handleDisconnectPage}
            onSetDefaultPage={handleSetDefaultPage}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isDemoMode={isDemoMode} 
        setIsDemoMode={setIsDemoMode} 
      />

      {/* Main Panel */}
      <main className="flex-1 pl-64 min-h-screen bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-6 py-8 md:px-8">
          
          {/* Active Banner warning for Real API */}
          {!isDemoMode && (
            <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs animate-pulse">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                <span>Real Live Mode Active: Posts will push directly to your configured Facebook Pages.</span>
              </span>
              <button 
                onClick={() => setIsDemoMode(true)} 
                className="underline hover:text-emerald-900 font-bold transition-all ml-4"
              >
                Switch to Demo Mode
              </button>
            </div>
          )}

          {renderContent()}
        </div>
      </main>
    </div>
  );
}
