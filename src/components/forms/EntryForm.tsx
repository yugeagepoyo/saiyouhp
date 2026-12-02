"use client";

import { useActionState, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE_STANDARD } from "@/lib/motion";
import { submitEntryForm } from "@/app/entry/actions";
import { initialActionState } from "@/lib/formErrors";
import { ConsentBox, ENTRY_PRIVACY_TEXT } from "./ConsentBox";
import { TurnstileWidget } from "./TurnstileWidget";
import { labelClass, inputClass, requiredMark } from "./fieldStyles";
import {
  genderOptions,
  contactTimeOptions,
  experienceOptions,
  workLocationOptions,
  CONTACT_TIME_ANYTIME_VALUE,
} from "@/data/entryFormOptions";
import type { Job } from "@/data/jobs";

// 添付はPDFのみ。サーバー側（src/app/entry/actions.ts）でも同じ条件で検証している。
const ACCEPTED_FILE_TYPES = "application/pdf,.pdf";

// フリガナは全角カタカナのみ（長音符・中点・スペースは許可）。サーバー側と同じ条件。
const KANA_PATTERN = /^[ァ-ヶー・　 ]+$/;
const KANA_MESSAGE = "全角カタカナで入力してください";
type KanaField = "lastNameKana" | "firstNameKana";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return <p className="mt-1 text-xs text-red-600">{messages[0]}</p>;
}

