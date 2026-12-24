import Link from "next/link";

import { Button } from "@/lib/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-paper px-8 text-center font-letter text-letter-ink">
      <h1 className="text-[26px]">없는 페이지예요</h1>
      <p className="text-[16px] text-quiet">주소를 다시 확인해 주세요.</p>
      <Button asChild size="lg">
        <Link href="/">초대장 열기</Link>
      </Button>
    </main>
  );
}
