import { Typography, Box } from "@mui/material";

const PageTitle = ({
  title,
  subtitle,
  align = "left",
  size = "medium",
}: {
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  size?: "small" | "medium" | "large";
}) => {
  const fontSize = {
    small: { xs: "1.2rem", sm: "1.4rem" },
    medium: { xs: "1.45rem", sm: "1.85rem" },
    large: { xs: "1.75rem", sm: "2.35rem" },
  };

  return (
    <Box sx={{ textAlign: align, mb: 3 }}>
      <Typography
        variant="h4"
        sx={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 700,
          color: "#722F43",
          fontSize: fontSize[size],
          lineHeight: 1.25,
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          variant="body2"
          sx={{
            color: "#77716E",
            mt: 0.6,
            fontSize: { xs: "0.88rem", sm: "0.96rem" },
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
  );
};

export default PageTitle;
