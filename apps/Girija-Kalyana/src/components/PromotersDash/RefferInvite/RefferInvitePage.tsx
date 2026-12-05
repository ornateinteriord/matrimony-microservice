import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Divider,
  Grid,
  Card,
  CircularProgress
} from '@mui/material';
import { Send, ContentCopy, WhatsApp, Check, Link as LinkIcon } from '@mui/icons-material';
import { toast } from "../../../utils/toast";
import TokenService from '../../token/tokenService';
import { useReferUser } from '../../api/Promoter';

const ReferInvitePage = () => {
  const decodedToken = TokenService.decodeToken();
  const promoCode = decodedToken?.promoter_id || "";
  const referralLink = typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${promoCode}` : "";
  const [copied, setCopied] = useState(false);

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const { mutate: referUser, isPending } = useReferUser();

  const handleCopyLink = () => {
    if (!promoCode) {
      toast.error("Promoter code not available.");
      return;
    }
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success("Referral link copied!");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    if (!promoCode) return;
    const text = encodeURIComponent(
      `Hello! Register on Girija Kalyana Matrimony with my referral code ${promoCode} or click here: ${referralLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const handleRefer = () => {
    if (!email.trim() || !phone.trim()) {
      toast.error("Please enter both email and phone number.");
      return;
    }

    referUser(
      { email: email.trim(), phone: phone.trim() },
      {
        onSuccess: (res: any) => {
          toast.success(res?.message || "User referred successfully!");
          setEmail('');
          setPhone('');
        },
        onError: (err: any) => {
          const errMsg = err?.response?.data?.message || err?.message || "Failed to refer user.";
          toast.error(errMsg);
        },
      }
    );
  };

  return (
    <Box
      sx={{
        p: 0,
        maxWidth: 920,
        mx: "auto",
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontFamily: "'Outfit', sans-serif",
          fontWeight: 700,
          mb: 2.5,
          color: "#881337",
          fontSize: { xs: "1.45rem", sm: "1.8rem" },
        }}
      >
        Invite Friends &amp; Prospective Members
      </Typography>

      {/* Direct Referral Link Card */}
      <Card
        elevation={0}
        sx={{
          mb: 3,
          p: { xs: 2, sm: 2.75 },
          borderRadius: "14px",
          border: "1px solid #EAE2D6",
          borderTop: "3px solid #D4AF37",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 700, color: "#5E576B", mb: 0.75, textTransform: "uppercase", fontSize: "0.74rem", letterSpacing: "0.06em" }}>
          Your Referral Link
        </Typography>

        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5, alignItems: { xs: "stretch", sm: "center" } }}>
          <TextField
            fullWidth
            size="small"
            value={referralLink}
            InputProps={{
              readOnly: true,
              startAdornment: <LinkIcon sx={{ color: "#5E576B", mr: 1 }} fontSize="small" />,
              sx: {
                backgroundColor: "#FFFDF9",
                color: "#881337",
                fontFamily: "monospace",
                fontSize: "0.86rem",
                borderRadius: "10px",
              },
            }}
          />
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, width: { xs: "100%", sm: "auto" } }}>
            <Button
              size="small"
              variant="contained"
              onClick={handleCopyLink}
              startIcon={copied ? <Check /> : <ContentCopy />}
              sx={{
                backgroundColor: copied ? "#0F6B4A" : "#881337",
                color: "#fff",
                fontWeight: 600,
                textTransform: "none",
                whiteSpace: "nowrap",
                borderRadius: "10px",
                minHeight: 40,
                px: 2,
                "&:hover": { backgroundColor: copied ? "#0b543a" : "#9F1239" },
              }}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="success"
              onClick={handleShareWhatsApp}
              startIcon={<WhatsApp />}
              sx={{
                fontWeight: 600,
                textTransform: "none",
                whiteSpace: "nowrap",
                borderRadius: "10px",
                minHeight: 40,
                px: 2,
              }}
            >
              WhatsApp
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => window.open(referralLink, "_blank")}
              sx={{
                color: "#881337",
                borderColor: "#EAE2D6",
                fontWeight: 600,
                textTransform: "none",
                whiteSpace: "nowrap",
                borderRadius: "10px",
                minHeight: 40,
                px: 2,
                "&:hover": { borderColor: "#D4AF37", backgroundColor: "#FDF3DC" },
              }}
            >
              Add User
            </Button>
          </Box>
        </Box>
      </Card>

      {/* Refer Form Card */}
      <Card
        elevation={0}
        sx={{
          mb: 2,
          p: { xs: 2, sm: 3 },
          borderRadius: "14px",
          border: "1px solid #EAE2D6",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            color: '#881337'
          }}
        >
          <Send sx={{ color: '#D4AF37' }} /> Send Personal Invite
        </Typography>

        <Divider sx={{ mb: 2.5, borderColor: '#EAE2D6' }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Email ID"
              variant="outlined"
              placeholder="example@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isPending}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Mobile No"
              variant="outlined"
              placeholder="9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isPending}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 0.5 }}>
              <Button
                variant="contained"
                onClick={handleRefer}
                disabled={isPending}
                startIcon={isPending ? <CircularProgress size={20} color="inherit" /> : <Send />}
                sx={{
                  px: 4,
                  minHeight: 44,
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '10px',
                  backgroundColor: '#881337',
                  '&:hover': {
                    backgroundColor: '#9F1239',
                  },
                }}
              >
                {isPending ? 'Referring...' : 'Send Invite'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};

export default ReferInvitePage;
