import { Link } from 'react-router'

type AccountSecurityPageProps = {
  email: string | null
}

export function AccountSecurityPage({ email }: AccountSecurityPageProps) {
  return (
    <div className="space-y-6 px-6 py-6">
      <section aria-labelledby="account-info-heading">
        <h2 id="account-info-heading" className="mb-3 font-bold">
          가입 정보
        </h2>
        <dl className="divide-y divide-neutral-200 rounded-2xl bg-white border border-[#E8CFAC]">
          <div className="flex items-center justify-between gap-3 px-4 py-4">
            <div className="min-w-0">
              <dt className="font-medium">가입 이메일</dt>
              <dd className="mt-1 break-all text-sm text-neutral-600">
                {email ?? '이메일 정보를 확인할 수 없어요.'}
              </dd>
            </div>
            <span className="shrink-0 text-xs text-accent">인증 완료</span>
          </div>
          <div className="px-4 py-4">
            <dt className="font-medium">로그인 방식</dt>
            <dd className="mt-1 text-sm text-neutral-600">이메일과 비밀번호</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="security-heading">
        <h2 id="security-heading" className="mb-3 font-bold">
          보안 설정
        </h2>
        <Link
          to="/mypage/password-change"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8CFAC] bg-white px-4 py-4"
        >
          <div>
            <span className="font-medium">비밀번호 변경</span>
            <p className="mt-1 text-sm text-neutral-600">
              현재 비밀번호를 확인하고 새 비밀번호로 변경해요.
            </p>
          </div>
          <span aria-hidden="true">›</span>
        </Link>
      </section>
      <Link
        to="/mypage/withdrawal"
        className="mt-3 block text-center text-sm text-neutral-400 underline underline-offset-4"
      >
        회원탈퇴를 하시겠습니까?
      </Link>
    </div>
  )
}