import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import rawJsonData from "../profile/eduction/jsondata/data.json";
import { toast } from "../../../utils/toast";
import { useNavigate } from "react-router-dom";
import TokenService from "../../token/tokenService";
import { useGetMemberDetails, useUpdateProfile } from "../../api/User";
import { computeProfileCompletion } from "../../../utils/profileCompletion";
import { LoadingComponent } from "../../../App";
import { PatrikaCornerOrnament, PatrikaDivider } from "../../common/SangamGraphics";
import { SANGAM_TOKENS } from "../../../theme/theme";

const getOptions = (key: string) =>
  (rawJsonData as any[]).find((item) => item[key])?.[key] || [];

const casteOptions = getOptions("casteValues");
const qualificationOptions = getOptions("qualificationValues");
const heightOptions = getOptions("heightValues");
const maritalOptions = getOptions("marritalStatus");
const sunsignOptions = getOptions("sunsignStatus");
const bloodgroupOptions = getOptions("bloodGroupStatus");
const countryOptions = getOptions("countries");
const ageOptions = getOptions("minAge");

const REQUIRED_FIELDS = [
  { name: "height", label: "Height", type: "select", options: heightOptions },
  { name: "pincode", label: "Pincode", type: "text" },
  { name: "gotra", label: "Gotra", type: "text" },
  { name: "rashi", label: "Rashi", type: "text" },
  { name: "nakshatra", label: "Nakshatra", type: "text" },
  { name: "subcaste", label: "Subcaste", type: "text" },
  { name: "bloodgroup", label: "Blood Group", type: "select", options: bloodgroupOptions },
  {
    name: "skin_type",
    label: "Skin Type",
    type: "select",
    options: ["Fair", "Very Fair", "Wheatish", "Dark"],
  },
  {
    name: "body_type",
    label: "Body Type",
    type: "select",
    options: ["Slim", "Average", "Athletic", "Heavy"],
  },
  {
    name: "diet",
    label: "Diet",
    type: "select",
    options: ["Veg", "Non-Veg", "Occasionally Non-Veg", "Eggetarian", "Jain"],
  },
  { name: "drink", label: "Drink", type: "select", options: ["No", "Yes", "Occasionally"] },
  { name: "smoke", label: "Smoke", type: "select", options: ["No", "Yes", "Occasionally"] },
  { name: "sunsign", label: "Sun Sign", type: "select", options: sunsignOptions },
  { name: "brother_younger_unmarried", label: "Younger Brother (Unmarried)", type: "number" },
  { name: "brother_younger_married", label: "Younger Brother (Married)", type: "number" },
  { name: "brother_elder_unmarried", label: "Elder Brother (Unmarried)", type: "number" },
  { name: "brother_elder_married", label: "Elder Brother (Married)", type: "number" },
  { name: "sister_younger_unmarried", label: "Younger Sister (Unmarried)", type: "number" },
  { name: "sister_younger_married", label: "Younger Sister (Married)", type: "number" },
  { name: "sister_elder_unmarried", label: "Elder Sister (Unmarried)", type: "number" },
  { name: "sister_elder_married", label: "Elder Sister (Married)", type: "number" },
  { name: "from_age_preference", label: "From Age Preference", type: "select", options: ageOptions },
  { name: "to_age_preference", label: "To Age Preference", type: "select", options: ageOptions },
  {
    name: "from_height_preference",
    label: "From Height Preference",
    type: "select",
    options: heightOptions,
  },
  {
    name: "to_height_preference",
    label: "To Height Preference",
    type: "select",
    options: heightOptions,
  },
  {
    name: "education_preference",
    label: "Education Preference",
    type: "select",
    options: qualificationOptions,
  },
  { name: "caste_preference", label: "Caste Preference", type: "select", options: casteOptions },
  {
    name: "maritalstatus_preference",
    label: "Marital Status Preference",
    type: "select",
    options: maritalOptions,
  },
  {
    name: "occupation_country_preference",
    label: "Occupation Country Preference",
    type: "select",
    options: countryOptions,
  },
  {
    name: "contactinfo",
    label: "Alternative Contact Info",
    type: "text",
    multiline: true,
    rows: 2,
  },
  { name: "any_other_info", label: "Any Other Info", type: "text", multiline: true, rows: 3 },
];

