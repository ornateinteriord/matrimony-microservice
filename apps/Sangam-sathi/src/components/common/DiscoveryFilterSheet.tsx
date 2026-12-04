import React from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  MenuItem,
  Slider,
  Switch,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Close as CloseIcon, RestartAlt, Tune } from "@mui/icons-material";
import useStore, { countActiveDiscoveryFilters, DEFAULT_DISCOVERY_FILTERS } from "../../store";
import { useBackDismiss } from "../../hooks/usePlatformShell";
import { SANGAM_TOKENS } from "../../theme/theme";
import rawJsonData from "../Userprofile/profile/eduction/jsondata/data.json";
import { STANDARD_COUNTRY_OPTIONS } from "../../utils/entityNormalizer";

const jsonLookup: any = (rawJsonData as any[]).reduce(
  (acc: any, curr: any) => ({ ...acc, ...curr }),
  {}
);

interface DiscoveryFilterSheetProps {
  open: boolean;
  onClose: () => void;
  totalMatching?: number;
}

const DIET_OPTIONS = ["", "Veg", "Eggetarian", "Jain", "Non-Veg"];

const DiscoveryFilterSheet: React.FC<DiscoveryFilterSheetProps> = ({
  open,
  onClose,
  totalMatching,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const discoveryFilters = useStore((s) => s.discoveryFilters);
  const setDiscoveryFilters = useStore((s) => s.setDiscoveryFilters);
  const resetDiscoveryFilters = useStore((s) => s.resetDiscoveryFilters);

  useBackDismiss(open, onClose);

  const activeCount = countActiveDiscoveryFilters(discoveryFilters);
  const ageRange: [number, number] = [
    discoveryFilters.ageMin ?? 18,
    discoveryFilters.ageMax ?? 55,
  ];
  const heightRange: [number, number] = [
    discoveryFilters.heightMin ?? 140,
    discoveryFilters.heightMax ?? 205,
  ];

  const maritalOptions: string[] = jsonLookup.marritalStatus || [
    "Unmarried",
    "Divorcee without children",
    "Widow without children",
  ];

  const qualificationOptions: string[] = (jsonLookup.qualificationValues || []).filter(
    (q: string) => q !== "Select Qualification"
  );

  const body = (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        pb: { xs: "calc(20px + env(safe-area-inset-bottom, 0px))", sm: 3 },
        backgroundColor: SANGAM_TOKENS.parchment,
      }}
    >
      {isMobile && (
        <Box sx={{ display: "flex", justifyContent: "center", mb: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 5,
              borderRadius: "10px",
              backgroundColor: "#CFC6B8",
            }}
          />
        </Box>
      )}

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Tune sx={{ color: SANGAM_TOKENS.midnightInk }} />
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
            }}
          >
            Refine Matches
          </Typography>
          {activeCount > 0 && (
            <Chip
              label={`${activeCount} active`}
              size="small"
              sx={{
                backgroundColor: SANGAM_TOKENS.sindoorTint,
                color: SANGAM_TOKENS.sindoorRose,
                fontWeight: 700,
                fontSize: "0.72rem",
              }}
            />
          )}
        </Box>

        <IconButton onClick={onClose} aria-label="Close filters">
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
        {/* Quick Toggles */}
        <Box
          sx={{
            p: 1.5,
            borderRadius: "12px",
            backgroundColor: SANGAM_TOKENS.card,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
          }}
        >
          <FormControlLabel
            control={
              <Switch
                checked={discoveryFilters.verifiedOnly}
                onChange={(e) => setDiscoveryFilters({ verifiedOnly: e.target.checked })}
                color="success"
              />
            }
            label={
              <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
                Photo-Verified Profiles Only
              </Typography>
            }
          />
          <FormControlLabel
            control={
              <Switch
                checked={discoveryFilters.shortlistedOnly}
                onChange={(e) => setDiscoveryFilters({ shortlistedOnly: e.target.checked })}
                color="secondary"
              />
            }
            label={
              <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
                Shortlisted Profiles Only
              </Typography>
            }
          />
        </Box>

        {/* Age Range */}
        <Box
          sx={{
            p: 1.75,
            borderRadius: "12px",
            backgroundColor: SANGAM_TOKENS.card,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "0.86rem" }}>Age Range</Typography>
            <Typography className="ss-tabular" sx={{ fontWeight: 700, fontSize: "0.85rem", color: SANGAM_TOKENS.sindoorRose }}>
              {ageRange[0]} – {ageRange[1]} yrs
            </Typography>
          </Box>
          <Slider
            value={ageRange}
            min={18}
            max={60}
            valueLabelDisplay="auto"
            onChange={(_, val) => {
              const [min, max] = val as number[];
              setDiscoveryFilters({
                ageMin: min === 18 ? null : min,
                ageMax: max === 55 ? null : max,
              });
            }}
            sx={{ color: SANGAM_TOKENS.midnightInk }}
          />
        </Box>

        {/* Height Range */}
        <Box
          sx={{
            p: 1.75,
            borderRadius: "12px",
            backgroundColor: SANGAM_TOKENS.card,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "0.86rem" }}>Height Range (cm)</Typography>
            <Typography className="ss-tabular" sx={{ fontWeight: 700, fontSize: "0.85rem", color: SANGAM_TOKENS.sindoorRose }}>
              {heightRange[0]} cm – {heightRange[1]} cm
            </Typography>
          </Box>
          <Slider
            value={heightRange}
            min={135}
            max={215}
            valueLabelDisplay="auto"
            onChange={(_, val) => {
              const [min, max] = val as number[];
              setDiscoveryFilters({
                heightMin: min === 140 ? null : min,
                heightMax: max === 205 ? null : max,
              });
            }}
            sx={{ color: SANGAM_TOKENS.midnightInk }}
          />
        </Box>

        {/* Native & Work Locations */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
          <TextField
            label="Native Place (City / State / Country)"
            size="small"
            placeholder="e.g. Hubballi, Karnataka, India"
            value={discoveryFilters.nativeLocation}
            onChange={(e) => setDiscoveryFilters({ nativeLocation: e.target.value })}
            fullWidth
          />
          <TextField
            label="Work Place (City / State)"
            size="small"
            placeholder="e.g. Bengaluru, Hyderabad"
            value={discoveryFilters.workLocation}
            onChange={(e) => setDiscoveryFilters({ workLocation: e.target.value })}
            fullWidth
          />
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
          <TextField
            select
            label="Work Country"
            size="small"
            value={discoveryFilters.workCountry}
            onChange={(e) => setDiscoveryFilters({ workCountry: e.target.value })}
            fullWidth
          >
            <MenuItem value="">Any Country</MenuItem>
            {STANDARD_COUNTRY_OPTIONS.filter((c) => c !== "Any").map((countryOpt) => (
              <MenuItem key={countryOpt} value={countryOpt}>
                {countryOpt}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Caste / Subcaste"
            size="small"
            placeholder="e.g. Smartha, Madhwa, Iyengar"
            value={discoveryFilters.caste}
            onChange={(e) => setDiscoveryFilters({ caste: e.target.value })}
            fullWidth
          />
        </Box>

        {/* Education + Marital */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
          <TextField
            select
            label="Education"
            size="small"
            value={discoveryFilters.education}
            onChange={(e) => setDiscoveryFilters({ education: e.target.value })}
            fullWidth
          >
            <MenuItem value="">Any Education</MenuItem>
            {qualificationOptions.slice(0, 24).map((q) => (
              <MenuItem key={q} value={q}>
                {q}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Marital Status"
            size="small"
            value={discoveryFilters.maritalStatus}
            onChange={(e) => setDiscoveryFilters({ maritalStatus: e.target.value })}
            fullWidth
          >
            <MenuItem value="">Any Status</MenuItem>
            {maritalOptions.map((m) => (
              <MenuItem key={m} value={m}>
                {m}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {/* Diet Chips */}
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: "0.84rem", mb: 1, color: SANGAM_TOKENS.inkMuted }}>
            Dietary Preference
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {DIET_OPTIONS.map((dietVal) => {
              const selected = discoveryFilters.diet === dietVal;
              return (
                <Chip
                  key={dietVal || "any"}
                  label={dietVal || "Any"}
                  clickable
                  onClick={() => setDiscoveryFilters({ diet: dietVal })}
                  sx={{
                    backgroundColor: selected ? SANGAM_TOKENS.midnightInk : SANGAM_TOKENS.card,
                    color: selected ? "#FFFFFF" : SANGAM_TOKENS.inkPrimary,
                    border: `1px solid ${selected ? SANGAM_TOKENS.midnightInk : SANGAM_TOKENS.sandBorder}`,
                    fontWeight: 600,
                  }}
                />
              );
            })}
          </Box>
        </Box>
      </Box>

      <Divider sx={{ my: 2.5, borderColor: SANGAM_TOKENS.sandBorder }} />

      <Box sx={{ display: "flex", gap: 1.5 }}>
        <Button
          variant="outlined"
          startIcon={<RestartAlt />}
          onClick={() => resetDiscoveryFilters()}
          disabled={
            JSON.stringify(discoveryFilters) === JSON.stringify(DEFAULT_DISCOVERY_FILTERS)
          }
          sx={{
            flex: 1,
            minHeight: 46,
            borderColor: SANGAM_TOKENS.sandBorder,
            color: SANGAM_TOKENS.inkPrimary,
          }}
        >
          Reset
        </Button>
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            flex: 1.6,
            minHeight: 46,
            backgroundColor: SANGAM_TOKENS.midnightInk,
            "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
          }}
        >
          {typeof totalMatching === "number"
            ? `Show ${totalMatching} Matches`
            : "Apply Filters"}
        </Button>
      </Box>
    </Box>
  );

  return isMobile ? (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      ModalProps={{ disableScrollLock: true }}
      sx={{ zIndex: (theme) => theme.zIndex.modal }}
      PaperProps={{
        sx: {
          borderTopLeftRadius: "20px",
          borderTopRightRadius: "20px",
          maxHeight: "88dvh",
          backgroundColor: SANGAM_TOKENS.parchment,
          overflowY: "auto",
        },
      }}
    >
      {body}
    </Drawer>
  ) : (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          backgroundColor: SANGAM_TOKENS.parchment,
        },
      }}
    >
      <DialogContent sx={{ p: 0 }}>{body}</DialogContent>
    </Dialog>
  );
};

export default DiscoveryFilterSheet;
