import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress, ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import './App.css';
import './components/common/Loader.css';
import ProfileProvider from './components/usecontext/ProfileProvider';
import ProtectedRoute from './components/roterProtector/RouterProtector';
import Register from './components/register/Register';
import MembershipPlan from './components/membershipplan/MembershipPlan';
import PromotersDashboard from './components/PromotersDash/PromotersDashboard';

import ProfilePage from './components/PromotersDash/ProfilePage/ProfilePage';
import ReferInvitePage from './components/PromotersDash/RefferInvite/RefferInvitePage';
import DashboardContent from './components/PromotersDash/dashboardContent/DashboardContent';
import MyReferrals from './components/PromotersDash/myReferals/MyReferrals';

import ActivationPending from './components/activationPending/activationPending';
import ScrollToTop from './components/common/scrollToTop';
import NotFoundPage from './components/common/NotFoundPage';
import ErrorBoundary from './components/common/ErrorBoundary';
import CookieConsentBanner from './components/common/CookieConsentBanner';
import sacredRosewoodTheme from './theme/theme';

// Legal and Compliance pages
const PrivacyPolicy = lazy(() => import('./components/legal/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./components/legal/TermsAndConditions'));
const CookiePolicy = lazy(() => import('./components/legal/CookiePolicy'));
const RefundPolicy = lazy(() => import('./components/legal/RefundPolicy'));
const DataCollectionDisclosure = lazy(() => import('./components/legal/DataCollectionDisclosure'));

const queryClient = new QueryClient();

import HeroSlider from './components/hero/HeroSlider';
import Connect from './components/howWorks/Connect';
import Members from './components/members/Member';
import AboutUs from './components/Aboutus/AboutUs';
import ContactUs from './components/contactus/ContactUs';
import Servieces from './components/servieces/Servieces';
import LoginPage from './components/auth/LoginPage';
import UserNavBar from './components/Userprofile/User/UserNavBar';
import UserDashboard from './components/Userprofile/userdDashboard/UserDashboard';
import MyMatches from './components/Userprofile/myMatches/MyMatches';
import SavedProfiles from './components/Userprofile/savedProfiles/SavedProfiles';
import MyInterest from './components/Userprofile/myIntrest/MyIntrest';
import ViewAll from './components/Userprofile/viewAll/ViewAll';
import Search from './components/Userprofile/search/Search';
import ProfileTable from './components/Userprofile/profileTable/ProfileTable';
import Profile from './components/Userprofile/profile/Profile';
import CompleteProfile from './components/Userprofile/CompleteProfile/CompleteProfile';

// Lazy loading components
const TestPlanSelection = lazy(() => import('./components/TestPlanSelection'));
const PaymentRedirect = lazy(() => import('./components/PaymentRedirect/PaymentRedirect'));

// Admin Hubs
const AdminDashboard = lazy(() => import('./components/Admin/AdminDashboard'));
const Dashboard = lazy(() => import('./components/Admin/dashboard/Dashboard'));
const AdminUsersHub = lazy(() => import('./components/Admin/hubs/AdminUsersHub'));
const AdminAssistanceHub = lazy(() => import('./components/Admin/hubs/AdminAssistanceHub'));
const AdminPromotersHub = lazy(() => import('./components/Admin/hubs/AdminPromotersHub'));
const AdminReceiptsHub = lazy(() => import('./components/Admin/hubs/AdminReceiptsHub'));
const AdminNotificationsHub = lazy(() => import('./components/Admin/hubs/AdminNotificationsHub'));
const IncompletePayments = lazy(() => import('./components/Admin/IncompletePayments/IncompletePayments'));

// User Dashboard & Flows imported eagerly above so switching tabs never blanks the shell

// Promoter Routes
const SearchProfiles = lazy(() => import('./components/PromotersDash/SearchProfiles/SearchProfiles'));
const PromoterImageVerification = lazy(() => import('./components/PromotersDash/ImageVerification/PromoterImageVerification'));
const PromoterLogin = lazy(() => import('./components/PromotersDash/Auth/PromoterLogin'));
const PromoterRegister = lazy(() => import('./components/PromotersDash/Auth/PromoterRegister'));