export function EntryForm({ jobs, initialJobSlug }: { jobs: Job[]; initialJobSlug?: string }) {
  const [consent, setConsent] = useState(false);
  const [contactTime, setContactTime] = useState<string[]>([]);
  const [kanaErrors, setKanaErrors] = useState<Partial<Record<KanaField, string>>>({});
  // 書類の添付欄は初期状態では閉じておく（応募のハードルを下げるため）。
  const [filesOpen, setFilesOpen] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  const [state, formAction, isPending] = useActionState(submitEntryForm, initialActionState);
  // 添付エラーが返ってきたときは、閉じたままだとエラー文が見えないため必ず開く。
  const showFiles =
    filesOpen || Boolean(state.errors?.resumeFile) || Boolean(state.errors?.careerFile);

  /**
   * 入力確定時（blur・IMEの変換確定時）に判定する。
   * 変換中の「ひらがな」で一瞬エラーが出るのを避けるため、onChange では
   * すでに出ているエラーを消す方向にだけ再判定する。
   */
  function validateKana(field: KanaField, value: string, onlyClear = false) {
    const trimmed = value.trim();
    const invalid = trimmed.length > 0 && !KANA_PATTERN.test(trimmed);
    setKanaErrors((prev) => {
      if (onlyClear && !prev[field]) return prev;
      return { ...prev, [field]: invalid ? KANA_MESSAGE : undefined };
    });
  }

  function kanaFieldProps(field: KanaField) {
    return {
      onBlur: (e: React.FocusEvent<HTMLInputElement>) => validateKana(field, e.target.value),
      onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) =>
        validateKana(field, e.currentTarget.value),
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => validateKana(field, e.target.value, true),
    };
  }

  function toggleContactTime(value: string) {
    setContactTime((prev) => {
      // 「いつでも可能」を選ぶと他の時間帯はすべて解除し、他の時間帯を選ぶと「いつでも可能」は解除する。
      if (value === CONTACT_TIME_ANYTIME_VALUE) {
        return prev.includes(value) ? [] : [value];
      }
      const withoutAnytime = prev.filter((v) => v !== CONTACT_TIME_ANYTIME_VALUE);
      return withoutAnytime.includes(value)
        ? withoutAnytime.filter((v) => v !== value)
        : [...withoutAnytime, value];
    });
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.message}</p>
      )}

      <div>
        <label htmlFor="job" className={labelClass}>
          希望職種{requiredMark}
        </label>
        <select id="job" name="job" required defaultValue={initialJobSlug ?? ""} className={inputClass}>
          <option value="" disabled>
            選択してください
          </option>
          {jobs.map((job) => (
            <option key={job.slug} value={job.slug}>
              {job.title}
            </option>
          ))}
          <option value="undecided">まだ決まっていない</option>
        </select>
        <FieldError messages={state.errors?.job} />
      </div>

      <div>
        <p className={labelClass}>
          経験有無{requiredMark}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:w-72">
          {experienceOptions.map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-center gap-2 py-2 text-sm text-[var(--color-ink-900)]"
            >
              <input
                type="radio"
                name="experience"
                value={o.value}
                required
                className="h-4 w-4 accent-[var(--color-ink-900)]"
              />
              {o.label}
            </label>
          ))}
        </div>
        <FieldError messages={state.errors?.experience} />
      </div>

      <div>
        <label htmlFor="workLocation" className={labelClass}>
          希望勤務地{requiredMark}
        </label>
        <select id="workLocation" name="workLocation" required defaultValue="" className={inputClass}>
          <option value="" disabled>
            選択してください
          </option>
          {workLocationOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <FieldError messages={state.errors?.workLocation} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="lastName" className={labelClass}>
            姓{requiredMark}
          </label>
          <input id="lastName" name="lastName" type="text" required className={inputClass} />
          <FieldError messages={state.errors?.lastName} />
        </div>
        <div>
          <label htmlFor="firstName" className={labelClass}>
            名{requiredMark}
          </label>
          <input id="firstName" name="firstName" type="text" required className={inputClass} />
          <FieldError messages={state.errors?.firstName} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="lastNameKana" className={labelClass}>
            フリガナ（セイ）{requiredMark}
          </label>
          <input
            id="lastNameKana"
            name="lastNameKana"
            type="text"
            required
            className={inputClass}
            {...kanaFieldProps("lastNameKana")}
          />
          <FieldError
            messages={kanaErrors.lastNameKana ? [kanaErrors.lastNameKana] : state.errors?.lastNameKana}
          />
        </div>
        <div>
          <label htmlFor="firstNameKana" className={labelClass}>
            フリガナ（メイ）{requiredMark}
          </label>
          <input
            id="firstNameKana"
            name="firstNameKana"
            type="text"
            required
            className={inputClass}
            {...kanaFieldProps("firstNameKana")}
          />
          <FieldError
            messages={kanaErrors.firstNameKana ? [kanaErrors.firstNameKana] : state.errors?.firstNameKana}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="birthDate" className={labelClass}>
            生年月日{requiredMark}
          </label>
          <input id="birthDate" name="birthDate" type="date" required className={inputClass} />
          <FieldError messages={state.errors?.birthDate} />
        </div>
        <div>
          <label htmlFor="gender" className={labelClass}>
            性別{requiredMark}
          </label>
          <select id="gender" name="gender" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              選択してください
            </option>
            {genderOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <FieldError messages={state.errors?.gender} />
        </div>
      </div>

      <div>
        <p className={labelClass}>連絡先{requiredMark}</p>
        <p className="-mt-1 mb-3 text-xs text-[var(--color-ink-500)]">
          電話番号・メールアドレスのいずれかは必ずご入力ください。
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tel" className={labelClass}>
              電話番号
              <span className="ml-2 text-xs font-normal text-[var(--color-ink-500)]">※ハイフン無し</span>
            </label>
            <input id="tel" name="tel" type="tel" inputMode="numeric" className={inputClass} />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>
              メールアドレス
            </label>
            <input id="email" name="email" type="email" className={inputClass} />
            <FieldError messages={state.errors?.email} />
          </div>
        </div>
        <FieldError messages={state.errors?.contact} />
      </div>

      <div>
        <p className={labelClass}>連絡可能時間（複数選択可）</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {contactTimeOptions.map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-center gap-2 py-2 text-sm text-[var(--color-ink-900)]"
            >
              <input
                type="checkbox"
                name="contactTime"
                value={o.value}
                checked={contactTime.includes(o.value)}
                onChange={() => toggleContactTime(o.value)}
                className="h-4 w-4 accent-[var(--color-accent-500)]"
              />
              {o.label}
            </label>
          ))}
        </div>
      </div>

      {/* 応募のハードルを下げるため、添付欄は初期状態では閉じておく。
          添付は任意で、閉じたままでも送信できる（必須にはしない）。 */}
      <div>
        <p className="text-sm font-medium text-[var(--color-ink-900)]">
          履歴書・職務経歴書はお持ちですか？
        </p>
        <p className="jp-pretty mt-2 text-sm leading-relaxed text-[var(--color-ink-700)]">
          まずはエントリーだけでも大丈夫です。
          <br />
          履歴書・職務経歴書をお持ちの場合は、添付いただくと選考がスムーズに進みます。
        </p>

        <button
          type="button"
          onClick={() => setFilesOpen((open) => !open)}
          aria-expanded={showFiles}
          aria-controls="entry-files"
          className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-sm border border-[var(--color-paper-200)] px-5 py-3 text-sm font-medium text-[var(--color-ink-900)] transition-colors hover:border-[var(--color-accent-600)] hover:text-[var(--color-accent-600)]"
        >
          書類を添付する
          {/* 展開後は＋を45度回して×に見せる。 */}
          <motion.span
            aria-hidden
            className="text-lg leading-none"
            animate={{ rotate: showFiles ? 45 : 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE_STANDARD }}
          >
            ＋
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {showFiles && (
            <motion.div
              id="entry-files"
              key="entry-files"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: { duration: reduceMotion ? 0 : 0.35, ease: EASE_STANDARD },
                opacity: { duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : 0.12 },
              }}
              className="overflow-hidden"
            >
              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="resumeFile" className={labelClass}>
                    履歴書の添付（任意）
                  </label>
                  <input
                    id="resumeFile"
                    name="resumeFile"
                    type="file"
                    accept={ACCEPTED_FILE_TYPES}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-[var(--color-ink-500)]">PDFのみ、10MBまで</p>
                  <FieldError messages={state.errors?.resumeFile} />
                </div>

                <div>
                  <label htmlFor="careerFile" className={labelClass}>
                    職務経歴書の添付（任意）
                  </label>
                  <input
                    id="careerFile"
                    name="careerFile"
                    type="file"
                    accept={ACCEPTED_FILE_TYPES}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-[var(--color-ink-500)]">PDFのみ、10MBまで</p>
                  <FieldError messages={state.errors?.careerFile} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div>
        <label htmlFor="remarks" className={labelClass}>
          その他特記事項
        </label>
        <textarea id="remarks" name="remarks" rows={4} className={inputClass} />
        <FieldError messages={state.errors?.remarks} />
      </div>

      <ConsentBox id="entry-consent" checked={consent} onChange={setConsent} text={ENTRY_PRIVACY_TEXT} />

      <TurnstileWidget />

      <button
        type="submit"
        disabled={!consent || isPending}
        className="w-full rounded-full bg-[var(--color-accent-600)] py-3.5 text-sm font-semibold text-[var(--color-paper-050)] transition-opacity disabled:opacity-40"
      >
        {isPending ? "送信中..." : "エントリーを送信する"}
      </button>
    </form>
  );
}