const CompleteProfile = () => {
  const navigate = useNavigate();
  const registerNo = TokenService.getRegistrationNo();
  const role = TokenService.getRole()?.toString().toLowerCase();

  const { data: userProfile, isLoading, isError, error } = useGetMemberDetails(registerNo);
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();

  const [formData, setFormData] = useState<any>({});
  const [missingFields, setMissingFields] = useState<any[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [errorFields, setErrorFields] = useState<string[]>([]);
  const hasInitializedRef = useRef(false);
  const FIELDS_PER_STEP = 6;

  useEffect(() => {
    if (isError && error) toast.error((error as any).message);
  }, [isError, error]);

  const navigateToDashboard = () => {
    if (role === "promoter") {
      navigate("/PromotAdmin");
    } else if (role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/user/userDashboard");
    }
  };

  useEffect(() => {
    if (userProfile) {
      if (userProfile.otherInfo === "Complete" || userProfile.otherInfo === "Completed") {
        navigateToDashboard();
      } else if (!hasInitializedRef.current) {
        hasInitializedRef.current = true;
        const missing = REQUIRED_FIELDS.filter(
          (field) =>
            userProfile[field.name] === undefined ||
            userProfile[field.name] === null ||
            String(userProfile[field.name]).trim() === ""
        );
        setMissingFields(missing);
        setFormData({
          ...userProfile,
          date_of_birth: userProfile.date_of_birth?.split("T")[0] || "",
        });
      }
    }
  }, [userProfile]);

  const completion = useMemo(() => computeProfileCompletion(formData), [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const totalSteps = Math.max(1, Math.ceil(missingFields.length / FIELDS_PER_STEP));
  const currentFields = missingFields.slice(
    currentStep * FIELDS_PER_STEP,
    (currentStep + 1) * FIELDS_PER_STEP
  );

  const validateCurrentFields = () => {
    const stillMissing = currentFields.filter(
      (f) =>
        formData[f.name] === undefined ||
        formData[f.name] === null ||
        String(formData[f.name]).trim() === ""
    );
    if (stillMissing.length > 0) {
      setErrorFields(stillMissing.map((f) => f.name));
      toast.error(`Please fill out: ${stillMissing.map((f) => f.label).join(", ")}`);
      return false;
    }
    setErrorFields([]);
    return true;
  };

  const handleNext = () => {
    if (validateCurrentFields()) {
      updateProfile(
        {
          ...formData,
          otherInfo: "Processing",
        },
        {
          onError: () => {
            // Allow advancing locally even if background progress save fails
          },
        }
      );
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleSave = () => {
    if (!validateCurrentFields()) return;

    const submissionData = {
      ...formData,
      otherInfo: "Complete",
    };

    updateProfile(submissionData, {
      onSuccess: () => {
        toast.success("Profile completed successfully!");
        navigateToDashboard();
      },
      onError: (err: any) => {
        toast.error(err?.message || "Failed to update profile");
      },
    });
  };

  if (isLoading) return <LoadingComponent />;

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: SANGAM_TOKENS.parchment,
        p: { xs: 1.5, sm: 3 },
        py: { xs: "calc(16px + env(safe-area-inset-top, 0px))", sm: 4 },
        pb: { xs: "calc(20px + env(safe-area-inset-bottom, 0px))", sm: 4 },
      }}
    >
      <Paper
        elevation={0} 
        sx={{
          position: "relative",
          overflow: "hidden",
          width: "100%",
          maxWidth: 740,
          p: { xs: 2.25, sm: 4 },
          borderRadius: "18px",
          backgroundColor: SANGAM_TOKENS.card,
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          boxShadow: "0 12px 32px rgba(11, 25, 44, 0.08)",
        }}
      >
        <PatrikaCornerOrnament position="top-left" size={48} opacity={0.5} />
        <PatrikaCornerOrnament position="top-right" size={48} opacity={0.5} />
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Chip
            label={`PROFILE STRENGTH: ${completion.percentage}%`}
            size="small"
            className="ss-tabular"
            sx={{
              backgroundColor: SANGAM_TOKENS.champagneSoft,
              color: SANGAM_TOKENS.champagneText,
              fontWeight: 800,
              fontSize: "0.72rem",
              mb: 1,
            }}
          />
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: { xs: "1.6rem", sm: "2.1rem" },
              color: SANGAM_TOKENS.inkPrimary,
              mb: 0.75,
            }}
          >
            Complete Your Bio-Data
          </Typography>
          <PatrikaDivider maxWidth={180} />
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
            <Chip
              size="small"
              label={`Status: ${
                userProfile?.otherInfo === "Processing"
                  ? "Processing"
                  : userProfile?.otherInfo === "Complete" || userProfile?.otherInfo === "Completed"
                  ? "Complete"
                  : "Pending"
              }`}
              sx={{
                fontWeight: 700,
                fontSize: "0.75rem",
                backgroundColor:
                  userProfile?.otherInfo === "Processing"
                    ? "rgba(2, 132, 199, 0.12)"
                    : "rgba(217, 119, 6, 0.12)",
                color:
                  userProfile?.otherInfo === "Processing" ? "#0369a1" : "#b45309",
              }}
            />
          </Box>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.92rem" }}>
            Provide your remaining personal, family, and partner preference details to unlock discovery.
          </Typography>

          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
              <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: SANGAM_TOKENS.midnightInk }}>
                Step {currentStep + 1} of {totalSteps}
              </Typography>
              <Typography className="ss-tabular" sx={{ fontSize: "0.78rem", fontWeight: 700, color: SANGAM_TOKENS.sindoorRose }}>
                {completion.percentage}% Complete
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={completion.percentage}
              sx={{
                height: 8,
                borderRadius: 8,
                backgroundColor: SANGAM_TOKENS.sandSoft,
                "& .MuiLinearProgress-bar": {
                  borderRadius: 8,
                  background: `linear-gradient(90deg, ${SANGAM_TOKENS.midnightInk} 0%, ${SANGAM_TOKENS.champagneGold} 100%)`,
                },
              }}
            />
          </Box>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
            mb: 3,
          }}
        >
          {currentFields.map((field) => (
            <Box
              key={field.name}
              sx={{
                gridColumn: field.multiline ? { xs: "span 1", sm: "span 2" } : "auto",
              }}
            >
              <TextField
                select={field.type === "select"}
                fullWidth
                label={field.label}
                name={field.name}
                type={field.type !== "select" ? field.type : undefined}
                multiline={field.multiline}
                rows={field.rows}
                value={formData[field.name] ?? ""}
                onChange={(e: any) => {
                  handleChange(e);
                  if (errorFields.includes(field.name)) {
                    setErrorFields((prev) => prev.filter((f) => f !== field.name));
                  }
                }}
                required
                error={errorFields.includes(field.name)}
              >
                {field.type === "select" &&
                  field.options?.map((opt: any, i: number) => (
                    <MenuItem key={i} value={opt}>
                      {opt}
                    </MenuItem>
                  ))}
              </TextField>
            </Box>
          ))}
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="space-between">
          {currentStep > 0 && (
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={isUpdating}
              sx={{
                minHeight: 46,
                px: 3,
                borderRadius: "10px",
                borderColor: SANGAM_TOKENS.sandBorder,
                color: SANGAM_TOKENS.inkPrimary,
                fontWeight: 600,
              }}
            >
              Back
            </Button>
          )}

          {currentStep < totalSteps - 1 ? (
            <Button
              variant="contained"
              onClick={handleNext}
              fullWidth={currentStep === 0}
              sx={{
                minHeight: 46,
                px: 4,
                borderRadius: "10px",
                backgroundColor: SANGAM_TOKENS.midnightInk,
                fontWeight: 700,
                "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
              }}
            >
              Next Step
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={isUpdating}
              fullWidth={currentStep === 0}
              sx={{
                minHeight: 46,
                px: 4,
                borderRadius: "10px",
                backgroundColor: SANGAM_TOKENS.sindoorRose,
                fontWeight: 700,
                "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
              }}
            >
              {isUpdating ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Complete Profile & Continue"
              )}
            </Button>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};

export default CompleteProfile;
