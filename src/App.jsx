import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import NavBar from "./components/NavBar/NavBar";
import Welcome from "./components/Info/Welcome/Welcome";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import EmailVerified from "./components/auth/EmailVerified";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import GuestOnlyRoute from "./components/auth/GuestOnlyRoute";
import Footer from "./components/Footer/Footer";
import PwaInstallPrompt from "./components/PwaInstallPrompt";
import { SeasonProvider } from "./context/SeasonProvider";
import { AppearanceProvider } from "./context/AppearanceProvider";
import "./index.css";

const Info = lazy(() => import("./components/Info/InfoPage/InfoPage"));
const RegWelcome = lazy(() => import("./components/Info/RegWelcome/RegWelcome"));
const FamilyChat = lazy(() => import("./components/FamilyChat/FamilyChat"));
const Calendar = lazy(() => import("./components/Calendar/Calendar"));
const Terms = lazy(() => import("./components/Info/Terms/Terms"));
const Profile = lazy(() => import("./components/auth/Profile"));
const ChristmasLottery = lazy(() => import("./components/Christmas/ChristmasLottery"));
const MyEvents = lazy(() => import("./components/MyEvents/MyEvents"));
const Albums = lazy(() => import("./components/Albums/Albums"));
const FamilyPearls = lazy(() => import("./components/FamilyPearls/FamilyPearls"));
const Tutorial = lazy(() => import("./components/Info/Tutorial/Tutorial"));
const UsersProfiles = lazy(() => import("./components/Users/UsersProfiles"));
const Settings = lazy(() => import("./components/auth/Settings"));
const ForgotPassword = lazy(() => import("./components/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./components/auth/ResetPassword"));

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, chunkError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    const message = `${error?.name || ''} ${error?.message || ''}`;
    this.setState({
      chunkError: /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(message),
    });
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="section-shell flex min-h-[60vh] items-center justify-center py-10">
        <section role="alert" className="card max-w-md text-center">
          <h1 className="text-2xl font-black text-dark-purple">Radās negaidīta kļūda</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            {this.state.chunkError
              ? 'Lapai vajadzīgais gabals netika ielādēts. Pārlādē lapu, lai mēģinātu to ielādēt vēlreiz.'
              : 'Lūdzu, pārlādē lapu un mēģini darbību vēlreiz.'}
          </p>
          <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-5 px-5 py-3">Pārlādēt</button>
        </section>
      </div>
    );
  }
}

// App root and routing
const AppContent = () => {
  const { user } = useAuth();

  return (
    <SeasonProvider>
      <div className="site-shell min-h-screen flex flex-col">
        {user && <NavBar />}
        <div className={user ? "flex flex-1" : "flex-1"}>
          <main className={`app-main flex-1 w-full ${user ? "has-navigation" : ""}`}>
            <Suspense
              fallback={
                <div className="section-shell py-10">
                  <div className="card">Ielādē lapu...</div>
                </div>
              }
            >
              <Routes>
              <Route path="/" element={user ? <RegWelcome /> : <Welcome />} />
              <Route
                path="/login"
                element={
                  <GuestOnlyRoute>
                    <Login />
                  </GuestOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestOnlyRoute>
                    <Register />
                  </GuestOnlyRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={<GuestOnlyRoute><ForgotPassword /></GuestOnlyRoute>}
              />
              <Route
                path="/reset-password"
                element={<GuestOnlyRoute><ResetPassword /></GuestOnlyRoute>}
              />
              <Route path="/email-verified" element={<EmailVerified />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/tutorial" element={<Tutorial />} />
              <Route
                path="/RegWelcome"
                element={
                  <ProtectedRoute>
                    <RegWelcome />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/info"
                element={
                  <ProtectedRoute>
                    <Info />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/calendar"
                element={
                  <ProtectedRoute>
                    <Calendar />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute>
                    <UsersProfiles />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/christmas"
                element={
                  <ProtectedRoute>
                    <ChristmasLottery />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-events"
                element={
                  <ProtectedRoute>
                    <MyEvents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/albums"
                element={
                  <ProtectedRoute>
                    <Albums />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/family-pearls"
                element={
                  <ProtectedRoute>
                    <FamilyPearls />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/family-chat"
                element={
                  <ProtectedRoute>
                    <FamilyChat />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<div className="section-shell py-10"><section className="card mx-auto max-w-lg text-center"><h1 className="text-3xl font-black text-dark-purple">404 - lapa nav atrasta</h1><p className="mt-3 text-sm text-muted">Norādītā adrese šajā vietnē nepastāv.</p><a href="/" className="btn-primary mt-5 inline-flex px-5 py-3">Uz sākumu</a></section></div>} />
              </Routes>
            </Suspense>
          </main>
        </div>
        {user && <div className="app-footer"><Footer /></div>}
        <PwaInstallPrompt enabled={Boolean(user)} />
      </div>
    </SeasonProvider>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppearanceProvider>
            <AppContent />
          </AppearanceProvider>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
