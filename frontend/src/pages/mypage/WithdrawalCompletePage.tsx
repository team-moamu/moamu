import { Link } from 'react-router'
import sadMu from '../../assets/images/sad_mu.png'

export function WithdrawalCompletePage() {
  return (
    <div className="flex flex-1 flex-col px-6 pb-28 text-[#493725]">
      <section className="flex flex-1 flex-col items-center justify-center text-center">
        <img
          src={sadMu}
          alt=""
          className="h-[160px] w-[160px] object-contain"
        />

        <h2 className="mt-6 font-[family-name:var(--font-title)] text-[24px] leading-[36px]">
          회원 탈퇴가 완료됐어요.
        </h2>

        <p className="mt-3 text-sm leading-6">
          그동안 모아뮤와 함께해 주셔서 감사해요.
          <br />
          다시 만날 날을 기다릴게요.
        </p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[430px] bg-white px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Link
          to="/login"
          replace
          className="button button--primary button--full h-[52px]"
        >
          로그인 화면으로
        </Link>
      </div>
    </div>
  )
}