import React from 'react';
import { Drawer, Box } from '@mui/material';
import DynamicSidebar from '../../common/DynamicSidebar';
import { SidebarConfig } from '../../../types/navigation';
import { useNavigate } from 'react-router-dom';
import TokenService from '../../token/tokenService';

export const PROMOTER_SIDEBAR_CONFIG: SidebarConfig = {
  brandTitle: 'Shree Ganda Promoter',
  homePath: '/PromotAdmin',
  items: [
    {
      id: 'dashboard',
      title: 'Dashboard',
      path: '/PromotAdmin',
      icon: 'Dashboard',
    },
    {
      id: 'profile',
      title: 'My Profile',
      path: '/PromotAdmin/profilepage',
      icon: 'Person',
    },
    {
      id: 'refer',
      title: 'Refer',
      path: '/PromotAdmin/refer',
      icon: 'Share',
    },
    {
      id: 'referrals',
      title: 'My Referrals',
      path: '/PromotAdmin/my-referrals',
      icon: 'Groups',
      children: [
        { id: 'pending', title: 'Pending', path: '/PromotAdmin/pending', icon: 'Pending' },
        { id: 'success', title: 'Success', path: '/PromotAdmin/success', icon: 'HowToReg' },
        { id: 'expired', title: 'Expired', path: '/PromotAdmin/expired', icon: 'Autorenew' },
        { id: 'inactive', title: 'Inactive', path: '/PromotAdmin/inactive', icon: 'Person' },
        { id: 'team', title: 'Team Users', path: '/PromotAdmin/team-users', icon: 'Groups' },
      ],
    },
    {
      id: 'assistance-services',
      title: 'Assistance Services',
      path: '/PromotAdmin/assistance-pending',
      icon: 'SupportAgent',
      children: [
        { id: 'asst-pending', title: 'Pending', path: '/PromotAdmin/assistance-pending', icon: 'Pending' },
        { id: 'asst-success', title: 'Success', path: '/PromotAdmin/assistance-success', icon: 'HowToReg' },
      ],
    },
    {
      id: 'interests',
      title: 'User Interests',
      path: '/PromotAdmin/interests/sent',
      icon: 'Favorite',
      children: [
        { id: 'interests-sent', title: 'Sent', path: '/PromotAdmin/interests/sent', icon: 'Send' },
        { id: 'interests-received', title: 'Received', path: '/PromotAdmin/interests/received', icon: 'Inbox' },
      ],
    },
    {
      id: 'search-profiles',
      title: 'Search Profiles',
      path: '/PromotAdmin/search-profiles',
      icon: 'Search',
    },
    {
      id: 'image-verification',
      title: 'Image Verification',
      path: '/PromotAdmin/image-verification',
      icon: 'ImageSearch',
    },
    {
      id: 'logout',
      title: 'Logout',
      path: '',
      icon: 'Logout',
    },
  ],
};

interface SidebarProps {
  isMobile?: boolean;
  open?: boolean;
  toggleDrawer?: () => void;
  sidebarData?: any;
  onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isMobile,
  open,
  toggleDrawer,
  onLogout,
}) => {
  const navigate = useNavigate();

  const handleItemClick = (item: any) => {
    if (item.id === 'logout') {
      if (isMobile && toggleDrawer) {
        toggleDrawer();
      }
      if (onLogout) {
        onLogout();
        return;
      }
      TokenService.removeToken();
      localStorage.removeItem('promoter_token');
      window.dispatchEvent(new Event('storage'));
      navigate('/promoter/login', { replace: true });
    }
  };

  const content = (
    <Box sx={{ width: 260, height: '100%' }}>
      <DynamicSidebar
        config={PROMOTER_SIDEBAR_CONFIG}
        onItemClick={handleItemClick}
        onClose={isMobile ? toggleDrawer : undefined}
      />
    </Box>
  );

  return isMobile ? (
    <Drawer
      variant="temporary"
      anchor="left"
      open={open}
      onClose={toggleDrawer}
      ModalProps={{ keepMounted: true }}
      sx={{
        '& .MuiDrawer-paper': {
          width: 260,
          boxSizing: 'border-box',
          backgroundColor: '#FDFBF7',
        },
      }}
    >
      {content}
    </Drawer>
  ) : (
    <Box
      sx={{
        width: 260,
        flexShrink: 0,
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      {content}
    </Box>
  );
};

export default Sidebar;
