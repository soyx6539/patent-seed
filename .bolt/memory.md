# Project memory

## Product intent & audience

- PatentSeed: Korean-language personal patent filing & schedule management web app.
- Audience: individual Korean inventors filing patents on 특허로 (patent.go.kr) without an attorney.
- Goal: guide non-experts through a 5-step workflow from free memo → AI interview → prior-art check → draft → filing & deadlines.

## Brand personality & voice

- Korean UI throughout; labels, section names, status badges, and AI prompts in Korean.
- Helpful and encouraging; simplifies complex patent process into "작은 질문" steps.
- Practical and trustworthy (Seoul/Korean fintech-style clarity).

## Visual design & UX direction

- Bright, modern, clean card-based layout; Seoul/Korean fintech aesthetic.
- Mobile-first responsive UI.
- Top navigation bar: project selector dropdown, status badge (작성 중 / 제출 준비 완료 / 출원 완료), OpenAI API key settings modal, JSON backup export/import.
- Clear step indicator for the 5-step workflow.
- Icons from lucide-react only (e.g., `Sprout`).
- Status badge colors reflect progress states.

## Decisions, constraints & rationale

- Fully client-side; no backend or database — compatible with GitHub Pages static hosting.
- All data and OpenAI API key stored in browser localStorage only.
- API key sent directly browser→OpenAI; no server proxy.
- Demo/mock mode fallback when no API key entered (gpt-4o-mini when key present).
- Sketch images stored as base64 in localStorage, auto-labeled 도 1, 도 2, etc.
- JSON export/import for full data backup.
- 5-step workflow: (1) free memo & sketch upload, (2) AI one-question-at-a-time interview with "아직 모르겠어요" (simplify) and "건너뛰기" (mark "추가 확인 필요"), (3) KIPRIS query generation with operators (*, +, AND/OR) and direct links + differentiation table, (4) spec draft editing with sections (발명의 명칭, 요약서, 청구범위 독립항1+종속항2~3, 발명의 설명, 도면 설명) and validation alerts (missing sections, "추가 확인 필요" tags, figure-number mismatches), export .md and .doc, (5) filing checklist with 70% fee reduction (~13,800 KRW), 출원번호/출원일/납부 form → status "출원 완료", D-Day countdowns (출원료 납부 기한 +1일, 18개월 공개, 3년 심사청구 마감 with "미청구 시 취하 간주" warning), .ics export with 1-week reminders.
- Separate "3년 심사청구 스케줄러" tab mirrors Step 5 deadline info.
- Sample project "한 손으로 여는 도시락통" pre-loaded with memo, 2 sketches, interview records, and draft for instant testing.
- Project type includes `completedSteps` field.

## Open questions & assumptions

- localStorage size limits may be hit with many base64 sketches; no image compression implemented yet.
- .doc export uses Word-compatible HTML rather than true binary .doc.
- KIPRIS links open external site; no API integration with KIPRIS.
- Demo mode uses pre-written example questions/responses rather than dynamic AI.