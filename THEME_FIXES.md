# Theme and Color Fixes Implementation Plan

## Objective

Fix color issues ("chalkash") in Light and Dark modes where text and backgrounds had poor contrast or inconsistent colors.

## Changes Implemented

### 1. Theme Configuration (`src/theme/index.ts`)

- Added `onBackground` to both `AppDarkTheme` and `AppLightTheme` to ensure text on the main background is visible.
- Defined `CustomColors` (Semantic Colors) for `success`, `warning`, and `info` that adapt to Light/Dark modes.
  - Light Mode: `success` (#10b981), `warning` (#f59e0b)
  - Dark Mode: `success` (#34d399), `warning` (#fbbf24) - Lighter for better visibility on dark backgrounds.

### 2. Screen Refactoring

Refactored the following screens to use `theme.colors` and `CustomColors` instead of hardcoded hex values:

- **DashboardScreen**: Updated statistics cards, charts, and list items.
- **AdminDashboardScreen**: Updated user role badges and icons.
- **HomeScreen**: Updated Tab Bar active/inactive tint colors.
- **CategoriesScreen**: Updated random color generation for category icons.
- **DebtsScreen**: Updated payment status chips.
- **MoreScreen**: Updated menu item icon colors.

### 3. Component Refactoring

- **SalesChart**: Updated bar colors and chart background/grid lines to be transparent or theme-aware.

## Result

The app now correctly switches colors based on the system theme (Light/Dark), avoiding "black text on dark background" or "invisible icons" issues.
