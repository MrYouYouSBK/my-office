# JCSSM AI HQ development / 開發控制
Status: development preview, not production v1.0.

## Local verification / 本地驗證
Use the feature/jcssm-ai-hq-v1 branch. Review dependencies and install scripts before installation.
Run npm ci, npm run typecheck, npm run lint, npm test, npm run build and npm run dev.
Open http://localhost:4310/hq. Check every floor, overview, camera interruption, equipment picking and simulation controls. Verify the original office at / remains functional.
Do not enable remote access, auto-approval or new provider credentials for these checks.

## Release gates / 發布門檻
- All twenty floors accessible with distinctive interiors and equipment; browser and GPU tests.
- Authenticated provider adapters and accurate live event provenance; no simulated actions presented as live.
- Explicit task approvals, least privilege, persistent audit records and secret isolation.
- GitHub, ClickUp and Obsidian integration tests with scoped access.
- Cross-device and companion tests; accessibility and performance checks.
- Character art polish after functional integration.
- Verified build, unit and end-to-end results before tagging v1.0.0.

## Current limits / 現有限制
The HQ route is a separate procedural Three.js preview. UACE controls update local simulation state only. Provider connections are not verified; equipment is visual-only. No production release or successful test execution is claimed.
Upstream My Office remains MIT licensed; preserve its copyright and license notices.
