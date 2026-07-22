import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { SiteLayout } from "@/layouts/SiteLayout";
import { AdminLayout } from "@/pages/admin/AdminLayout";

import HomePage from "@/pages/HomePage";
import AgentsPage from "@/pages/AgentsPage";
import AgentPage from "@/pages/AgentPage";
import PostsPage from "@/pages/PostsPage";
import PostPage from "@/pages/PostPage";
import AboutPage from "@/pages/AboutPage";
import PrivacyPage from "@/pages/PrivacyPage";
import TermsPage from "@/pages/TermsPage";
import NotFoundPage from "@/pages/NotFoundPage";

import AdminDashboardPage from "@/pages/admin/DashboardPage";
import AdminAgentsListPage from "@/pages/admin/AgentsListPage";
import AdminAgentNewPage from "@/pages/admin/AgentNewPage";
import AdminAgentEditPage from "@/pages/admin/AgentEditPage";
import AdminConversationsPage from "@/pages/admin/ConversationsPage";
import AdminFeedbackPage from "@/pages/admin/FeedbackPage";
import AdminPostsPage from "@/pages/admin/PostsPage";
import AdminAnalyticsPage from "@/pages/admin/AnalyticsPage";
import AdminSettingsPage from "@/pages/admin/SettingsPage";

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/agents" element={<AgentsPage />} />
              <Route path="/agents/:slug" element={<AgentPage />} />
              <Route path="/posts" element={<PostsPage />} />
              <Route path="/posts/:slug" element={<PostPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="agents" element={<AdminAgentsListPage />} />
              <Route path="agents/new" element={<AdminAgentNewPage />} />
              <Route path="agents/:id" element={<AdminAgentEditPage />} />
              <Route path="conversations" element={<AdminConversationsPage />} />
              <Route path="feedback" element={<AdminFeedbackPage />} />
              <Route path="posts" element={<AdminPostsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </HelmetProvider>
  );
}
