import { useState } from "react";
import {
  AccountCircle,
  Chat,
  Menu,
  MenuOpen,
  Close,
} from "@mui/icons-material";
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import XvagoLogo from './assets/Vago.png';

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
  justifyContent: "space-between",
  minHeight: 64,
}));

const Logo = styled("div")(({ theme }) => ({
  fontSize: "1.5rem",
  fontWeight: "bold",
  color: "#2C3E50", // Primary color
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  fontFamily: "Montserrat, sans-serif",
  letterSpacing: "-0.02em", // Tight tracking
  display: "flex",
  alignItems: "center",
  gap: "2px",
  "&::after": {
    content: '"▼"',
    fontSize: "0.6em",
    color: "#00C9A7", // Accent color
    transform: "rotate(45deg)",
    display: "inline-block",
    marginTop: "2px",
  },
}));

const NavButton = styled(Button)(({ theme }) => ({
  justifyContent: "flex-start",
  minWidth: 0,
  textTransform: "none",
  padding: theme.spacing(1, 1.5),
  margin: theme.spacing(0.5, 0),
  "& .MuiButton-startIcon": {
    margin: 0,
    marginRight: theme.spacing(1.5),
  },
}));

const DrawerContent = ({
  isExpanded,
  toggleSidebar,
  onItemClick,
}: {
  isExpanded: boolean;
  toggleSidebar: () => void;
  onItemClick?: () => void;
}) => {
  const theme = useTheme();

  return (
    <>
      <DrawerHeader>
        {isExpanded ? (
          <>
            <img
              src="/assets/cover.png"
              alt="Xvago Logo"
              style={{ width: "120px" }}
            />
            <Tooltip title="Collapse menu" placement="right">
              <IconButton onClick={toggleSidebar}>
                <MenuOpen />
              </IconButton>
            </Tooltip>
          </>
        ) : (
          <Tooltip title="Expand menu" placement="right">
            <IconButton
              onClick={toggleSidebar}
              sx={{
                margin: "0 auto",
                color: theme.palette.text.secondary,
              }}
            >
              <Menu />
            </IconButton>
          </Tooltip>
        )}
      </DrawerHeader>

      <Divider />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          padding: theme.spacing(2),
          gap: theme.spacing(2),
        }}
      >
        {isExpanded ? (
          <NavButton
            variant="outlined"
            startIcon={<Chat />}
            onClick={() => {
              console.log("Clear chat");
              onItemClick?.();
            }}
            fullWidth
          >
            Clear Chat
          </NavButton>
        ) : (
          <Tooltip title="Clear Chat" placement="right">
            <IconButton
              onClick={() => {
                console.log("Clear chat");
                onItemClick?.();
              }}
              sx={{
                alignSelf: "center",
                color: theme.palette.text.secondary,
              }}
            >
              <Chat />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Box sx={{ padding: theme.spacing(2) }}>
        {isExpanded ? (
          <NavButton
            startIcon={<AccountCircle />}
            onClick={() => {
              console.log("My Profile");
              onItemClick?.();
            }}
            fullWidth
          >
            My Profile
          </NavButton>
        ) : (
          <Tooltip title="My Profile" placement="right">
            <IconButton
              onClick={() => {
                console.log("My Profile");
                onItemClick?.();
              }}
              sx={{
                alignSelf: "center",
                color: theme.palette.text.secondary,
              }}
            >
              <AccountCircle />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </>
  );
};

export const ResponsiveSidebar = ({
  isExpanded,
  setIsExpanded,
}: {
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Drawer content with responsive behavior
  const drawerContent = (
    <DrawerContent
      isExpanded={isMobile ? true : isExpanded}
      toggleSidebar={isMobile ? handleDrawerToggle : toggleSidebar}
      onItemClick={isMobile ? handleDrawerToggle : undefined}
    />
  );

  return (
    <>
      {/* Mobile App Bar */}
      {isMobile && (
        <AppBar
          position="fixed"
          sx={{
            display: {
              xs: "block",
              sm: "none",
              backgroundColor: theme.palette.background.default,
              boxShadow: "none",
            },
            zIndex: theme.zIndex.drawer + 1,
          }}
        >
          <Toolbar>
            <IconButton
              color="primary"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <Menu />
            </IconButton>
            {/* <Typography variant="h6" noWrap component="div">
              Xvago
            </Typography> */}
          </Toolbar>
        </AppBar>
      )}

      {/* Desktop Permanent Drawer */}
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: "none", sm: "block" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: isExpanded ? 240 : 70,
            backgroundColor: (theme) => theme.palette.background.paper,
            border: "none",
            transition: theme.transitions.create("width", {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
          },
          ...(isMobile && {
            display: { xs: "block", sm: "none" },
            zIndex: "1800 !important",
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: 240,
            },
          }),
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};
