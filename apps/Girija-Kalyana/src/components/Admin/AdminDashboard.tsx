import React, { useEffect, useState, Suspense } from 'react';
import PageBlurLoader from '../common/PageBlurLoader';
import './AdminDashboard.css';
import { FaBars } from 'react-icons/fa';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Avatar,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  DialogActions,
  Box,
  Drawer,
  useMediaQuery,
} from '@mui/material';
import { IoMdNotifications } from 'react-icons/io';
import { getAllUserCounts } from '../api/Admin';
import DynamicSidebar from '../common/DynamicSidebar';
import { SidebarConfig } from '../../types/navigation';
import TokenService from '../token/tokenService';

const adminSidebarConfig: SidebarConfig = {
  brandTitle: 'Girija Kalyana Admin',
  homePath: '/admin/dashboard',
  items: [
    {
      id: 'admin-profile',
      title: 'Profile',
      path: '/admin/profile',
      icon: 'Person',
    },
    {
      id: 'admin-dashboard',
      title: 'Dashboard',
      path: '/admin/dashboard',
      icon: 'Dashboard',
    },
    {
      id: 'user-management',
      title: 'User Management',
      path: '/admin/user-table',
      icon: 'Person',
      children: [
        { id: 'user-table', title: 'User Table', path: '/admin/user-table', icon: 'People' },
        { id: 'user-upgrade', title: 'User Upgrade', path: '/admin/userData', icon: 'TrendingUp' },
        { id: 'renewals', title: 'Renewals', path: '/admin/renewals', icon: 'Autorenew' },
        { id: 'reset-password', title: 'Password', path: '/admin/resetpass', icon: 'LockReset' },
        { id: 'image-verify', title: 'Image Verification', path: '/admin/imageverify', icon: 'ImageSearch' },
      ],
    },
    {
      id: 'assistance-service',
      title: 'Assistance Service',
      path: '/admin/pendingdata',
      icon: 'SupportAgent',
      children: [
        { id: 'pending-data', title: 'Pending', path: '/admin/pendingdata', icon: 'Pending' },
        { id: 'success-data', title: 'Success', path: '/admin/successdata', icon: 'CheckCircle' },
      ],
    },
    {
      id: 'promoter-management',
      title: 'Promoter Management',
      path: '/admin/promoters',
      icon: 'Groups',
      children: [
        { id: 'promoters-data', title: 'Promoters', path: '/admin/promoters', icon: 'Groups' },
        { id: 'promoters-users', title: 'Promoter Users', path: '/admin/promotersusers', icon: 'People' },
        { id: 'promoter-earnings', title: 'Promoter Earnings', path: '/admin/promoterearn', icon: 'AttachMoney' },
        { id: 'pay-to-promoters', title: 'Pay to Promoters', path: '/admin/paytopromoters', icon: 'AccountBalanceWallet' },
      ],
    },
    {
      id: 'receipts-management',
      title: 'Receipts',
      path: '/admin/onlinetransaction',
      icon: 'Receipt',
      children: [
        { id: 'online-txn', title: 'Online Transaction', path: '/admin/onlinetransaction', icon: 'Receipt' },
        { id: 'assistance-txn', title: 'Assistance Online Transaction', path: '/admin/assistance', icon: 'Receipt' },
        { id: 'receipt-voucher', title: 'Receipt Voucher', path: '/admin/receiptsvocher', icon: 'Receipt' },
      ],
    },
    {
      id: 'reports-management',
      title: 'Reports',
      path: '/admin/userreports',
      icon: 'Assessment',
      children: [
        { id: 'user-reports', title: 'Users', path: '/admin/userreports', icon: 'Assessment' },
        { id: 'renewal-reports', title: 'Renewals', path: '/admin/renewalreports', icon: 'Assessment' },
        { id: 'receipts-reports', title: 'Receipts', path: '/admin/receiptsreports', icon: 'Assessment' },
      ],
    },
    {
      id: 'incomplete-payments',
      title: 'Incomplete Payments',
      path: '/admin/incomplete-payments',
      icon: 'AttachMoney',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      path: '/admin/notification',
      icon: 'Notifications',
    },
  ],
};

const drawerWidth = 264;

