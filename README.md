# SAHAYAK SWARM 🤝

**Multi-Agent AI System for Government Welfare Scheme Discovery**

SAHAYAK SWARM uses 5 coordinated AI agents to help Indian citizens discover government welfare schemes they're eligible for, identify missing documents, auto-draft applications with downloadable PDFs, and track follow-up status with auto-escalation when applications are stuck.

## 🏗️ Architecture

Single Next.js 14 app with 5 specialized AI agents, each with a distinct system prompt:

| Agent | Role | Badge |
|-------|------|-------|
| **Eligibility Discovery** | Cross-references citizen profile against 18 real government schemes | 🔍 |
| **Document Gap Analysis** | Identifies missing documents with actionable guidance | 📋 |
| **Application Drafting** | Auto-generates pre-filled application forms | ✍️ |
| **Follow-Up & Escalation** | Monitors SLA deadlines, generates grievance letters | ⚠️ |
| **Orchestrator** | Conversational interface routing to specialist agents | 🤝 |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- OpenRouter API key ([get one here](https://openrouter.ai/keys))

### Setup
```bash
# Clone and install
cd sahayak
npm install

# Configure API key
# Edit .env.local and add your OpenRouter API key
OPENROUTER_API_KEY=your_key_here

# Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Demo Profile
Click **"Load Demo Profile"** on the onboarding page to pre-fill:
- **Ramesh Kumar**, 45, Farmer, Uttar Pradesh (Pratapgarh)
- Income: ₹1.2 lakh, Family: 4, OBC, 2 acres land
- Has: Aadhaar, Bank account linked to Aadhaar

## 📱 User Flows

1. **Onboarding** → Fill profile + document checklist → triggers scheme discovery
2. **Scheme Dashboard** → View eligible schemes with urgency scores + "why you qualify"
3. **Document Check** → Per-scheme gap analysis with actionable next steps
4. **Apply** → Auto-drafted application → Download PDF → Mark as submitted
5. **Track & Escalate** → Simulate time passing → Auto-escalation when SLA exceeded → Download grievance letter PDF
6. **Chat** → Natural language queries with voice input (Web Speech API)

## 🎯 Demo Walkthrough (for judges)

1. Open app → Click "Get Started"
2. Click "Load Demo Profile" → "Next: Documents" → "Find My Schemes"
3. Dashboard shows 8 eligible schemes — expand any card to see details
4. Click "Check Documents" on PM-Kisan → see green ✓ / red ✗ for each document
5. Click "Apply Now" → view auto-drafted application → "Download Application PDF"
6. Click "Mark as Submitted" → go to "My Applications" tab
7. Use "Simulate Time Passing" controls → click +10d repeatedly
8. When SLA exceeds → **auto-escalation letter generated** with toast notification
9. Download escalation letter PDF
10. Try "Chat with SAHAYAK" tab for conversational queries

## 🔧 Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **UI**: Custom shadcn/ui components (Radix UI primitives)
- **LLM**: OpenRouter API (Claude Sonnet 4 via `anthropic/claude-sonnet-4-20250514`)
- **State**: Zustand with localStorage persistence
- **PDF**: jsPDF (client-side generation)
- **Voice**: Web Speech API (browser-native)
- **Data**: 18 real Indian government schemes (central + state-level)

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page with agent diagram
│   ├── onboarding/page.tsx   # 2-step profile + documents form
│   ├── dashboard/page.tsx    # Main dashboard (3 tabs)
│   └── api/                  # 5 agent API routes
│       ├── discover/         # Agent 1: Eligibility
│       ├── documents/        # Agent 2: Document Gap
│       ├── draft/            # Agent 3: Application Draft
│       ├── escalation/       # Agent 4: Follow-Up
│       └── chat/             # Agent 5: Orchestrator
├── components/
│   ├── SchemesList.tsx       # Scheme cards with actions
│   ├── ApplicationsTracker.tsx # Status tracking + time sim
│   └── ChatPanel.tsx         # Chat + voice input
├── lib/
│   ├── agents/               # 5 agent system prompts + logic
│   ├── openrouter.ts         # OpenRouter API client
│   ├── pdf.ts                # PDF generation
│   ├── store.ts              # Zustand state management
│   ├── fallback.ts           # Pre-cached demo responses
│   └── types.ts              # TypeScript types
└── data/
    └── schemes.json          # 18 real government schemes
```

## ⚡ Fallback System

If the OpenRouter API key is missing or rate-limited, the app gracefully falls back to pre-cached responses for the demo profile. The demo never shows a raw error screen.

## 🎪 Hackathon Theme: Agentic & Autonomous Systems

Every agent's output is visually distinguished with labeled badges, making the multi-agent orchestration **visible to judges** during the demo.
