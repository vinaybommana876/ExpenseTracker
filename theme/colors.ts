// colors.ts

// Define the structure for a single color palette (Light or Dark)
export interface ColorPalette {
  // --- Core Theme Colors ---
  background: string;
  text: string;
  subtleText: string;
  // Use a primary color for active/highlighted elements (like nav icons)
  primary: string; 
  secondary: string;
  danger: string;
  success: string;
  buttonBackground: string;
  warning: string;
  
  // --- Specific Component Colors (Based on your input) ---
  
  // Base background for the screen (derived from your gradient colors)
  screenBackground: string; 

  // Colors for the 'Glass Card' component (used in the BottomNav)
  glassCard: {
    // The main background color for the glass effect (opacity is handled in component)
    baseBg: string; 
    // The border color for the glass card (opacity is handled in component)
    baseBorder: string; 
  };
  
  // Gradient colors for components (if you use them elsewhere)
  gradient: {
    start: string;
    end: string;
  }
}

// Define the complete theme object containing both palettes
interface ThemeColors {
  light: ColorPalette;
  dark: ColorPalette;
}

export const Colors: ThemeColors = {
    // ------------------------------------
    //            ☀️ LIGHT THEME
    // ------------------------------------
    light: {
        // Core Colors
        background: "#FFFFFF", // Standard White
        text: "#000000",      // Standard Black
        subtleText: "rgba(0,0,0,0.6)", // Faded text (e.g., inactive icons)
        primary: "#0a6a85c0",   // Blue-700 (Used for active nav icons in your code)
        secondary: "#F59E0B",  // Amber/Yellow (Used for the sunny icon)
        danger: "#EF4444",    // Red (Used for error/delete actions)
        success: "#16a34aff",   // Green (Used for success actions)
        warning: "#f2be10ff",
        buttonBackground: "#0a6a85", // Darker button background
        // Component-Specific Colors
        // Assuming the light background is a light blue/white based on the gradient start
        screenBackground: "#d7e3e6", 

        // Glass Card Colors (from your style prop: "rgba(255,255,255,0.7)" and "rgba(255,255,255,0.6)")
        glassCard: {
            // Use pure white for base color, opacity set in component
            baseBg: "#FFFFFF",      
            // Use pure white for base color, opacity set in component
            baseBorder: "#FFFFFF", 
        },
        
        // Gradient Colors (from your colors prop: ["#d7e3e6c0", "#0a6a85c0"])
        gradient: {
                start: "#d7e3e6c0",
                end: "#0a6a85c0",
        }
    },

    // ------------------------------------
    //            🌙 DARK THEME
    // ------------------------------------
    dark: {
        // Core Colors
        background: "#121212", // Standard Dark Background
        text: "#FFFFFF",      // Standard White
        subtleText: "rgba(255,255,255,0.8)", // Faded white text (e.g., inactive icons)
        primary: "#FFFFFF",   // White (Used for active nav icons in your code)
        secondary: "#FFFFFF",  // White (Used for the moon icon)
        danger: "#F87171", 
        success: "#55e49aff",   // Light Red (Used for error/delete actions)
        buttonBackground: "#0a6a85", // Darker button background
        warning: "#f2be10ff",
        
        // Component-Specific Colors
        // Assuming the dark background is a deep black/blue based on the gradient start
        screenBackground: "#000000", 

        // Glass Card Colors (from your style prop: "rgba(255,255,255,0.04)" and "rgba(255,255,255,0.06)")
        glassCard: {
            // Use pure white for base color, opacity set in component
            baseBg: "#FFFFFF",     
            // Use pure white for base color, opacity set in component
            baseBorder: "#FFFFFF", 
        },

        // Gradient Colors (from your colors prop: ["#000000", "#024557ff"])
        gradient: {
                start: "#000000",
                end: "#024557ff",
        }
    },
};