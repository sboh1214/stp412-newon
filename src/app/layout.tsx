import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
// 오피니언용 명조. 빌드가 외부 네트워크에 의존하지 않도록 글꼴을 패키지로 함께 싣는다.
import "@fontsource/noto-serif-kr/400.css";
import "@fontsource/noto-serif-kr/700.css";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { LibrarianDock } from "@/components/librarian/LibrarianDock";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} · ${SITE.issueDateLabel}`,
    template: `%s · ${SITE.name}`,
  },
  description: `${SITE.tagline}. ${SITE.disclaimer}`,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#58bfc5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <a className="sr-only" href="#main">
          본문으로 건너뛰기
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {/* AI 뉴스 사서는 모든 페이지에 기본 탑재한다 (편집회의록 I-4) */}
        <LibrarianDock />
      </body>
    </html>
  );
}
