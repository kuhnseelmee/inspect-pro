# Inspect Pro Design System

**Version:** 1.0
**Last Updated:** 2026-01-27
**Theme:** Dark Mode Property Management Interface

---

## Overview

Inspect Pro uses a dark, professional color scheme optimized for extended use in property management workflows. The design emphasizes clarity, hierarchy, and accessibility with a consistent emerald accent color for primary actions.

---

## Color Palette

### Background Colors

```css
/* Primary Backgrounds */
--bg-app: #0a0e14;           /* Main app background - darkest */
--bg-card: #151b23;          /* Card/panel background - dark */
--bg-input: #1a2128;         /* Input fields, nested cards - medium dark */
--bg-hover: #1f2937;         /* Hover state background */
--bg-active: #1a2128;        /* Active/pressed state */

/* Usage Examples */
body, main container: bg-[#0a0e14]
Cards, dialogs: bg-[#151b23]
Input fields, dropdowns, nested elements: bg-[#1a2128]
```

### Border Colors

```css
/* Borders */
--border-default: #2d3748;   /* Default border color - subtle */
--border-hover: #4a5568;     /* Hover state borders */
--border-focus: emerald-500; /* Focus state - see accent colors */

/* Usage Examples */
border-[#2d3748]              /* Standard borders */
border-emerald-500/30         /* Accent borders with opacity */
```

### Text Colors

```css
/* Text Hierarchy */
--text-primary: #ffffff;     /* Headings, primary text */
--text-secondary: #d1d5db;   /* Body text - gray-300 */
--text-tertiary: #9ca3af;    /* Labels, supporting text - gray-400 */
--text-quaternary: #6b7280;  /* Disabled, placeholder - gray-500 */
--text-muted: #4b5563;       /* Very subtle text - gray-600 */

/* Usage Examples */
Headings: text-white
Body text: text-gray-300
Labels: text-gray-400
Placeholders: text-gray-500
*/
```

### Accent & Brand Colors

```css
/* Primary Accent - Emerald/Green */
--accent-emerald-50: rgb(236, 253, 245);   /* Very light */
--accent-emerald-400: rgb(52, 211, 153);   /* Light accent text */
--accent-emerald-500: rgb(16, 185, 129);   /* Primary buttons, icons */
--accent-emerald-600: rgb(5, 150, 105);    /* Hover state */

/* Usage Examples */
Primary buttons: bg-emerald-500 hover:bg-emerald-600
Accent text: text-emerald-400
Success states: text-emerald-500
Accent icons: text-emerald-500
Badges: bg-emerald-500/20 text-emerald-400
```

### Status & Semantic Colors

```css
/* Success - Green */
--success-bg: rgb(16, 185, 129, 0.1);    /* bg-green-500/10 */
--success-text: rgb(52, 211, 153);       /* text-green-400 */
--success-border: rgb(16, 185, 129, 0.3);/* border-green-500/30 */

/* Warning - Amber/Orange */
--warning-bg: rgb(245, 158, 11, 0.1);    /* bg-amber-500/10 */
--warning-text: rgb(251, 191, 36);       /* text-amber-400 */
--warning-border: rgb(245, 158, 11, 0.3);/* border-amber-500/30 */

/* Error - Red */
--error-bg: rgb(239, 68, 68, 0.1);       /* bg-red-500/10 */
--error-text: rgb(248, 113, 113);        /* text-red-400 */
--error-border: rgb(239, 68, 68, 0.3);   /* border-red-500/30 */

/* Info - Blue */
--info-bg: rgb(59, 130, 246, 0.1);       /* bg-blue-500/10 */
--info-text: rgb(96, 165, 250);          /* text-blue-400 */
--info-border: rgb(59, 130, 246, 0.3);   /* border-blue-500/30 */

/* Critical - Red (higher urgency) */
--critical-bg: rgb(220, 38, 38, 0.2);    /* bg-red-600/20 */
--critical-text: rgb(239, 68, 68);       /* text-red-500 */

/* In Progress - Amber */
--inprogress-bg: rgb(245, 158, 11, 0.2); /* bg-amber-500/20 */
--inprogress-text: rgb(251, 191, 36);    /* text-amber-400 */

/* Scheduled/Pending - Blue */
--scheduled-bg: rgb(59, 130, 246, 0.2);  /* bg-blue-500/20 */
--scheduled-text: rgb(96, 165, 250);     /* text-blue-400 */

/* Completed - Emerald */
--completed-bg: rgb(16, 185, 129, 0.2);  /* bg-emerald-500/20 */
--completed-text: rgb(52, 211, 153);     /* text-emerald-400 */

/* Purple - Special states */
--purple-bg: rgb(168, 85, 247, 0.2);     /* bg-purple-500/20 */
--purple-text: rgb(192, 132, 252);       /* text-purple-400 */

/* Cyan - Scheduled items */
--cyan-bg: rgb(6, 182, 212, 0.2);        /* bg-cyan-500/20 */
--cyan-text: rgb(34, 211, 238);          /* text-cyan-400 */
```

