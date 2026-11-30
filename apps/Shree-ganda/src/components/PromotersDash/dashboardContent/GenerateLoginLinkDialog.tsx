import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
  Tooltip,
  Paper,
} from "@mui/material";
import {
  Close,
  ContentCopy,
  Check,
  WhatsApp,
  Visibility,
  VisibilityOff,
  Link as LinkIcon,
  Key,
  Refresh,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { useGenerateLoginLinkMutation } from "../../api/Auth";

interface GenerateLoginLinkDialogProps {
  open: boolean;
  onClose: () => void;
}

const GenerateLoginLinkDialog: React.FC<GenerateLoginLinkDialogProps> = ({
  open,
  onClose,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [targetUser, setTargetUser] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const { mutate: generateLink, isPending } = useGenerateLoginLinkMutation();

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setUsername("");
      setPassword("");
      setGeneratedLink(null);
      setTargetUser(null);
      setCopied(false);
      setShowPassword(false);
    }, 200);
  };

  const handleReset = () => {
    setUsername("");
    setPassword("");
    setGeneratedLink(null);
    setTargetUser(null);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error("Please enter the user's username or registration number");
      return;
    }
    if (!password) {
      toast.error("Please enter the user's password");
      return;
    }

    generateLink(
      { username: username.trim(), password },
      {
        onSuccess: (res: any) => {
          if (res?.loginUrl) {
            setGeneratedLink(res.loginUrl);
            setTargetUser(res.user || null);
          }
        },
      }
    );
  };

  const handleCopy = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    toast.success("Login link copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    if (!generatedLink) return;
    const userName = targetUser?.first_name || targetUser?.username || "Member";
    const text = encodeURIComponent(
      `Hello ${userName}!\n\nHere is your direct 1-click login link for Shree Ganda Matrimony:\n👉 ${generatedLink}\n\nSimply click the link above to log in automatically without typing your password.\n\n⚠️ Note: This link is valid for 15 days and works for a single login for your account security.`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
          p: 0,
          boxShadow: "0 16px 48px rgba(120, 53, 15, 0.2)",
          border: "1px solid rgba(197, 160, 89, 0.3)",
        },
      }}
    >
      {/* Clean Compact Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          px: 3,
          py: 2,
          borderBottom: "1px solid #e2e8f0",
          backgroundColor: "#FFFDF9",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "10px",
              background: "linear-gradient(135deg, #78350F 0%, #991B1B 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#C5A059",
              flexShrink: 0,
            }}
          >
            <Key fontSize="small" />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#78350F", lineHeight: 1.2 }}>
              Generate Direct Login Link
            </Typography>
            <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 0.2 }}>
              Assisted 1-click login for users who struggle to log in
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={handleClose} size="small" sx={{ color: "#94a3b8", "&:hover": { color: "#334155" } }}>
          <Close fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ px: 3, py: 2.5, m: 0 }}>
        {!generatedLink ? (
          <form onSubmit={handleSubmit} id="generate-link-form">
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155", mb: 0.8 }}>
                  User's Username, Email, or Registration No. *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. S0123 or user's email / mobile"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isPending}
                  autoFocus
                  sx={{
                    "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                      borderColor: "#78350F",
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155", mb: 0.8 }}>
                  User's Password *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter the user's password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isPending}
                  sx={{
                    "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                      borderColor: "#78350F",
                    },
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                          sx={{ color: "#64748b" }}
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Box>
          </form>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Alert
              severity="success"
              sx={{
                borderRadius: "10px",
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            >
              Login link generated for{" "}
              <strong>
                {targetUser?.first_name || targetUser?.username || "the user"}{" "}
                {targetUser?.registration_no ? `(${targetUser.registration_no})` : ""}
              </strong>
              !
            </Alert>

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                backgroundColor: "#FDFBF7",
                borderColor: "rgba(197, 160, 89, 0.4)",
                borderRadius: "12px",
              }}
            >
              <Typography variant="caption" sx={{ color: "#78350F", fontWeight: 700 }}>
                ONE-TIME LOGIN LINK (Valid for 15 days):
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "monospace",
                  fontWeight: 600,
                  color: "#0f172a",
                  wordBreak: "break-all",
                  mt: 0.8,
                  backgroundColor: "#ffffff",
                  p: 1.5,
                  borderRadius: "8px",
                  border: "1px dashed #C5A059",
                }}
              >
                {generatedLink}
              </Typography>

              <Box sx={{ display: "flex", gap: 1.5, mt: 2, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleCopy}
                  startIcon={copied ? <Check /> : <ContentCopy />}
                  sx={{
                    backgroundColor: copied ? "#16a34a" : "#78350F",
                    color: "#fff",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: "8px",
                    px: 2,
                    "&:hover": {
                      backgroundColor: copied ? "#15803d" : "#5b2609",
                    },
                  }}
                >
                  {copied ? "Copied!" : "Copy Link"}
                </Button>

                <Button
                  variant="outlined"
                  size="small"
                  color="success"
                  onClick={handleShareWhatsApp}
                  startIcon={<WhatsApp />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: "8px",
                    px: 2,
                  }}
                >
                  Share on WhatsApp
                </Button>

                <Button
                  variant="text"
                  size="small"
                  onClick={() => window.open(generatedLink, "_blank")}
                  startIcon={<LinkIcon />}
                  sx={{
                    color: "#78350F",
                    textTransform: "none",
                    fontWeight: 500,
                  }}
                >
                  Test Link
                </Button>
              </Box>
            </Paper>

            <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
              ℹ️ Once the user opens this link, they will be logged into their dashboard automatically and their session will remain active for 15 days in their browser.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: "1px solid #e2e8f0", backgroundColor: "#FDFBF7" }}>
        {!generatedLink ? (
          <>
            <Button onClick={handleClose} sx={{ color: "#64748b", textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="generate-link-form"
              variant="contained"
              disabled={isPending}
              startIcon={isPending ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : <Key />}
              sx={{
                background: "linear-gradient(135deg, #78350F 0%, #991B1B 100%)",
                color: "#fff",
                fontWeight: 600,
                textTransform: "none",
                borderRadius: "8px",
                px: 2.5,
                boxShadow: "0 3px 10px rgba(120, 53, 15, 0.25)",
                "&:hover": { background: "linear-gradient(135deg, #5b2609 0%, #78350F 100%)" },
              }}
            >
              {isPending ? "Generating..." : "Generate Link"}
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={handleReset}
              startIcon={<Refresh />}
              sx={{ color: "#78350F", textTransform: "none", mr: "auto" }}
            >
              Generate Another
            </Button>
            <Button
              onClick={handleClose}
              variant="contained"
              sx={{
                backgroundColor: "#78350F",
                color: "#fff",
                textTransform: "none",
                borderRadius: "8px",
                px: 2.5,
                "&:hover": { backgroundColor: "#5b2609" },
              }}
            >
              Done
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default GenerateLoginLinkDialog;
