import {
  approveAiDraftAction,
  discardAiDraftAction,
  rejectAiDraftAction,
} from "@/app/ai/actions";

const buttonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2";

async function approveFormAction(formData: FormData) {
  "use server";

  await approveAiDraftAction(formData);
}

async function rejectFormAction(formData: FormData) {
  "use server";

  await rejectAiDraftAction(formData);
}

async function discardFormAction(formData: FormData) {
  "use server";

  await discardAiDraftAction(formData);
}

export function AiReviewActions({ artifactId }: { artifactId: string }) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <form action={approveFormAction}>
        <input name="artifactId" type="hidden" value={artifactId} />
        <button
          className={`${buttonClassName} w-full bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-200`}
          type="submit"
        >
          Approve AI draft
        </button>
      </form>

      <form
        action={rejectFormAction}
        className="rounded-xl border border-amber-200 bg-amber-50 p-3"
      >
        <input name="artifactId" type="hidden" value={artifactId} />
        <p className="text-sm font-medium leading-6 text-amber-900">
          Reject this AI draft and keep it available for traceability.
        </p>
        <button
          className={`${buttonClassName} mt-3 w-full bg-amber-700 text-white hover:bg-amber-800 focus-visible:ring-amber-200`}
          type="submit"
        >
          Reject AI draft
        </button>
      </form>

      <form
        action={discardFormAction}
        className="rounded-xl border border-rose-200 bg-rose-50 p-3"
      >
        <input name="artifactId" type="hidden" value={artifactId} />
        <p className="text-sm font-medium leading-6 text-rose-900">
          Discard AI draft: Discard this AI draft? The artifact stays available
          for traceability and cannot be approved after discard in Phase 8.
        </p>
        <button
          className={`${buttonClassName} mt-3 w-full bg-rose-700 text-white hover:bg-rose-800 focus-visible:ring-rose-200`}
          type="submit"
        >
          Discard AI draft
        </button>
      </form>
    </div>
  );
}