---

## Typography

### Font Family

```css
/* System Font Stack */
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;

/* Monospace (for codes, IDs) */
font-family: 'Courier New', Courier, monospace;
```

### Font Sizes

```css
/* Text Sizes */
text-xs: 0.75rem;     /* 12px - tiny labels, timestamps */
text-sm: 0.875rem;    /* 14px - body text, descriptions */
text-base: 1rem;      /* 16px - default body */
text-lg: 1.125rem;    /* 18px - card titles */
text-xl: 1.25rem;     /* 20px - section headings */
text-2xl: 1.5rem;     /* 24px - page subtitles */
text-3xl: 1.875rem;   /* 30px - page titles */
text-4xl: 2.25rem;    /* 36px - major headings */

/* Common Usage */
Page titles (h1): text-3xl md:text-4xl font-bold text-white
Section headings: text-xl font-semibold text-white
Card titles: text-lg font-semibold text-white
Body text: text-sm text-gray-300
Labels: text-xs text-gray-400
```

### Font Weights

```css
font-normal: 400      /* Regular body text */
font-medium: 500      /* Emphasis, buttons */
font-semibold: 600    /* Headings, important text */
font-bold: 700        /* Major headings */
```

---

## Component Patterns

### Cards

```jsx
/* Standard Card */
<Card className="bg-[#151b23] border-[#2d3748]">
  <CardContent className="p-4 md:p-6">
    {/* Content */}
  </CardContent>
</Card>

/* Nested Card (lighter background) */
<Card className="bg-[#1a2128] border-[#2d3748]">
  {/* Content */}
</Card>

/* Hover Interactive Card */
<Card className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all">
  {/* Content */}
</Card>

/* Selected/Active Card */
<Card className="bg-[#151b23] border-emerald-500">
  {/* Content */}
</Card>
```

### Buttons

```jsx
/* Primary Button (Emerald) */
<Button className="bg-emerald-500 hover:bg-emerald-600 text-white">
  Primary Action
</Button>

/* Secondary/Outline Button */
<Button variant="outline" className="border-[#2d3748] text-gray-300 hover:bg-[#1a2128]">
  Secondary Action
</Button>

/* Destructive Button */
<Button className="bg-red-500 hover:bg-red-600 text-white">
  Delete
</Button>

/* Ghost Button */
<Button variant="ghost" className="text-gray-400 hover:text-white hover:bg-[#1a2128]">
  Cancel
</Button>

/* Button with Icon */
<Button className="bg-emerald-500 hover:bg-emerald-600">
  <Plus className="w-4 h-4 mr-2" />
  Create New
</Button>
```

### Input Fields

```jsx
/* Text Input */
<Input
  className="bg-[#1a2128] border-[#2d3748] text-white placeholder:text-gray-500
             focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
  placeholder="Enter value..."
/>

/* Textarea */
<Textarea
  className="bg-[#1a2128] border-[#2d3748] text-white placeholder:text-gray-500"
  placeholder="Enter description..."
/>

/* Select Dropdown */
<Select>
  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
    <SelectValue placeholder="Select option" />
  </SelectTrigger>
  <SelectContent className="bg-[#1a2128] border-[#2d3748]">
    <SelectItem value="option1">Option 1</SelectItem>
  </SelectContent>
</Select>
```

### Badges

```jsx
/* Status Badge Pattern */
<Badge className="bg-{color}-500/20 text-{color}-400 border-{color}-500/30">
  Status Text
</Badge>

/* Examples */
<Badge className="bg-emerald-500/20 text-emerald-400">Completed</Badge>
<Badge className="bg-blue-500/20 text-blue-400">Pending</Badge>
<Badge className="bg-amber-500/20 text-amber-400">In Progress</Badge>
<Badge className="bg-red-500/20 text-red-400">Critical</Badge>
<Badge className="bg-gray-500/20 text-gray-400">Draft</Badge>
```

### Tabs

```jsx
<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList className="bg-[#151b23] border border-[#2d3748]">
    <TabsTrigger
      value="all"
      className="data-[state=active]:bg-emerald-500/20
                 data-[state=active]:text-emerald-500"
    >
      All
    </TabsTrigger>
    <TabsTrigger
      value="active"
      className="data-[state=active]:bg-amber-500/20
                 data-[state=active]:text-amber-500"
    >
      Active
    </TabsTrigger>
  </TabsList>
</Tabs>
```

