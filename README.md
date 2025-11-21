# Aviation PAPI Cost Modeler

> **Corevantis Commercial Intelligence**

A sophisticated cost estimation and modeling application for aviation Precision Approach Path Indicator (PAPI) systems.

## Overview

The PAPI Cost Modeler is a comprehensive tool designed for commercial intelligence and cost analysis of aviation lighting infrastructure projects. It provides detailed cost breakdowns, lifecycle analysis, and scenario modeling for PAPI installations across various configurations and environments.

## Features

### 💼 Project Management
- **Multi-scenario modeling** - Create and manage multiple cost estimation scenarios
- **Project dashboard** - Visual overview of all projects with quick statistics
- **Smart search & filtering** - Find projects by name, technology, or environment
- **Clone & compare** - Duplicate scenarios for what-if analysis

### 📊 Cost Analysis
- **Comprehensive breakdowns** - Detailed component-level cost estimation
- **CAPEX & OPEX modeling** - Including 20-year O&M projections
- **Contingency planning** - Configurable risk buffers
- **Multi-currency support** - USD and SAR with FX rate handling
- **Visual analytics** - Charts and graphs for cost distribution

### 🔧 Configuration Options
- **Technology types** - LED and Halogen systems
- **PAPI unit types** - 2-Box and 4-Box configurations
- **Environment factors** - Normal and harsh environment adjustments
- **Compliance levels** - CAT I, II, and III certification
- **Civil complexity** - Normal and heavy site work scenarios
- **CCR configurations** - Shared and dedicated power systems

### ⚙️ Admin Controls
- **Cost band management** - Customizable base rates and components
- **Factor adjustments** - Fine-tune multipliers and coefficients
- **Sortable data tables** - Easy organization and analysis
- **Global settings** - Apply changes across all projects
- **AI Integration** - Configure API keys for OpenAI, Claude, OpenRouter, and Gemini

### 🎨 User Experience
- **Modern dark theme** - Professional, eye-friendly interface
- **Responsive design** - Works on desktop and tablet devices
- **Keyboard shortcuts** - Power user navigation (⌘/Ctrl+K, ⌘/Ctrl+N, etc.)
- **Context-sensitive tooltips** - Inline help for technical terms
- **Toast notifications** - Non-intrusive feedback and confirmations
- **Real-time calculations** - Instant updates as you modify inputs

## Technology Stack

- **React 19** - Modern component framework
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Beautiful icon system
- **LocalStorage** - Client-side data persistence

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd papi-cost-modeler

# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The application will be available at `http://localhost:3001`

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘/Ctrl + N` | Create new project |
| `⌘/Ctrl + D` | Go to dashboard |
| `⌘/Ctrl + ,` | Open admin settings |
| `⌘/Ctrl + K` | Focus search |
| `Esc` | Close modal / Return to dashboard |
| `?` | Show keyboard shortcuts |

## Project Structure

```
papi-cost-modeler/
├── components/          # React components
│   ├── AdminConsole.tsx    # Cost bands & factors management
│   ├── ClientSummary.tsx   # Export-ready cost summary
│   ├── ProjectEditor.tsx   # Project configuration interface
│   ├── Toast.tsx          # Notification system
│   ├── Tooltip.tsx        # Context help system
│   └── KeyboardShortcuts.tsx
├── services/           # Business logic
│   └── calculationService.ts
├── constants.ts        # Default values and mock data
├── types.ts           # TypeScript type definitions
├── App.tsx            # Main application component
└── index.tsx          # Application entry point
```

## Data Model

### Project Inputs
- Global settings (currency, FX rate, runways)
- Technical specifications (technology, PAPI type, compliance)
- Financial parameters (contingency, O&M percentage)
- Environment and configuration factors

### Cost Outputs
- Per-runway-end breakdown
- CAPEX with contingency
- 20-year O&M projection
- Grand total lifecycle cost
- Component-level detail

## Calculations

The cost model applies the following logic:
1. Base cost bands (component rates in USD)
2. Technology-specific adjustments
3. Civil complexity multipliers
4. CCR sharing efficiency factors
5. Compliance level requirements
6. Environment multipliers
7. Contingency buffer
8. O&M lifecycle projection

## Customization

### Cost Bands
Navigate to Admin Console to modify:
- Component base rates (low/high estimates)
- Technology applicability (LED, Halogen, or Universal)
- Unit types (per_unit, per_end, or percentage)

### Factors
Adjust multipliers for:
- Civil complexity (normal vs heavy)
- CCR configuration (shared vs dedicated)
- Compliance levels (CAT I/II/III)

## AI Integration

The application supports integration with multiple AI providers for future AI-powered features:

### Supported Providers
- **OpenAI** - Access to GPT models (GPT-4, GPT-3.5, etc.)
- **Claude (Anthropic)** - Access to Claude models (Claude 3 Opus, Sonnet, Haiku)
- **OpenRouter** - Multi-model access through a single API
- **Google Gemini** - Access to Gemini models (Gemini Pro, Ultra, etc.)

### Configuration
1. Navigate to **Admin Console** (`⌘/Ctrl + ,`)
2. Scroll to **AI Integration Settings**
3. Enter your API keys for the desired providers:
   - OpenAI: `sk-...`
   - Claude: `sk-ant-...`
   - OpenRouter: `sk-or-...`
   - Gemini: `AIza...`
4. Click **Apply Global Changes** to save

### Security & Privacy
- ✅ API keys are stored **locally** in your browser's localStorage
- ✅ Keys are **never sent** to any server except the respective AI providers
- ✅ Use the show/hide toggle (eye icon) to view or mask your keys
- ✅ Clear browser data to completely remove stored API keys
- ⚠️ **Important**: Keep your API keys confidential and never share them

### Storage Location
API keys are stored in: `localStorage['papi-api-keys']`

## Data Persistence

All data is stored locally in the browser using LocalStorage:
- `papi-projects` - User-created scenarios
- `papi-cost-bands` - Custom cost components
- `papi-factors` - Calculation multipliers
- `papi-api-keys` - AI provider API keys (encrypted in storage)

**Note:** Clearing browser data will reset to defaults and remove API keys.

## Export & Reporting

Use the "Summary" button to generate a client-ready cost summary view suitable for:
- Stakeholder presentations
- Budget proposals
- RFP responses
- Internal review

## Browser Support

- Chrome 90+
- Edge 90+
- Firefox 88+
- Safari 14+

## Contributing

This is a proprietary Corevantis Commercial Intelligence tool. For internal development inquiries, contact the development team.

## License

Copyright © 2025 Corevantis. All rights reserved.

---

**Corevantis Commercial Intelligence** | Aviation Infrastructure Cost Modeling
