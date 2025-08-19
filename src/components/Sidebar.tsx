import { AccountCircle, Chat, Menu, MenuOpen } from "@mui/icons-material";
import { Button, Divider, IconButton, Tooltip } from "@mui/material";
import { Box, styled, useTheme } from "@mui/material";
import { useState } from "react";

const Sidebar = styled(Box)(({ theme }) => ({
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: theme.palette.background.paper,
  borderRight: `1px solid ${theme.palette.divider}`,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: theme.zIndex.drawer,
}));

const TopSection = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(2),
  gap: theme.spacing(2),
}));

const BottomSection = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  marginTop: 'auto',
}));

const LogoContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  minHeight: 64,
}));

const Logo = styled('div')(({ theme }) => ({
  fontSize: '1.5rem',
  fontWeight: 'bold',
  color: '#2C3E50', // Primary color
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  fontFamily: 'Montserrat, sans-serif',
  letterSpacing: '-0.02em', // Tight tracking
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  '&::after': {
    content: '"▼"',
    fontSize: '0.6em',
    color: '#00C9A7', // Accent color
    transform: 'rotate(45deg)',
    display: 'inline-block',
    marginTop: '2px',
  }
}));

const NavButton = styled(Button)(({ theme }) => ({
  justifyContent: 'flex-start',
  minWidth: 0,
  textTransform: 'none',
  padding: theme.spacing(1, 1.5),
  margin: theme.spacing(0.5, 0),
  '& .MuiButton-startIcon': {
    margin: 0,
    marginRight: theme.spacing(1.5),
  },
}));

export function VerticalNavbar() {
  const [isExpanded, setIsExpanded] = useState(true);
  const theme = useTheme();

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <Sidebar 
      sx={{ 
        width: isExpanded ? 240 : 70,
      }}
    >
      <TopSection>
        <LogoContainer>
          {isExpanded ? (
            <>
              <Logo>Xvago</Logo>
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
                  margin: '0 auto',
                  color: theme.palette.text.secondary 
                }}
              >
                <Menu />
              </IconButton>
            </Tooltip>
          )}
        </LogoContainer>
        
        <Divider />
        
        {isExpanded ? (
          <NavButton
            variant="outlined"
            startIcon={<Chat />}
            onClick={() => console.log('Clear chat')}
            fullWidth
          >
            Clear Chat
          </NavButton>
        ) : (
          <Tooltip title="Clear Chat" placement="right">
            <IconButton
              onClick={() => console.log('Clear chat')}
              sx={{
                alignSelf: 'center',
                color: theme.palette.text.secondary,
              }}
            >
              <Chat />
            </IconButton>
          </Tooltip>
        )}
      </TopSection>
      
      <BottomSection>
        {isExpanded ? (
          <NavButton
            startIcon={<AccountCircle />}
            onClick={() => console.log('My Profile')}
            fullWidth
          >
            My Profile
          </NavButton>
        ) : (
          <Tooltip title="My Profile" placement="right">
            <IconButton
              onClick={() => console.log('My Profile')}
              sx={{
                alignSelf: 'center',
                color: theme.palette.text.secondary,
              }}
            >
              <AccountCircle />
            </IconButton>
          </Tooltip>
        )}
      </BottomSection>
    </Sidebar>
  );
}
