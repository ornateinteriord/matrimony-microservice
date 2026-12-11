import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Divider,
  useTheme,
  useMediaQuery,
  Button,
  CircularProgress,
  Chip,
  Paper,
} from '@mui/material';
import {
  Person,
  Save,
  Edit,
  Close,
  BadgeOutlined,
  CheckCircle,
} from '@mui/icons-material';
import { toast } from "../../../utils/toast";
import { useGetPromoterDashboard, useUpdatePromoterProfile } from '../../api/Promoter';
import TokenService from '../../token/tokenService';
import { SANGAM_TOKENS } from '../../../theme/theme';

function ProfilePage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isEditing, setIsEditing] = useState(false);

  const decodedToken = TokenService.decodeToken();
  const promoterId = decodedToken?.promoter_id;

  const { data: dashboardData, isLoading } = useGetPromoterDashboard(promoterId);
  const promoter = dashboardData?.promoter || dashboardData?.data?.promoter;
  const { mutate: updateProfile, isPending: isUpdating } = useUpdatePromoterProfile();

  const [formData, setFormData] = useState(() => ({
    fullName: decodedToken?.first_name || '',
    email: decodedToken?.email_id || '',
    phone: decodedToken?.mobile_no || '',
    address: '',
    pinCode: '',
    country: 'India',
    state: '',
    city: decodedToken?.city || '',
    accountName: decodedToken?.first_name || '',
    accountNumber: '',
    accountType: 'Savings',
    ifscCode: '',
  }));

  useEffect(() => {
    if (promoter) {
      setFormData({
        fullName: promoter.promoter_name || decodedToken?.first_name || '',
        email: promoter.email || decodedToken?.email_id || '',
        phone: promoter.mobile || decodedToken?.mobile_no || '',
        address: (promoter.company_name && promoter.company_name !== 'Not Updated') ? promoter.company_name : '',
        pinCode: promoter.pin_code || promoter.pinCode || promoter.pincode || '',
        country: promoter.country || 'India',
        state: promoter.state || '',
        city: promoter.city || decodedToken?.city || '',
        accountName: promoter.promoter_name || decodedToken?.first_name || '',
        accountNumber: (promoter.account_number && promoter.account_number !== 'Not Updated') ? promoter.account_number : '',
        accountType: 'Savings',
        ifscCode: (promoter.bank_ifsc && promoter.bank_ifsc !== 'Not Updated') ? promoter.bank_ifsc : '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoter]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    if (!formData.fullName.trim()) {
      toast.error("Full Name is required");
      return;
    }
    updateProfile(
      {
        promoter_id: promoterId,
        data: formData,
      },
      {
        onSuccess: (res) => {
          toast.success(res?.message || "Profile updated successfully!");
          setIsEditing(false);
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || err?.message || "Failed to update profile");
        },
      }
    );
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (promoter) {
      setFormData({
        fullName: promoter.promoter_name || decodedToken?.first_name || '',
        email: promoter.email || decodedToken?.email_id || '',
        phone: promoter.mobile || decodedToken?.mobile_no || '',
        address: (promoter.company_name && promoter.company_name !== 'Not Updated') ? promoter.company_name : '',
        pinCode: promoter.pin_code || promoter.pinCode || promoter.pincode || '',
        country: promoter.country || 'India',
        state: promoter.state || '',
        city: promoter.city || decodedToken?.city || '',
        accountName: promoter.promoter_name || decodedToken?.first_name || '',
        accountNumber: (promoter.account_number && promoter.account_number !== 'Not Updated') ? promoter.account_number : '',
        accountType: 'Savings',
        ifscCode: (promoter.bank_ifsc && promoter.bank_ifsc !== 'Not Updated') ? promoter.bank_ifsc : '',
      });
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 960, mx: 'auto' }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: '14px',
          backgroundColor: SANGAM_TOKENS.card,
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          borderTop: `3px solid ${SANGAM_TOKENS.champagneGold}`,
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            color: SANGAM_TOKENS.midnightInk,
            fontSize: { xs: '1.4rem', sm: '1.7rem' },
            mb: 2,
          }}
        >
          My Partner Profile
        </Typography>

        {/* Action Buttons & Promoter Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Chip
              icon={<BadgeOutlined />}
              label={`Promoter Code: ${promoter?.promoter_id || promoterId || "N/A"}`}
              sx={{
                fontWeight: 700,
                fontSize: '0.88rem',
                backgroundColor: SANGAM_TOKENS.champagneSoft,
                color: SANGAM_TOKENS.champagneText,
                border: `1px solid ${SANGAM_TOKENS.champagneGold}`,
              }}
            />
            <Chip
              icon={<CheckCircle sx={{ color: `${SANGAM_TOKENS.tulsiJade} !important` }} />}
              label={promoter?.status ? promoter.status.toUpperCase() : "ACTIVE"}
              sx={{
                fontWeight: 700,
                fontSize: '0.82rem',
                backgroundColor: SANGAM_TOKENS.tulsiTint,
                color: SANGAM_TOKENS.tulsiJade,
              }}
            />
            {isLoading && <CircularProgress size={20} sx={{ ml: 1 }} />}
          </Box>

          <Box sx={{ display: 'flex', gap: 1.25 }}>
            {isEditing ? (
              <>
                <Button
                  variant="outlined"
                  startIcon={<Close />}
                  onClick={handleCancel}
                  disabled={isUpdating}
                  sx={{
                    fontWeight: 600,
                    textTransform: 'none',
                    borderRadius: '10px',
                    borderColor: SANGAM_TOKENS.sandBorder,
                    color: SANGAM_TOKENS.inkPrimary,
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  disabled={isUpdating}
                  startIcon={isUpdating ? <CircularProgress size={20} color="inherit" /> : <Save />}
                  onClick={handleSave}
                  sx={{
                    fontWeight: 700,
                    px: 2.5,
                    borderRadius: '10px',
                    textTransform: 'none',
                    backgroundColor: SANGAM_TOKENS.midnightInk,
                    '&:hover': {
                      backgroundColor: SANGAM_TOKENS.midnightLight,
                    },
                  }}
                >
                  {isUpdating ? "Saving..." : "Save Profile"}
                </Button>
              </>
            ) : (
              <Button
                variant="contained"
                startIcon={<Edit />}
                onClick={handleEdit}
                sx={{
                  fontWeight: 700,
                  px: 2.5,
                  borderRadius: '10px',
                  textTransform: 'none',
                  backgroundColor: SANGAM_TOKENS.midnightInk,
                  '&:hover': {
                    backgroundColor: SANGAM_TOKENS.midnightLight,
                  },
                }}
              >
                Edit Profile
              </Button>
            )}
          </Box>
        </Box>

        <Divider sx={{ borderColor: SANGAM_TOKENS.sandBorder, mb: 3 }} />

        {/* Personal & Agency Information */}
        <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 3 }}>
          {/* Basic Information */}
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <Person sx={{ color: SANGAM_TOKENS.champagneText, fontSize: 20 }} />
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700, color: SANGAM_TOKENS.midnightInk }}>
                Basic Information
              </Typography>
            </Box>
            <Divider sx={{ mb: 2.5, borderColor: SANGAM_TOKENS.sandBorder }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
              <TextField
                fullWidth
                name="fullName"
                label="Full Name"
                value={formData.fullName}
                onChange={handleInputChange}
                variant="outlined"
                disabled={!isEditing}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                fullWidth
                name="email"
                label="Email Id"
                value={formData.email}
                onChange={handleInputChange}
                variant="outlined"
                disabled={!isEditing}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                fullWidth
                name="phone"
                label="Phone No."
                value={formData.phone}
                onChange={handleInputChange}
                variant="outlined"
                disabled={!isEditing}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
          </Box>

          {/* Agency & Location */}
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700, color: SANGAM_TOKENS.midnightInk, mb: 1.5 }}>
              Agency & Location
            </Typography>
            <Divider sx={{ mb: 2.5, borderColor: SANGAM_TOKENS.sandBorder }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
              <TextField
                fullWidth
                name="address"
                label="Agency / Company Name"
                value={formData.address}
                onChange={handleInputChange}
                variant="outlined"
                disabled={!isEditing}
                placeholder="e.g. Independent Promoter or Agency"
                InputLabelProps={{ shrink: true }}
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  name="country"
                  label="Country"
                  value={formData.country}
                  onChange={handleInputChange}
                  variant="outlined"
                  disabled={!isEditing}
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  fullWidth
                  name="city"
                  label="City"
                  value={formData.city}
                  onChange={handleInputChange}
                  variant="outlined"
                  disabled={!isEditing}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  name="state"
                  label="State"
                  value={formData.state}
                  onChange={handleInputChange}
                  variant="outlined"
                  disabled={!isEditing}
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  fullWidth
                  name="pinCode"
                  label="Pin Code"
                  value={formData.pinCode}
                  onChange={handleInputChange}
                  variant="outlined"
                  disabled={!isEditing}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

export default ProfilePage;
