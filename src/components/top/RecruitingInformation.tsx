import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { jobs } from "@/data/jobs";
import { SectionDecor } from "@/components/ui/SectionDecor";

const PICKUP_COUNT = 4;

/** RECRUIT：募集情報・採用メッセージ・ENTRY導線。文字情報だけで構成する。 */
export function RecruitingInformation() {
  // 公開中の職種に加え、枠だけ用意した職種（listWhenClosed）も並べる。
  const pickups = jobs.filter((job) => job.published || job.listWhenClosed).slice(0, PICKUP_COUNT);

  return (
    <section className="section-blend blend-paper-000 relative overflow-hidden py-24 md:py-40">
      <SectionDecor variant="recruit" />
      <Container className="relative">
        <SectionHeading eyebrow="Recruit" title="採用情報" align="center" />

        <p className="font-serif-jp mx-auto mt-14 max-w-2xl text-center text-2xl leading-relaxed font-bold text-[var(--color-ink-900)] md:text-3xl md:leading-relaxed">
          一緒に未来を創る仲間へ
        </p>

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
          {pickups.map((job) => (
            <Link
              key={job.slug}
              href={`/recruit/${job.slug}`}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-paper-200)] bg-[var(--color-paper-050)] px-5 py-4 transition-colors hover:border-[var(--color-accent-500)]"
            >
              <span>
                {/* 中途／新卒が一目で分かるよう、職種名の上に小さく出す。 */}
                <span className="block text-[11px] font-bold tracking-[0.12em] text-[var(--color-accent-600)]">
                  {job.category === "new-grad" ? "新卒" : "中途"}
                </span>
                <span className="mt-1 block text-sm font-medium text-[var(--color-ink-900)] group-hover:text-[var(--color-accent-600)]">
                  {job.title}
                </span>
                {/* 雇用形態・勤務地は、登録がある項目だけを並べる。 */}
                <span className="mt-0.5 block text-xs text-[var(--color-ink-500)]">
                  {[job.employmentType, job.location].filter(Boolean).join(" ／ ")}
                </span>
              </span>
              {(job.isSample || job.isProvisional) && (
                <span className="shrink-0 rounded-full bg-[var(--color-accent-500)]/15 px-2 py-0.5 text-[10px] text-[var(--color-accent-600)]">
                  {job.isSample ? "サンプル" : "仮"}
                </span>
              )}
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button href="/recruit" variant="secondary">
            View more
          </Button>
        </div>
      </Container>
    </section>
  );
}
