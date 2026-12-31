import { useEffect, useRef, useState } from 'react'
import { signupTerms } from './signupTerms'
import { SignupTermsContent } from './SignupTermsContent'

interface MyPageTermsModalProps {
  onClose: () => void
}

export function MyPageTermsModal({ onClose }: MyPageTermsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const [activeTerm, setActiveTerm] = useState<
    (typeof signupTerms)[number] | null
  >(null)

  // 모달 열기 및 닫기
  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()

    return () => dialog?.close()
  }, [])

  // 목록과 상세 화면 전환 시 제목으로 포커스 이동
  useEffect(() => {
    headingRef.current?.focus()
  }, [activeTerm])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="mypage-terms-title"
      onCancel={(event) => {
        event.preventDefault()

        if (activeTerm) {
          setActiveTerm(null)
        } else {
          onClose()
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-sm overflow-hidden rounded-3xl border-0 bg-white p-0 text-[#493725] backdrop:bg-black/40"
    >
      <div className="flex max-h-[80dvh] flex-col">
        {/* 모달 상단 */}
        <div className="flex items-center justify-between bg-[#FDF7EB] px-5 py-4">
          {activeTerm ? (
            <button
              type="button"
              onClick={() => setActiveTerm(null)}
              aria-label="약관 목록으로 돌아가기"
              className="h-8 w-8 text-2xl"
            >
              ‹
            </button>
          ) : (
            <span className="w-8" />
          )}

          <h2
            ref={headingRef}
            id="mypage-terms-title"
            tabIndex={-1}
            className="text-center text-lg font-bold outline-none"
          >
            {activeTerm ? activeTerm.title : '약관 및 개인정보'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="h-8 w-8 text-xl"
          >
            ×
          </button>
        </div>

        {/* 약관 목록 */}
        {!activeTerm && (
          <ul className="divide-y divide-[#E8CFAC] overflow-y-auto px-5 py-3">
            {signupTerms.map((term) => (
              <li key={term.title}>
                <button
                  type="button"
                  onClick={() => setActiveTerm(term)}
                  className="flex w-full items-center justify-between py-5 text-sm font-medium"
                >
                  <span>{term.title}</span>
                  <span aria-hidden="true" className="text-xl">
                    ›
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* 약관 상세 내용 */}
        {activeTerm && (
          <>
            <div
              role="region"
              aria-labelledby="mypage-terms-title"
              tabIndex={0}
              className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 text-caption leading-relaxed"
            >
              <SignupTermsContent title={activeTerm.title} readOnly />
            </div>

            <div className="px-5 pb-5">
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                className="button button--primary button--full"
              >
                확인
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}