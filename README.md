# NEW:ON — 2040 인터랙티브 지면

KAIST STP412 「과학기술과 미래사회」 2040 인터랙티브 지면 프로젝트. 가상의 언론사 **NEW:ON(뉴온)** 이 2040년 12월 20일 목요일에 발행한 하루치 지면을 인터랙티브 웹으로 구현한다.

> 수업용 가상 신문이며, 실린 내용은 실제 사실이 아니다.

## 구성 (총 30쪽)

| 구분 | 쪽수 | 경로 |
| --- | --- | --- |
| 1면(홈) | 1 | `/` |
| 섹션 인덱스 (오피니언·사회·과학&기술·정치·국제·경제·연예·스포츠·문화) | 9 | `/section/[id]/` |
| 2040 10대 뉴스 특집 홈 | 1 | `/top10/` |
| 10대 뉴스 기사 | 10 | `/article/[slug]/` |
| 1면 메인 기사 | 5 | `/article/[slug]/` |
| 오피니언 | 4 | `/article/[slug]/` |

## 개발

```bash
npm install
npm run dev        # http://localhost:3000/stp412-newon/
npm run verify     # 타입 검사 + 린트 + 정적 빌드 + 지면 검사(30쪽·면책 문구·링크)
npm run preview    # out/ 을 http://localhost:4173/stp412-newon/ 로 미리 보기
```

Next.js(App Router) 정적 내보내기(`output: "export"`)로 만들고 GitHub Pages 에 배포한다.

## 폴더

- `src/content/` — 지면 내용. `sections.ts`(섹션·헤드라인), `articles/<slug>/`(기사별 `meta.ts`·`body.ts`·`Article.tsx`), `home.ts`
- `src/components/` — 공용 부품(기사 틀, 스크롤 스토리, 차트, 독자 투표, AI 뉴스 사서, 영상, 광고)
- `scripts/` — 내보내기 검사와 미리 보기 도구
