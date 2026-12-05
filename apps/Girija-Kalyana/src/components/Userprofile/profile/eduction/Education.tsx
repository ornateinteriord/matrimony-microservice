import React, { useState, useEffect } from "react";
import {
  Box,
  Stack,
  Typography,
  Button,
  CircularProgress,
  useMediaQuery,
  useTheme
} from "@mui/material";
import {
  useGetMemberDetails,
  useUpdateProfile
} from "../../../api/User";
import TokenService from "../../../token/tokenService";
import { toast } from "../../../../utils/toast";
import rawJsonData from "../eduction/jsondata/data.json";
import { LoadingComponent } from "../../../../App";
import CustomAutocomplete from "../../../Autocomplete/CustomAutocomplete";
import { TextField } from "@mui/material";
import {
  STANDARD_COUNTRY_OPTIONS,
  canonicalizeEntityDisplay,
} from "../../../../utils/entityNormalizer";

const jsonData: any = (rawJsonData as any[]).reduce((acc: any, curr: any) => ({ ...acc, ...curr }), {});

const Education = ({ render }: any) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const registerNo = TokenService.getRegistrationNo();

  const [formData, setFormData] = useState({
    educational_qualification: "",
    occupation: "",
    income_per_month: "",
    occupation_country: "",
    work_city: "",
    work_state: "",
  });

  // Initialize suggestions state
  const [educationSuggestions, setEducationSuggestions] = useState(jsonData.qualificationValues || []);
  const [occupationSuggestions, setOccupationSuggestions] = useState(jsonData.occupationValues || []);
  const [incomeSuggestions, setIncomeSuggestions] = useState(jsonData.incomeValues || []);
  const [countrySuggestions] = useState(
    Array.from(
      new Set([
        ...STANDARD_COUNTRY_OPTIONS.filter((c) => c !== "Any"),
        ...(jsonData.countries || []),
      ])
    )
  );

  const {
    data: userProfile,
    isLoading,
    isError,
    error
  } = useGetMemberDetails(registerNo);

  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();

  useEffect(() => {
    if (isError) {
      toast.error(error.message);
    }
  }, [isError, error]);

  useEffect(() => {
    if (userProfile) {
      setFormData({ ...userProfile });
    }
  }, [userProfile]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    updateProfile(formData, {
      onSuccess: () => render?.(),
    });
  };

  const handleClear = () => {
    if (userProfile) {
      setFormData({
        ...userProfile,
      });
    }
  };

  return (
    <Box
      sx={{
        borderRadius: "8px",
        width: { xs: "100%", sm: "90%", md: "85%", lg: "100%" },
        p: { xs: 0, sm: 3, md: 2 },
        boxSizing: 'border-box',
         mt:{xs:2},
    
      }}
    >
      <Stack spacing={3} mt={1}>
        <form>
          <Stack spacing={3}>
            <Stack
              direction= {isMobile ? "column" : "row"}
              spacing={3}
              alignItems={isMobile ? "center" : "flex-start"}
            >
              {/* Column 1 */}
              <Box sx={{ width: '100%' }}>
                <CustomAutocomplete
                  options={educationSuggestions}
                  FullWidth
                  label="Qualification"
                  name="educational_qualification"
                  value={formData.educational_qualification}
                  onChange={(e) => handleChange("educational_qualification", e.target.value)}
                  sx={{ 
                    mb:isMobile ? 2 : 4 }}
                />

                <CustomAutocomplete
                  options={occupationSuggestions}
                  label="Occupation"
                  name="occupation"
                  value={formData.occupation}
                  onChange={(e) => handleChange("occupation", e.target.value)}
                 FullWidth
                    sx={{ 
                    mb:isMobile ? 0 : 3}}
                />
              </Box>

              {/* Column 2 */}
              <Box sx={{ width: '100%' }}>
                <CustomAutocomplete
                  options={incomeSuggestions}
                  label="Income Per Month"
                  name="income_per_month"
                  FullWidth
                  value={formData.income_per_month}
                  onChange={(e) => handleChange("income_per_month", e.target.value)}
                 sx={{ 
                    mb:isMobile ? 2 : 4 }}
                />

                <CustomAutocomplete
                  options={countrySuggestions}
                  label="Work Country"
                  name="occupation_country"
                  value={canonicalizeEntityDisplay(formData.occupation_country, "country")}
                  onChange={(e) => handleChange("occupation_country", e.target.value)}
                  FullWidth
                  mb={3}
                />

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 2 }}>
                  <TextField
                    label="Work City"
                    name="work_city"
                    value={formData.work_city || ""}
                    onChange={(e) => handleChange("work_city", e.target.value)}
                    placeholder="e.g. Bengaluru"
                    fullWidth
                  />
                  <TextField
                    label="Work State"
                    name="work_state"
                    value={formData.work_state || ""}
                    onChange={(e) => handleChange("work_state", e.target.value)}
                    placeholder="e.g. Karnataka"
                    fullWidth
                  />
                </Stack>
              </Box>
            </Stack>

            {/* Buttons */}
            <Box
              sx={{
                display: "flex",
                gap: "10px",
                flexDirection:"row" ,
                alignItems: "center",
                justifyContent: "end",
                width: '100%'
              }}
            >
              <Button
                onClick={handleClear}
                variant="outlined"
                sx={{
                  color: "#1A1625",
                  border:'1px solid #EAE2D6',
                  backgroundColor: "#fff",
                  textTransform: "none",
                  borderRadius: "10px",
                  "&:hover": { backgroundColor: "#FFFDF9", borderColor: "#881337" },
                  width: isMobile ? '100%' : '130px'
                }}
              >
                Reset
              </Button>
              <Button
                onClick={handleSave}
                variant="contained"
                disabled={isUpdating}
                sx={{
                  backgroundColor: "#881337",
                  textTransform: "none",
                  borderRadius: "10px",
                  "&:hover": { backgroundColor: "#9F1239" },
                  width: isMobile ? '100%' : '130px'
                }}
              >
                {isUpdating ? <CircularProgress size={24} /> : "Save"}
              </Button>
            </Box>
          </Stack>
        </form>
      </Stack>
      {isLoading && <LoadingComponent />}
    </Box>
  );
};

export default Education;