### Dialogs/Modals

```jsx
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className="bg-[#151b23] border-[#2d3748] text-white">
    <DialogHeader>
      <DialogTitle className="text-white text-xl font-semibold">
        Dialog Title
      </DialogTitle>
    </DialogHeader>

    <div className="space-y-4">
      {/* Dialog content */}
    </div>

    <div className="flex justify-end gap-3 mt-6">
      <Button variant="outline" className="border-[#2d3748] text-gray-300">
        Cancel
      </Button>
      <Button className="bg-emerald-500 hover:bg-emerald-600">
        Confirm
      </Button>
    </div>
  </DialogContent>
</Dialog>
```

### Lists & Items

```jsx
/* List Item with Hover */
<div className="p-4 rounded-lg bg-[#151b23] border border-[#2d3748]
                hover:border-emerald-500/30 transition-all cursor-pointer">
  {/* Item content */}
</div>

/* Active/Selected List Item */
<div className="p-4 rounded-lg bg-[#151b23] border border-emerald-500">
  {/* Item content */}
</div>
```

### Icons

```jsx
/* Accent Icons (Primary Actions) */
<Plus className="w-5 h-5 text-emerald-500" />
<Sparkles className="w-5 h-5 text-emerald-500" />

/* Status Icons */
<CheckCircle2 className="w-4 h-4 text-green-500" />
<AlertCircle className="w-4 h-4 text-amber-500" />
<XCircle className="w-4 h-4 text-red-500" />

/* Neutral Icons */
<Calendar className="w-4 h-4 text-gray-400" />
<User className="w-4 h-4 text-gray-400" />
```

---

## Layout & Spacing

### Container Padding

```css
/* Page Container */
min-h-screen bg-[#0a0e14] p-4 md:p-8

/* Max Width Container */
max-w-7xl mx-auto   /* For wide pages */
max-w-5xl mx-auto   /* For detail pages */
max-w-2xl mx-auto   /* For forms/dialogs */
```

### Card Padding

```css
/* Card Content */
p-4                 /* Mobile/compact */
p-4 md:p-6          /* Responsive */
p-6                 /* Desktop default */

/* Card Header */
CardHeader: pb-2    /* Reduced bottom padding */
CardContent: p-4    /* Content padding */
```

### Spacing Scale

```css
gap-2: 0.5rem      /* 8px - tight spacing */
gap-3: 0.75rem     /* 12px - compact */
gap-4: 1rem        /* 16px - standard */
gap-6: 1.5rem      /* 24px - comfortable */
gap-8: 2rem        /* 32px - loose */

/* Common Patterns */
space-y-2          /* Vertical stack - tight */
space-y-4          /* Vertical stack - standard */
space-y-6          /* Vertical stack - sections */
```

### Grid Layouts

```css
/* Responsive Grids */
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4
grid grid-cols-2 md:grid-cols-4 gap-4    /* Stats cards */
grid md:grid-cols-3 gap-6                /* Main + Sidebar (2:1) */
```

---

## Interactive States

### Hover States

```css
/* Buttons */
hover:bg-emerald-600        /* Primary button hover */
hover:bg-[#1a2128]          /* Subtle background hover */
hover:text-white            /* Text color on hover */
hover:border-emerald-500/30 /* Border color on hover */

/* Cards */
hover:border-emerald-500/30 transition-all
```

### Active/Pressed States

```css
/* Mobile Touch States */
active:bg-[#1a2128]         /* Pressed state */
active:scale-95             /* Subtle scale down */
```

### Focus States

```css
/* Inputs */
focus:border-emerald-500
focus:ring-1
focus:ring-emerald-500
focus:outline-none
```

### Disabled States

```css
disabled:opacity-50
disabled:cursor-not-allowed
disabled:bg-gray-500/20
```

---

## Animation & Transitions

```css
/* Standard Transitions */
transition-all              /* All properties */
transition-colors           /* Color changes only */

/* Loading States */
animate-spin               /* Spinner */
animate-pulse              /* Skeleton loading */

/* Durations (implicit in transition-* classes) */
/* Fast: 150ms, Normal: 200ms, Slow: 300ms */
```

---

## Responsive Breakpoints

```css
/* Tailwind Default Breakpoints */
sm: 640px    /* Small devices */
md: 768px    /* Medium devices - tablets */
lg: 1024px   /* Large devices - desktops */
xl: 1280px   /* Extra large */
2xl: 1536px  /* 2X Extra large */

/* Common Responsive Patterns */
text-3xl md:text-4xl           /* Responsive text */
p-4 md:p-8                     /* Responsive padding */
grid-cols-1 md:grid-cols-2     /* Responsive grid */
flex-col md:flex-row           /* Responsive flex direction */
```