export const LoadingComponent = ({ text: _text = "Loading..." }: { text?: string }) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "50vh",
        width: "100%",
        py: 8,
      }}
    >
      <CircularProgress
        size={44}
        thickness={3.6}
        sx={{
          color: "#881337",
        }}
      />
    </Box>
  );
};

const App = () => {
  return (
    <ThemeProvider theme={sacredRosewoodTheme}>
      <CssBaseline />
      <ProfileProvider>
        <QueryClientProvider client={queryClient}>
          <Router>
            <ScrollToTop />
            <div className="app-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh', backgroundColor: '#FFFDF9' }}>
              <ErrorBoundary>
                <Suspense fallback={<LoadingComponent />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<><HeroSlider /><Connect /><Members /></>} />
                    <Route path="/service" element={<Servieces />} />
                    <Route path="/about" element={<AboutUs />} />
                    <Route path="/contact" element={<ContactUs />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/test-plan" element={<TestPlanSelection />} />
                    <Route path="/membership" element={<MembershipPlan />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signin" element={<Navigate to="/login" replace />} />
                    <Route path="/promoter/login" element={<PromoterLogin />} />
                    <Route path="/promoter-login" element={<PromoterLogin />} />
                    <Route path="/promoter/register" element={<PromoterRegister />} />
                    <Route path="/promoter-register" element={<PromoterRegister />} />

                    {/* Legal & Compliance Routes */}
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/terms" element={<TermsAndConditions />} />
                    <Route path="/cookie-policy" element={<CookiePolicy />} />
                    <Route path="/refund-policy" element={<RefundPolicy />} />
                    <Route path="/data-disclosure" element={<DataCollectionDisclosure />} />

                    {/* Admin Routes — 6 Consolidated Tabbed Hubs */}
                    <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                      <Route path="/admin" element={<AdminDashboard />}>
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="user-table" element={<AdminUsersHub />} />
                        <Route path="userData" element={<Navigate to="/admin/user-table?tab=upgrade" replace />} />
                        <Route path="renewals" element={<Navigate to="/admin/user-table?tab=renewals" replace />} />
                        <Route path="resetpass" element={<Navigate to="/admin/user-table?tab=resetpass" replace />} />
                        <Route path="imageverify" element={<Navigate to="/admin/user-table?tab=imageverify" replace />} />
                        <Route path="pendingdata" element={<AdminAssistanceHub />} />
                        <Route path="successdata" element={<Navigate to="/admin/pendingdata?tab=success" replace />} />
                        <Route path="promoters" element={<AdminPromotersHub />} />
                        <Route path="promotersusers" element={<Navigate to="/admin/promoters?tab=promoter-users" replace />} />
                        <Route path="paytopromoters" element={<Navigate to="/admin/promoters?tab=payouts" replace />} />
                        <Route path="promoterearn" element={<Navigate to="/admin/promoters?tab=earnings" replace />} />
                        <Route path="onlinetransaction" element={<AdminReceiptsHub />} />
                        <Route path="assistance" element={<Navigate to="/admin/onlinetransaction?tab=assistance" replace />} />
                        <Route path="userreports" element={<Navigate to="/admin/onlinetransaction?tab=reports" replace />} />
                        <Route path="incomplete-payments" element={<IncompletePayments />} />
                        <Route path="notification" element={<AdminNotificationsHub />} />
                        <Route path="promotersdata" element={<Navigate to="/admin/promoters?tab=promoter-users" replace />} />
                        <Route path="receiptsvocher" element={<Navigate to="/admin/onlinetransaction" replace />} />
                        <Route path="receiptsreports" element={<Navigate to="/admin/onlinetransaction?tab=reports" replace />} />
                        <Route path="renewalreports" element={<Navigate to="/admin/user-table?tab=renewals" replace />} />
                      </Route>
                    </Route>

                    {/* Promoter Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["promoter"]} />}>
                      <Route path="/PromotAdmin" element={<PromotersDashboard />}>
                        <Route index element={<DashboardContent />} />
                        <Route path="profilepage" element={<ProfilePage />} />
                        <Route path="refer" element={<ReferInvitePage />} />
                        <Route path="my-referrals" element={<MyReferrals />} />
                        <Route path="pending" element={<Navigate to="/PromotAdmin/my-referrals?tab=pending" replace />} />
                        <Route path="success" element={<Navigate to="/PromotAdmin/my-referrals?tab=active" replace />} />
                        <Route path="expired" element={<Navigate to="/PromotAdmin/my-referrals?tab=expired" replace />} />
                        <Route path="inactive" element={<Navigate to="/PromotAdmin/my-referrals?tab=inactive" replace />} />
                        <Route path="team-users" element={<Navigate to="/PromotAdmin/my-referrals?tab=team" replace />} />
                        <Route path="referred-users" element={<Navigate to="/PromotAdmin/my-referrals?tab=all" replace />} />
                        <Route path="search-profiles" element={<SearchProfiles />} />
                        <Route path="image-verification" element={<PromoterImageVerification />} />
                        <Route path="assistance-pending" element={<Navigate to="/PromotAdmin" replace />} />
                        <Route path="assistance-success" element={<Navigate to="/PromotAdmin" replace />} />
                        <Route path="interests/*" element={<Navigate to="/PromotAdmin" replace />} />
                        <Route path="admin-profile" element={<Navigate to="/PromotAdmin/profilepage" replace />} />
                      </Route>
                    </Route>
                    <Route path="/promoter/*" element={<Navigate to="/PromotAdmin" replace />} />
                    <Route path="/promoter" element={<Navigate to="/PromotAdmin" replace />} />

                    {/* User Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["FreeUser", "PremiumUser", "SilverUser"]} />}>
                      <Route path="/user/complete-profile" element={<CompleteProfile />} />
                      <Route path="/user" element={<UserNavBar />}>
                        <Route index element={<Navigate to="userDashboard" replace />} />
                        <Route path="userDashboard" element={<UserDashboard />} />
                        <Route path="userdashboard" element={<Navigate to="userDashboard" replace />} />
                        <Route path="dashboard" element={<Navigate to="userDashboard" replace />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="MyMatches" element={<MyMatches />} />
                        <Route path="mymatches" element={<Navigate to="MyMatches" replace />} />
                        <Route path="saved" element={<SavedProfiles />} />
                        <Route path="shortlisted" element={<Navigate to="saved" replace />} />
                        <Route path="myintrest" element={<MyInterest />} />
                        <Route path="myinterest" element={<Navigate to="myintrest" replace />} />
                        <Route path="directory" element={<ProfileTable />} />
                        <Route path="profiles" element={<Navigate to="directory" replace />} />
                        <Route path="viewAll" element={<ViewAll />} />
                        <Route path="viewall" element={<Navigate to="viewAll" replace />} />
                        <Route path="search" element={<Search />} />
                      </Route>
                    </Route>

                    {/* Payment Redirect Route */}
                    <Route path="/payment-redirect" element={<PaymentRedirect />} />

                    {/* 404 Route */}
                    <Route path="activation-pending" element={<ActivationPending />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
                </ErrorBoundary>
              </div>
              <CookieConsentBanner />
            </Router>

            <Toaster
              position="top-center"
              gutter={8}
              containerStyle={{
                top: 'calc(12px + env(safe-area-inset-top, 0px))',
                zIndex: 9999,
              }}
              toastOptions={{
                duration: 2400,
                style: {
                  background: '#881337',
                  color: '#FFFDF9',
                  border: '1px solid rgba(212, 175, 55, 0.42)',
                  borderRadius: '12px',
                  padding: '8px 14px',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
                  maxWidth: '340px',
                  boxShadow: '0 8px 24px rgba(136, 19, 55, 0.25)',
                },
                success: {
                  iconTheme: {
                    primary: '#0F6B4A',
                    secondary: '#FFFDF9',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#FBE9ED',
                    secondary: '#991B1B',
                  },
                },
              }}
            />
        </QueryClientProvider>
      </ProfileProvider>
    </ThemeProvider>
  );
};

export default App;
