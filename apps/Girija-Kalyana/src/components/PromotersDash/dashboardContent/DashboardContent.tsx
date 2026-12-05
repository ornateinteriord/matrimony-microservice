import React, { useState } from 'react';
import {
  Box,
  Typography,
  Divider,
  Card,
  CardContent,
  Avatar,
  Chip,
  CircularProgress,
  Paper,
  Button,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  Event,
  Pending,
  CheckCircle,
  Groups,
  ContentCopy,
  WhatsApp,
  Check,
  Key,
} from '@mui/icons-material';
import { toast } from "../../../utils/toast";
import { useNavigate } from 'react-router-dom';
import { useGetPromoterDashboard } from '../../api/Promoter';
import TokenService from '../../token/tokenService';
import { SANGAM_TOKENS } from '../../../theme/theme';
import GenerateLoginLinkDialog from './GenerateLoginLinkDialog';

const DashboardContent = ({ sidebarData: _sidebarData }: { sidebarData?: any } = {}) => {
  const navigate = useNavigate();
  const decodedToken = TokenService.decodeToken();
  const promoterId = decodedToken?.promoter_id;

  const { data: dashboardData, isLoading } = useGetPromoterDashboard(promoterId);

  const promoter = dashboardData?.promoter || {
    promoter_name: decodedToken?.first_name || decodedToken?.username || "Partner",
    promoter_id: decodedToken?.promoter_id || decodedToken?.username || "N/A",
    membership_type: "Partner Promoter",
    registration_date: "Active",
    status: "active",
  };

  const stats = dashboardData?.stats || {
    totalUsers: 0,
    activeUsers: 0,
    pendingUsers: 0,
  };

  const [copied, setCopied] = useState(false);
  const [loginLinkDialogOpen, setLoginLinkDialogOpen] = useState(false);
  const promoCode = promoter?.promoter_id || promoterId || "";
  const referralLink =
    typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${promoCode}` : "";

  const handleCopyLink = () => {
    if (!promoCode || promoCode === "N/A") {
      toast.error("Promoter code not available yet.");
      return;
    }
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success("Referral link copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    if (!promoCode || promoCode === "N/A") return;
    const text = encodeURIComponent(
      `Hello! Register on Girija Kalyana Matrimony to find your perfect partner. Use my referral code ${promoCode} or click here: ${referralLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const statCards = [
    {
      title: "Referred Users",
      value: stats.totalUsers ?? 0,
      color: SANGAM_TOKENS.midnightInk,
      bgTint: SANGAM_TOKENS.sandSoft,
      icon: <Groups />,
      link: "/PromotAdmin/my-referrals?tab=all",
      actionText: "View all referrals",
    },
    {
      title: "Active Users",
      value: stats.activeUsers ?? 0,
      color: SANGAM_TOKENS.tulsiJade,
      bgTint: SANGAM_TOKENS.tulsiTint,
      icon: <CheckCircle />,
      link: "/PromotAdmin/my-referrals?tab=active",
      actionText: "View active",
    },
    {
      title: "Pending Approval",
      value: stats.pendingUsers ?? 0,
      color: SANGAM_TOKENS.champagneText,
      bgTint: SANGAM_TOKENS.champagneSoft,
      icon: <Pending />,
      link: "/PromotAdmin/my-referrals?tab=pending",
      actionText: "Review pending",
    },
  ];

  return (
    <Box sx={{ width: '100%', maxWidth: '100%' }}>
      {/* Editorial Partner Folio Header */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 2.5,
          borderRadius: '14px',
          backgroundColor: SANGAM_TOKENS.card,
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          borderTop: `3px solid ${SANGAM_TOKENS.champagneGold}`,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            color: SANGAM_TOKENS.champagneText,
            fontWeight: 700,
            fontSize: '0.7rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            mb: 0.25,
          }}
        >
          Girija Kalyana Partner Console
        </Typography>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "'Outfit', sans-serif",
            color: SANGAM_TOKENS.midnightInk,
            fontWeight: 700,
            fontSize: { xs: '1.45rem', sm: '1.85rem' },
          }}
        >
          Welcome, {promoter?.promoter_name || "Partner"}
        </Typography>
        <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted, mt: 0.5 }}>
          Share your referral link, verify member photos, and track referred profiles in real time.
        </Typography>
      </Paper>

      {/* Top Overview Strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 2,
          mb: 2.5,
        }}
      >
        <Card
          elevation={0}
          sx={{
            backgroundColor: SANGAM_TOKENS.card,
            borderRadius: '14px',
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          <CardContent sx={{ textAlign: 'center', p: 2.25 }}>
            <Typography
              variant="caption"
              sx={{
                color: SANGAM_TOKENS.inkMuted,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
              }}
            >
              Partner Tier
            </Typography>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Outfit', sans-serif",
                color: SANGAM_TOKENS.midnightInk,
                fontWeight: 700,
                mt: 0.75,
              }}
            >
              {promoter?.membership_type || "Partner"}
            </Typography>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            backgroundColor: SANGAM_TOKENS.champagneSoft,
            borderRadius: '14px',
            border: `1px solid ${SANGAM_TOKENS.champagneGold}`,
          }}
        >
          <CardContent sx={{ textAlign: 'center', p: 2.25 }}>
            <Typography
              variant="caption"
              sx={{
                color: SANGAM_TOKENS.champagneText,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
              }}
            >
              Your Referral Code
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 0.75 }}>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: "'Outfit', sans-serif",
                  color: SANGAM_TOKENS.midnightInk,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                {promoter?.promoter_id || "N/A"}
              </Typography>
              {promoCode && promoCode !== "N/A" && (
                <Tooltip title="Copy Promo Code">
                  <IconButton
                    size="small"
                    onClick={() => {
                      navigator.clipboard.writeText(promoCode);
                      toast.success(`Copied Code: ${promoCode}`);
                    }}
                    sx={{ color: SANGAM_TOKENS.midnightInk }}
                  >
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            backgroundColor: SANGAM_TOKENS.card,
            borderRadius: '14px',
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          <CardContent
            sx={{
              p: 2.25,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
              <Event sx={{ color: SANGAM_TOKENS.champagneText, fontSize: 18 }} />
              <Typography
                variant="caption"
                sx={{
                  color: SANGAM_TOKENS.inkMuted,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                }}
              >
                Account Status
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
              <Chip
                size="small"
                label={`Joined: ${promoter?.registration_date || "Active"}`}
                variant="outlined"
                sx={{
                  fontWeight: 600,
                  borderColor: SANGAM_TOKENS.sandBorder,
                  color: SANGAM_TOKENS.midnightInk,
                }}
              />
              <Chip
                size="small"
                label={promoter?.status ? promoter.status.toUpperCase() : "ACTIVE"}
                sx={{
                  fontWeight: 700,
                  backgroundColor: SANGAM_TOKENS.tulsiTint,
                  color: SANGAM_TOKENS.tulsiJade,
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Referral Link Card */}
      <Card
        elevation={0}
        sx={{
          borderRadius: '14px',
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          mb: 2,
          p: { xs: 2, sm: 2.5 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted, fontWeight: 600 }}>
              Your Referral Link
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: SANGAM_TOKENS.midnightInk,
                fontFamily: 'monospace',
                fontSize: { xs: '0.84rem', sm: '0.94rem' },
                mt: 0.5,
                wordBreak: 'break-all',
              }}
            >
              {referralLink}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: { xs: '100%', md: 'auto' } }}>
            <Button
              size="small"
              variant="contained"
              onClick={handleCopyLink}
              startIcon={copied ? <Check /> : <ContentCopy />}
              sx={{
                backgroundColor: copied ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.midnightInk,
                color: '#fff',
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                minHeight: 40,
                px: 2,
                '&:hover': { backgroundColor: copied ? '#0b543a' : SANGAM_TOKENS.midnightLight },
              }}
            >
              {copied ? 'Copied' : 'Copy Link'}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="success"
              onClick={handleShareWhatsApp}
              startIcon={<WhatsApp />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                minHeight: 40,
                px: 2,
              }}
            >
              WhatsApp
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => window.open(referralLink, '_blank')}
              sx={{
                color: SANGAM_TOKENS.midnightInk,
                borderColor: SANGAM_TOKENS.sandBorder,
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                minHeight: 40,
                px: 2,
                '&:hover': { borderColor: SANGAM_TOKENS.champagneGold, backgroundColor: SANGAM_TOKENS.champagneSoft },
              }}
            >
              Add User
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => setLoginLinkDialogOpen(true)}
              startIcon={<Key />}
              sx={{
                backgroundColor: SANGAM_TOKENS.champagneGold,
                color: SANGAM_TOKENS.midnightInk,
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: '10px',
                minHeight: 40,
                px: 2,
                '&:hover': { backgroundColor: '#C49B26' },
              }}
            >
              Generate Login Link
            </Button>
          </Box>
        </Box>
      </Card>

      {/* Assisted Login Helper Banner */}
      <Card
        elevation={0}
        sx={{
          borderRadius: '14px',
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.champagneSoft,
          mb: 3,
          p: { xs: 2, sm: 2.25 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '10px',
                backgroundColor: SANGAM_TOKENS.midnightInk,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: SANGAM_TOKENS.champagneGold,
                flexShrink: 0,
              }}
            >
              <Key />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: SANGAM_TOKENS.midnightInk }}>
                Assisted 1-Click Login Link Generator
              </Typography>
              <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: '0.85rem' }}>
                Help referred members sign in without entering credentials. Generates a secure, 15-day single-use link.
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            onClick={() => setLoginLinkDialogOpen(true)}
            startIcon={<Key />}
            sx={{
              backgroundColor: SANGAM_TOKENS.midnightInk,
              color: '#fff',
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: '10px',
              minHeight: 42,
              px: 2.5,
              whiteSpace: 'nowrap',
              '&:hover': { backgroundColor: SANGAM_TOKENS.midnightLight },
            }}
          >
            Generate Login Link
          </Button>
        </Box>
      </Card>

      <Divider sx={{ borderColor: SANGAM_TOKENS.sandBorder, mb: 2.5 }} />

      <Typography
        variant="h5"
        sx={{
          fontFamily: "'Outfit', sans-serif",
          color: SANGAM_TOKENS.midnightInk,
          fontWeight: 700,
          mb: 2,
          fontSize: { xs: '1.25rem', sm: '1.5rem' },
        }}
      >
        Referral Roster Overview
      </Typography>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress sx={{ color: SANGAM_TOKENS.midnightInk }} />
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
            gap: 2,
          }}
        >
          {statCards.map((item) => (
            <Card
              key={item.title}
              elevation={0}
              onClick={() => navigate(item.link)}
              sx={{
                borderRadius: '14px',
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                backgroundColor: SANGAM_TOKENS.card,
                cursor: 'pointer',
                transition: 'border-color 180ms ease, box-shadow 180ms ease',
                '&:hover': {
                  borderColor: SANGAM_TOKENS.champagneGold,
                  boxShadow: '0 8px 20px rgba(136, 19, 55, 0.08)',
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Avatar
                    sx={{
                      backgroundColor: item.bgTint,
                      color: item.color,
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                    }}
                  >
                    {item.icon}
                  </Avatar>
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: "'Outfit', sans-serif",
                      color: SANGAM_TOKENS.midnightInk,
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.value}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkPrimary, fontWeight: 700 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: item.color, fontWeight: 700 }}>
                    {item.actionText} →
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <GenerateLoginLinkDialog
        open={loginLinkDialogOpen}
        onClose={() => setLoginLinkDialogOpen(false)}
      />
    </Box>
  );
};

export default DashboardContent;