---

## Special Patterns

### AI/Automation Indicators

```jsx
/* AI-Generated Content Badge */
<Badge className="bg-blue-500/20 text-blue-400 flex items-center gap-1">
  <Sparkles className="w-3 h-3" />
  AI Generated
</Badge>

/* Confidence Meter */
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span className="text-gray-400">Confidence</span>
    <span className="text-emerald-400">87%</span>
  </div>
  <Progress value={87} className="bg-[#1a2128]" />
</div>
```

### Notification/Alert Patterns

```jsx
/* Success Alert */
<div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
  <div className="flex items-center gap-2 text-green-400">
    <CheckCircle2 className="w-5 h-5" />
    <span>Operation successful</span>
  </div>
</div>

/* Warning Alert */
<div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
  <div className="flex items-center gap-2 text-amber-400">
    <AlertCircle className="w-5 h-5" />
    <span>Warning message</span>
  </div>
</div>

/* Error Alert */
<div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
  <div className="flex items-center gap-2 text-red-400">
    <XCircle className="w-5 h-5" />
    <span>Error message</span>
  </div>
</div>
```

### Loading States

```jsx
/* Skeleton Loading */
<div className="animate-pulse space-y-3">
  <div className="h-4 bg-[#1a2128] rounded w-3/4" />
  <div className="h-3 bg-[#1a2128] rounded w-1/2" />
</div>

/* Spinner */
<div className="flex items-center justify-center p-8">
  <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
</div>
```

### Empty States

```jsx
<Card className="bg-[#151b23] border-[#2d3748]">
  <CardContent className="p-12 text-center">
    <Icon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
    <h3 className="text-xl font-semibold text-white mb-2">No items found</h3>
    <p className="text-gray-400 mb-6">Get started by creating your first item</p>
    <Button className="bg-emerald-500 hover:bg-emerald-600">
      <Plus className="w-4 h-4 mr-2" />
      Create Item
    </Button>
  </CardContent>
</Card>
```

---

## Category Icons & Emojis

```javascript
/* Work Order Categories */
const categoryIcons = {
  plumbing: '🔧',
  electrical: '⚡',
  hvac: '❄️',
  structural: '🏗️',
  painting: '🎨',
  flooring: '🪵',
  roofing: '🏠',
  landscaping: '🌳',
  cleaning: '🧹',
  appliances: '🔌',
  security: '🔒',
  accessibility: '♿',
  general_maintenance: '🛠️',
  emergency: '🚨'
};
```

---

## Accessibility

### Color Contrast

All text meets WCAG AA standards:
- White text (#ffffff) on dark backgrounds (#0a0e14, #151b23)
- Gray-300 (#d1d5db) for body text
- Colored text (emerald-400, blue-400, etc.) on dark backgrounds

### Focus Indicators

```css
/* Always provide visible focus */
focus:outline-none
focus:ring-2
focus:ring-emerald-500
focus:ring-offset-2
focus:ring-offset-[#151b23]
```

### Screen Reader Support

```jsx
/* Add sr-only labels where needed */
<span className="sr-only">Accessible description</span>
```

---

## Quick Reference

### Most Common Classes

```css
/* Backgrounds */
bg-[#0a0e14]           /* App background */
bg-[#151b23]           /* Cards */
bg-[#1a2128]           /* Inputs, nested */

/* Borders */
border-[#2d3748]       /* Standard */

/* Text */
text-white             /* Headings */
text-gray-300          /* Body */
text-gray-400          /* Labels */

/* Accent */
text-emerald-500       /* Icons, emphasis */
bg-emerald-500         /* Primary buttons */
hover:bg-emerald-600   /* Button hover */

/* Status Badges */
bg-{color}-500/20 text-{color}-400 border-{color}-500/30
```

---

## Implementation Notes

1. **Use Tailwind CSS** for all styling (utility-first approach)
2. **Dark mode only** - no light mode variant needed
3. **Mobile-first** responsive design (start with mobile, add md: breakpoints)
4. **Consistent spacing** using Tailwind's spacing scale (4, 6, 8)
5. **Opacity variants** for subtle backgrounds (e.g., `/10`, `/20`, `/30`)
6. **Transition classes** for smooth interactions
7. **Icon library**: lucide-react for all icons
8. **Font**: System font stack (no custom fonts)

---

## Version History

- **v1.0** (2026-01-27): Initial design system documentation

