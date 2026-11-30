import { useEffect, useState } from 'react';
import { api, setAuthToken } from './api';
import type {
  Campaign,
  CreatorMatchResult,
  CreatorProfile,
  ProjectRecord,
  UserAccount,
  UserRole,
} from './types';
import { Navbar, type AppPage } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { CampaignSetupPage } from './components/CampaignSetupPage';
import { MatchingResultsPage } from './components/MatchingResultsPage';
import { CreatorProfilePage } from './components/CreatorProfilePage';
import { AIStudioPage } from './components/AIStudioPage';
import { DashboardPage } from './components/DashboardPage';
import { AuthPage } from './components/AuthPage';

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [registerRole, setRegisterRole] = useState<UserRole>('brand');

  const [user, setUser] = useState<UserAccount | null>(null);
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);
  const [matches, setMatches] = useState<CreatorMatchResult[]>([]);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>('creator-a');
  const [shortlistedCreatorIds, setShortlistedCreatorIds] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const refreshMarketplaceData = async (preferredCampaignId?: string) => {
    try {
      const [creatorsRes, campaignsRes, projectsRes, shortlistsRes] = await Promise.all([
        api.getCreators(),
        api.getCampaigns(),
        api.getProjects(),
        api.getShortlists(),
      ]);

      setCreators(creatorsRes.creators);
      setCampaigns(campaignsRes.campaigns);
      setProjects(projectsRes.projects);
      setShortlistedCreatorIds(shortlistsRes.shortlists.map((s) => s.creatorId));

      const targetCampaign =
        campaignsRes.campaigns.find((c) => c.id === preferredCampaignId) ||
        campaignsRes.campaigns[0];

      if (targetCampaign) {
        const matchRes = await api.getCampaignMatches(targetCampaign.id);
        setActiveCampaign(matchRes.campaign);
        setMatches(matchRes.matches);
      }
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load marketplace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshMarketplaceData();
  }, []);

  const handleNavigate = (nextPage: AppPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJoinAsCreator = () => {
    setRegisterRole('creator');
    handleNavigate('register');
  };

  const handleAuthSuccess = async (authenticatedUser: UserAccount, token: string) => {
    setAuthToken(token);
    setUser(authenticatedUser);
    await refreshMarketplaceData(activeCampaign?.id);
    if (authenticatedUser.role === 'creator') {
      handleNavigate('dashboard');
    } else {
      handleNavigate('dashboard');
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    void refreshMarketplaceData(activeCampaign?.id);
    handleNavigate('home');
  };

  const handleDemoLogin = async (role: UserRole) => {
    const res = await api.demoLogin(role);
    await handleAuthSuccess(res.user, res.token);
  };

  const handleCampaignCreated = (newCampaign: Campaign, newMatches: CreatorMatchResult[]) => {
    setCampaigns((prev) => [newCampaign, ...prev.filter((c) => c.id !== newCampaign.id)]);
    setActiveCampaign(newCampaign);
    setMatches(newMatches);
    handleNavigate('matching-results');
  };

  const handleSelectCampaign = async (campaignId: string) => {
    try {
      const matchRes = await api.getCampaignMatches(campaignId);
      setActiveCampaign(matchRes.campaign);
      setMatches(matchRes.matches);
    } catch {
      // ignore transient selection error
    }
  };

  const handleViewCreatorProfile = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    handleNavigate('creator-profile');
  };

  const handleCreatorUpdated = async (updated: CreatorProfile) => {
    setCreators((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (activeCampaign) {
      const matchRes = await api.getCampaignMatches(activeCampaign.id);
      setMatches(matchRes.matches);
    }
  };

  const handleToggleShortlist = async (campaignId: string, creatorId: string) => {
    const res = await api.toggleShortlist(campaignId, creatorId);
    setShortlistedCreatorIds(res.shortlists.map((s) => s.creatorId));
  };

  const handleSendProjectRequest = async (payload: {
    campaignId: string;
    creatorId: string;
    agreedPrice: number;
    milestoneTitle: string;
    briefNote: string;
  }) => {
    const res = await api.createProject(payload);
    setProjects((prev) => [res.project, ...prev]);
  };

  const handleProjectAction = async (
    projectId: string,
    payload: Parameters<typeof api.projectAction>[1]
  ) => {
    const res = await api.projectAction(projectId, payload);
    setProjects((prev) => prev.map((p) => (p.id === res.project.id ? res.project : p)));
  };

  const selectedCreator =
    creators.find((c) => c.id === selectedCreatorId) || creators[0] || null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#13294B]">
      <Navbar
        currentPage={page}
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {loading ? (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-slate-600">
            Loading marketplace workspace...
          </div>
        ) : loadError ? (
          <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
            <p className="text-sm text-red-700 mb-4">{loadError}</p>
            <button
              type="button"
              onClick={() => void refreshMarketplaceData()}
              className="px-4 py-2 rounded bg-[#13294B] text-white text-sm font-medium cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {page === 'home' && (
              <HomePage
                topMatches={matches}
                onNavigate={handleNavigate}
                onSelectCreator={handleViewCreatorProfile}
                onJoinAsCreator={handleJoinAsCreator}
              />
            )}

            {page === 'campaign-setup' && (
              <CampaignSetupPage onCampaignCreated={handleCampaignCreated} />
            )}

            {(page === 'matching-results' || page === 'find-creators') && activeCampaign && (
              <MatchingResultsPage
                campaigns={campaigns}
                activeCampaign={activeCampaign}
                matches={matches}
                shortlistedCreatorIds={shortlistedCreatorIds}
                user={user}
                onSelectCampaign={(id) => void handleSelectCampaign(id)}
                onViewProfile={handleViewCreatorProfile}
                onToggleShortlist={handleToggleShortlist}
                onSendProjectRequest={handleSendProjectRequest}
                onNavigateToSetup={() => handleNavigate('campaign-setup')}
                onNavigateToLogin={() => handleNavigate('login')}
              />
            )}

            {page === 'creator-profile' && selectedCreator && (
              <CreatorProfilePage
                creator={selectedCreator}
                user={user}
                isShortlisted={shortlistedCreatorIds.includes(selectedCreator.id)}
                onBack={() => handleNavigate('matching-results')}
                onCreatorUpdated={(updated) => void handleCreatorUpdated(updated)}
                onToggleShortlist={async (creatorId) => {
                  if (activeCampaign) {
                    await handleToggleShortlist(activeCampaign.id, creatorId);
                  }
                }}
                onSendRequest={() => {
                  if (!user || user.role !== 'brand') {
                    handleNavigate('login');
                  } else {
                    handleNavigate('matching-results');
                  }
                }}
                onNavigateToLogin={() => handleNavigate('login')}
              />
            )}

            {page === 'ai-studio' && <AIStudioPage />}

            {page === 'dashboard' && (
              <DashboardPage
                user={user}
                campaigns={campaigns}
                creators={creators}
                shortlistedCreatorIds={shortlistedCreatorIds}
                projects={projects}
                onViewCampaignMatches={(campaignId) => {
                  void handleSelectCampaign(campaignId);
                  handleNavigate('matching-results');
                }}
                onViewCreatorProfile={handleViewCreatorProfile}
                onCreateCampaign={() => handleNavigate('campaign-setup')}
                onProjectAction={handleProjectAction}
                onDemoLogin={handleDemoLogin}
                onNavigateToLogin={() => handleNavigate('login')}
              />
            )}

            {(page === 'login' || page === 'register') && (
              <AuthPage
                key={`${page}-${registerRole}`}
                initialMode={page}
                defaultRole={registerRole}
                onAuthSuccess={(u, t) => void handleAuthSuccess(u, t)}
                onSwitchMode={(m) => setPage(m)}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-5 px-4 sm:px-6 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-medium text-[#13294B]">
            AI Content Creator Marketplace
          </span>
          <span>
            Prototype design · Weighted AI matching, AI Content Studio, and planned milestone escrow workflow
          </span>
        </div>
      </footer>
    </div>
  );
}
