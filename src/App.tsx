import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useSearchParams } from "react-router-dom";
import { FREE_PLAY_FOR_STUDENTS } from "@/lib/features";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth, homeFor } from "@/lib/auth-context";
import type { Role } from "@/lib/store";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentReportsPage from "./pages/StudentReportsPage";
import HomePage from "./pages/HomePage";
import GamesPage from "./pages/GamesPage";
import SpeechPracticePage from "./pages/SpeechPracticePage";
import CompanionPage from "./pages/CompanionPage";
import SchedulePage from "./pages/SchedulePage";
import DashboardPage from "./pages/DashboardPage";
import AdminPage from "./pages/AdminPage";
import ClassesPage from "./pages/ClassesPage";
import ClassDetailPage from "./pages/ClassDetailPage";
import StaffChildReportPage from "./pages/StaffChildReportPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const CHILD: Role[] = ['child'];
const FAMILY: Role[] = ['parent', 'child'];
const PARENT: Role[] = ['parent'];
const STAFF: Role[] = ['teacher', 'therapist'];
const ADMIN: Role[] = ['admin'];

// Requires login, and (optionally) one of the given roles.
// Anyone with the wrong role is sent to their own home page.
function ProtectedRoute({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">🌟</div>
        <p className="font-heading font-bold text-lg text-muted-foreground animate-pulse">Loading...</p>
      </div>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <>{children}</>;
}

// While free play is off, students reach games and speech practice only from a task
// (the link carries ?assignment=...); anything else goes back to their tasks.
function TaskOnly({ children }: { children: React.ReactNode }) {
  const [params] = useSearchParams();
  if (!FREE_PLAY_FOR_STUDENTS && !params.get('assignment')) return <Navigate to="/home" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return null;
  const home = homeFor(user?.role);

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to={home} replace /> : <LandingPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={home} replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={home} replace /> : <RegisterPage />} />

      {/* Parent & child */}
      <Route path="/home" element={<ProtectedRoute roles={FAMILY}><HomePage /></ProtectedRoute>} />

      {/* Child */}
      <Route path="/my-reports" element={<ProtectedRoute roles={CHILD}><StudentReportsPage /></ProtectedRoute>} />
      <Route path="/games" element={<ProtectedRoute roles={CHILD}><TaskOnly><GamesPage /></TaskOnly></ProtectedRoute>} />
      <Route path="/speech" element={<ProtectedRoute roles={CHILD}><TaskOnly><SpeechPracticePage /></TaskOnly></ProtectedRoute>} />
      <Route
        path="/companion"
        element={<ProtectedRoute roles={CHILD}>{FREE_PLAY_FOR_STUDENTS ? <CompanionPage /> : <Navigate to="/home" replace />}</ProtectedRoute>}
      />

      {/* Parent */}
      <Route path="/dashboard" element={<ProtectedRoute roles={PARENT}><DashboardPage /></ProtectedRoute>} />
      <Route path="/schedule" element={<ProtectedRoute roles={PARENT}><SchedulePage /></ProtectedRoute>} />

      {/* Teacher & therapist */}
      <Route path="/classes" element={<ProtectedRoute roles={STAFF}><ClassesPage /></ProtectedRoute>} />
      <Route path="/classes/:classId" element={<ProtectedRoute roles={STAFF}><ClassDetailPage /></ProtectedRoute>} />
      <Route path="/classes/:classId/children/:childId" element={<ProtectedRoute roles={STAFF}><StaffChildReportPage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={ADMIN}><AdminPage /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
