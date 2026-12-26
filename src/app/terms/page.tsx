import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalList, LegalSection, SupportContact } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service | onSwap',
  description: 'The terms that apply when you deposit, buy or sell Pi on onSwap.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      keyPoints={[
        'You trade with other users, not with onSwap. Local currency payments go directly between buyer and seller.',
        'Pi you deposit is held by onSwap in an app wallet. There is currently no withdrawal feature, so deposit only what you plan to sell.',
        'Pi transfers cannot be reversed. Sellers should release Pi only after the money has arrived in their own account.',
        'If something goes wrong with an open order, raise a dispute in the app.',
      ]}
      related={{ href: '/privacy', label: 'Privacy Policy' }}
    >
      <LegalSection title="1. About these terms">
        <p>
          These terms are an agreement between you and onSwap (“onSwap”, “we”, “us”). They apply whenever you use
          the onSwap app. By signing in or using onSwap, you accept them. If you do not agree, please do not use the app.
        </p>
        <p>
          onSwap is an independent app. It is not operated, endorsed or guaranteed by Pi Network or the Pi Core Team.
          Your Pi account, Pi Wallet and Pi Browser are covered by Pi Network’s own terms.
        </p>
      </LegalSection>

      <LegalSection title="2. Who can use onSwap">
        <p>You may use onSwap only if:</p>
        <LegalList items={[
          'you are at least 18 years old and able to enter into a binding agreement;',
          'you sign in with your own Pi account;',
          'buying, selling and holding Pi is lawful where you live; and',
          'you are not subject to sanctions or otherwise barred from using the service.',
        ]} />
        <p>
          You are responsible for activity on your account. onSwap will never ask for your Pi Wallet passphrase.
          Do not share it with anyone, including someone claiming to be from onSwap.
        </p>
      </LegalSection>

      <LegalSection title="3. What onSwap does">
        <p>
          onSwap lets users post ads to buy or sell Pi, agree on orders, chat, and hold the seller’s Pi in escrow while
          the buyer pays. We are not the buyer or seller in these trades, and we do not receive, hold or send
          the local currency.
        </p>
        <p>
          onSwap is not a bank. Balances earn no interest and are not covered by deposit insurance. Nothing in the app is
          financial, investment, legal or tax advice. Market prices come from a third party, may be delayed or
          unavailable, and are for information only. Users set the prices in their own ads.
        </p>
        <p>
          With Express, we choose another user, an “Express trader”, for you and set the price from a third-party market price plus or
          minus a margin. Express traders trade with their own Pi and their own money, and keep the margin. You see the price and total before you confirm.
          We do not promise that a trader will be available or how quickly an order will finish.
        </p>
      </LegalSection>

      <LegalSection title="4. Deposits and your in-app balance">
        <LegalList items={[
          'When you deposit, Pi moves from your Pi Wallet to a wallet controlled by onSwap. Your in-app balance is our record of the Pi we hold for you.',
          'Pi reserved for a sell ad or an open order appears as locked and cannot be used elsewhere until it is released or returned.',
          'There is currently no feature for withdrawing a balance to your own Pi Wallet. Deposit only what you intend to sell. If you need help with a remaining balance, contact us.',
          'A deposit is credited after the Pi payment is confirmed. Interrupted payments may take longer to appear.',
        ]} />
      </LegalSection>

      <LegalSection title="5. Fees">
        <p>
          We charge a platform fee on deposits, currently 1% of the amount deposited. The deposit screen shows the fee and
          the amount you will receive before you confirm. If the fee changes, the new rate applies only to later deposits.
        </p>
        <p>
          Your bank, payment provider or Pi Network may charge fees of their own. The deposit fee is not returned
          if an ad or order is later cancelled, unless the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="6. Posting ads">
        <p>
          Your ads must be accurate, and you must be willing and able to complete orders on the price, limits and payment
          method shown. Any terms you add to an ad cannot override these terms. We may remove ads that are misleading,
          unlawful or harmful to other users.
        </p>
      </LegalSection>

      <LegalSection title="7. If you are buying Pi">
        <LegalList items={[
          'Pay the exact amount to the account shown on the order, within the payment window.',
          'Pay from an account in your own name. Do not use someone else’s account.',
          'Mark the order as paid only after you have actually sent the money.',
          'If the payment window has passed, do not pay until the seller confirms in the order chat. An order is not cancelled automatically when the time runs out.',
          'Check your Pi wallet address before you order. Pi sent to an incorrect address you provided cannot be recovered.',
        ]} />
      </LegalSection>

      <LegalSection title="8. If you are selling Pi">
        <LegalList items={[
          'Provide a payment account that is in your own name and that you control.',
          'Check your bank or payment account directly before releasing Pi. Do not rely on screenshots, messages or the buyer’s word.',
          'Once the full payment has arrived, release the Pi promptly.',
          'Releasing sends Pi to the buyer’s wallet on the Pi blockchain. It is final and we cannot reverse it.',
        ]} />
      </LegalSection>

      <LegalSection title="9. Cancelling an order">
        <p>
          Either party can cancel while the order is awaiting payment. Once the buyer has marked it as paid, neither party can
          cancel, and any problem must be raised as a dispute. When an order is cancelled, the Pi held for it is
          returned to the seller’s balance or ad.
        </p>
        <p>
          On Express orders, the seller can cancel only after the buyer’s time to pay has run out, because the buyer’s payment may already be on its way. The buyer has 15 more minutes to mark the order as paid. After that, a buyer who did pay
          must raise a dispute instead, unless the order was already cancelled. You can have one unfinished Express order at a time. We may pause Express when the market price moves sharply.
        </p>
        <p>
          If you are the buyer, never cancel after sending money. Mark the order as paid instead. You can then raise a dispute if
          there is a problem.
        </p>
      </LegalSection>

      <LegalSection title="10. Disputes between users">
        <p>
          Either party can raise a dispute once the order is marked as paid. While it is awaiting payment, only the seller
          can. The order’s Pi stays locked during the review. We aim to start reviewing disputes within 24 hours, but resolving one can take longer.
        </p>
        <p>
          We may review the order details and chat and ask either party for evidence, such as a payment receipt or bank
          statement. Based on what is available, we may release the Pi to the buyer or return it to the seller. If you do
          not respond, we may decide without your input. We cannot recover local currency sent outside the app.
        </p>
        <p>Our decision settles how the Pi in escrow is handled. It does not take away any legal rights you have.</p>
      </LegalSection>

      <LegalSection title="11. What is not allowed">
        <p>You must not:</p>
        <LegalList items={[
          'commit fraud, use stolen funds, launder money, finance terrorism or evade sanctions;',
          'mark an order as paid when it is not, use fake receipts, or reverse a payment after receiving Pi;',
          'impersonate anyone, trade for someone else, or use another person’s account;',
          'harass, threaten or deceive other users, or misuse their personal or payment details;',
          'persuade users to complete an onSwap order outside the escrow process; or',
          'interfere with the app, exploit errors, or access accounts or data without permission.',
        ]} />
      </LegalSection>

      <LegalSection title="12. Suspension and closing your account">
        <p>
          We may limit or suspend an account, or hold a transaction, where we reasonably believe it is needed to investigate
          fraud, protect users, comply with the law or address a serious breach of these terms. Where the law allows, we
          will tell you why.
        </p>
        <p>
          You can stop using onSwap at any time. To close your account, first complete or cancel your open orders and ads, then
          contact us. Closing an account does not by itself remove your right to Pi that is lawfully yours.
        </p>
      </LegalSection>

      <LegalSection title="13. Risks">
        <LegalList items={[
          'The price of Pi can change quickly, and you may lose money.',
          'Other users may pay late, make mistakes or act dishonestly. Ratings and trade counts do not guarantee good conduct.',
          'Pi Network, blockchain, bank or internet outages can delay or prevent a transaction.',
          'Laws on digital assets can change and may affect whether onSwap is available to you.',
        ]} />
        <p>You are responsible for any taxes due on your trades.</p>
      </LegalSection>

      <LegalSection title="14. Our responsibility to you">
        <p>
          We aim to provide a reliable service, but onSwap is provided “as available” and we cannot promise it will always
          be uninterrupted or free of errors. Some features shown in the app may be previews that are not yet available.
        </p>
        <p>
          To the extent the law allows, we are not responsible for losses caused by other users, by payments made outside
          the app, by incorrect details you provide, by changes in the price of Pi, or by services we do not control.
        </p>
        <p>
          Nothing in these terms excludes liability that cannot legally be excluded, including for our own fraud, or
          removes consumer rights you have under the law where you live.
        </p>
      </LegalSection>

      <LegalSection title="15. Privacy">
        <p>
          Our <Link href="/privacy" className="underline" style={{ color: 'var(--text-primary)' }}>Privacy Policy</Link>{' '}
          explains what information we collect, who can see it and the choices you have.
        </p>
      </LegalSection>

      <LegalSection title="16. Changes to these terms">
        <p>
          We may update these terms as the app or the law changes. We will post the new version here with a new effective
          date and will give notice in the app of significant changes. Orders already open continue under the terms
          that applied when they were created, unless the law requires otherwise.
        </p>
      </LegalSection>

      <LegalSection title="17. Contact">
        <p>For questions, complaints or help with an order, contact <SupportContact />. Include your order ID if you have one.</p>
      </LegalSection>
    </LegalPage>
  );
}