const AdminDashboard = () => {
  const isDesktop = useMediaQuery('(min-width:960px)');
  const [isSidebarOpen, setIsSidebarOpen] = useState(isDesktop);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [userProfile, setUserProfile] = useState({
    name: 'Admin',
    email: 'ornateinteriord@gmail.com',
    phone: '+91 91488 24442',
    profilePicture: null as string | null,
  });
  const [activePath, setActivePath] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const { data: countsData } = getAllUserCounts();
  const unreadCount = Number(countsData?.unreadNotificationsCount || 0);

  useEffect(() => {
    setIsSidebarOpen(isDesktop);
  }, [isDesktop]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
    }
    setActivePath(location.pathname);
  }, [location.pathname, navigate]);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleConfirmLogout = () => {
    TokenService.removeToken();
    window.dispatchEvent(new Event('storage'));
    navigate('/', { replace: true });
    setLogoutDialogOpen(false);
  };

  const handleProfileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setUserProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUserProfile((prev) => ({ ...prev, profilePicture: URL.createObjectURL(file) }));
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FAF6F0' }}>
      {/* Top Navbar */}
      <Box className="Dash-app-container">
        <nav className="Dashnavbar">
          <div className="Dashmenu">
            <IconButton onClick={toggleSidebar} aria-label="Toggle admin sidebar" sx={{ width: 44, height: 44 }}>
              <FaBars style={{ color: '#FAF6F0', fontSize: '1.25rem' }} />
            </IconButton>
            <Link to="/admin/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography
                component="h1"
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: { xs: '1.15rem', sm: '1.45rem' },
                  color: '#FAF6F0',
                }}
              >
                Girija Kalyana Admin
              </Typography>
            </Link>
          </div>

          <div className="nav-right" style={{ gap: '10px' }}>
            <IconButton
              onClick={() => navigate('/admin/notification')}
              aria-label="Notifications"
              sx={{ color: '#FAF6F0', width: 44, height: 44 }}
            >
              <Badge badgeContent={unreadCount > 0 ? unreadCount : undefined} color="secondary">
                <IoMdNotifications fontSize={26} />
              </Badge>
            </IconButton>

            <IconButton onClick={handleMenuOpen} aria-label="Admin account menu" sx={{ p: 0.5 }}>
              <Avatar
                alt="Admin Profile"
                src={userProfile.profilePicture || undefined}
                sx={{
                  width: 38,
                  height: 38,
                  bgcolor: '#C49A55',
                  color: '#292323',
                  fontWeight: 700,
                  border: '2px solid #FAF6F0',
                }}
              >
                A
              </Avatar>
            </IconButton>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  setProfileDialogOpen(true);
                }}
              >
                Profile
              </MenuItem>
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  setLogoutDialogOpen(true);
                }}
              >
                Logout
              </MenuItem>
            </Menu>
          </div>
        </nav>
      </Box>

      {/* Responsive Sidebar */}
      <Drawer
        variant={isDesktop ? 'persistent' : 'temporary'}
        open={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sx={{
          width: isDesktop && isSidebarOpen ? drawerWidth : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid rgba(196, 154, 85, 0.25)',
            pt: '64px',
            backgroundColor: '#542030',
          },
        }}
      >
        <DynamicSidebar
          config={adminSidebarConfig}
          activePath={activePath}
          onItemClick={(item) => {
            if (item.id === 'admin-profile') {
              setProfileDialogOpen(true);
            }
            if (!isDesktop && !item.children?.length) {
              setIsSidebarOpen(false);
            }
          }}
          width="100%"
        />
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          pt: '76px',
          px: { xs: 1.5, sm: 2.5, md: 3 },
          pb: 4,
          backgroundColor: '#FAF6F0',
          minHeight: '100vh',
        }}
      >
        <Suspense fallback={<PageBlurLoader message="Loading..." />}>
          <Outlet />
        </Suspense>
      </Box>

      {/* Logout Confirmation Dialog */}
      <Dialog open={logoutDialogOpen} onClose={() => setLogoutDialogOpen(false)}>
        <DialogTitle sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: '#722F43' }}>
          Confirm Logout
        </DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to logout from your account?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setLogoutDialogOpen(false)} variant="outlined" sx={{ borderRadius: '9999px' }}>
            Cancel
          </Button>
          <Button onClick={handleConfirmLogout} color="error" variant="contained" sx={{ borderRadius: '9999px' }}>
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: '#722F43' }}>
          Admin Profile
        </DialogTitle>
        <DialogContent>
          <TextField label="Name" name="name" value={userProfile.name} onChange={handleProfileChange} fullWidth margin="normal" />
          <TextField label="Email" name="email" value={userProfile.email} onChange={handleProfileChange} fullWidth margin="normal" />
          <TextField label="Phone" name="phone" value={userProfile.phone} onChange={handleProfileChange} fullWidth margin="normal" />
          <Button variant="outlined" component="label" sx={{ mt: 1.5, borderRadius: '9999px' }}>
            Upload Profile Picture
            <input type="file" hidden onChange={handleImageUpload} />
          </Button>
          {userProfile.profilePicture && (
            <img
              src={userProfile.profilePicture}
              alt="Profile Preview"
              style={{ marginTop: '12px', width: '100%', borderRadius: '12px' }}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setProfileDialogOpen(false)} variant="outlined" sx={{ borderRadius: '9999px' }}>
            Close
          </Button>
          <Button onClick={() => setProfileDialogOpen(false)} variant="contained" sx={{ borderRadius: '9999px' }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;
