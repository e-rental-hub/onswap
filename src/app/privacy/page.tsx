import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalList, LegalSection, SupportContact } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy | onSwap',
  description: 'What information onSwap collects, who can see it and the choices you have.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      keyPoints={[
        'We use your information to run your account, complete trades and resolve disputes. We do not sell it.',
        'Your payment account details are shown only to the person you trade with, once an order is placed.',
        'Order chat is stored and may be reviewed in a dispute. Do not share passwords, PINs or your wallet passphrase.',
        'Pi transfers are recorded on a public blockchain and cannot be deleted.',
      ]}
      related={{ href: '/terms', label: 'Terms of Service' }}
    >
      <LegalSection title="1. About this policy">
        <p>
          This policy explains how onSwap (“onSwap”, “we”, “us”) handles personal information when you use the app.
          onSwap is independent of Pi Network, which handles your Pi account under its own privacy policy.
        </p>
      </LegalSection>

      <LegalSection title="2. Information we collect">
        <LegalList items={[
          <><strong>Pi account:</strong> your Pi user ID, username and, with your permission, wallet address. We never receive your Pi password or wallet passphrase.</>,
          <><strong>Profile:</strong> your display name, preferred currency, verification status, rating, trade counts and the date you joined.</>,
          <><strong>Payment accounts:</strong> the account name, account number, bank name and label you save.</>,
          <><strong>Pi wallets:</strong> the wallet addresses and labels you save.</>,
          <><strong>Trading activity:</strong> your ads, orders, prices, amounts, and cancellation or dispute reasons.</>,
          <><strong>Balance and transactions:</strong> deposits, fees, locked and released Pi, and Pi payment and blockchain transaction IDs.</>,
          <><strong>Messages:</strong> what you send in order chat and any evidence you provide in a dispute.</>,
          <><strong>Contact details:</strong> an email address or phone number, if you choose to provide one.</>,
          <><strong>Notifications:</strong> your alert preferences and, if you turn on push alerts, a token that identifies your device.</>,
          <><strong>Technical records:</strong> logs of requests, errors and account activity, which can include your username, user ID, or payment and wallet details.</>,
        ]} />
      </LegalSection>

      <LegalSection title="3. How we use it">
        <p>We use this information to:</p>
        <LegalList items={[
          'sign you in and run your account, as needed to provide the service you asked for;',
          'process deposits, show ads, hold Pi in escrow and complete orders, for the same reason;',
          'send alerts you have chosen to receive, with your consent;',
          'review disputes, prevent fraud, fix faults and keep onSwap secure, based on our legitimate interest in a safe service; and',
          'keep records and respond to lawful requests where the law requires it.',
        ]} />
        <p>
          We do not sell your personal information or use it for advertising, and we do not currently use analytics or
          advertising trackers.
        </p>
      </LegalSection>

      <LegalSection title="4. What other people can see">
        <LegalList items={[
          <><strong>Anyone viewing your ads</strong>, including people who are not signed in, may see your username, display name, rating, trade counts, verification status, and the price, limits and terms of the ad. Your payment account and wallet address are not shown.</>,
          <><strong>If you are an Express trader</strong>, the people who run Express can see your available Pi, completed and late Express orders, and margin earned.</>,
          <><strong>The other person in an order</strong> can also see your Pi user ID, the order chat, and the payment account and wallet address used.</>,
          <><strong>Anyone on the internet</strong> can see Pi blockchain transfers. When Pi is released, the record includes the wallet addresses, the amount, the time and a reference to your order. It is permanent.</>,
        ]} />
        <p>Use other users’ details only to complete your trade.</p>
      </LegalSection>

      <LegalSection title="5. Who we share it with">
        <LegalList items={[
          <><strong>Pi Network</strong>, to verify your sign-in, process payments and submit transfers.</>,
          <><strong>Hosting and database providers</strong> that store and run the service for us.</>,
          <><strong>Message providers:</strong> an email delivery service and Google Firebase for push alerts, only for the channels you use.</>,
          <><strong>Google Fonts</strong>, which receives your IP address and browser details when the app loads its fonts.</>,
          <><strong>Authorities, courts or advisers</strong>, where the law requires it or it is needed to investigate fraud or protect legal rights.</>,
          <><strong>A new operator</strong>, if onSwap is transferred, subject to this policy.</>,
        ]} />
        <p>
          Market prices come from CoinGecko. Our server requests them, so your details are not sent to CoinGecko.
        </p>
        <p>
          Some of these providers may process information outside your country. Where the law requires safeguards for
          those transfers, we will use them.
        </p>
      </LegalSection>

      <LegalSection title="6. Cookies and device storage">
        <LegalList items={[
          <><strong>Sign-in cookie:</strong> keeps you signed in and expires after one day. The app needs it to work.</>,
          <><strong>Theme setting:</strong> remembers light or dark mode on your device.</>,
        ]} />
        <p>
          If you turn on push alerts, Firebase also stores information on your device to deliver them. Pi Browser and the
          Pi sign-in tools may use storage of their own under Pi Network’s policy.
        </p>
      </LegalSection>

      <LegalSection title="7. How long we keep it">
        <p>
          We keep account information while your account is open. We keep orders, chat and transaction records for as
          long as needed to resolve disputes, prevent fraud and meet legal obligations, including after an account closes.
        </p>
        <p>
          You can remove saved payment accounts and wallets in your profile. Copies already attached to ads and
          orders stay with those records. We cannot change or delete information on the Pi blockchain.
        </p>
      </LegalSection>

      <LegalSection title="8. Your choices and rights">
        <p>
          You can manage saved accounts, wallets, currency and notification settings in your profile. Depending
          on where you live, you may also have the right to:
        </p>
        <LegalList items={[
          'ask for a copy of your information;',
          'have it corrected or deleted;',
          'object to or limit how we use it;',
          'receive it in a portable format; and',
          'withdraw consent, without affecting earlier use.',
        ]} />
        <p>
          There is no delete account button in the app yet. To close your account or make any other request, contact{' '}
          <SupportContact />. We may need to confirm that the account is yours, and we may have to keep some records by law.
        </p>
        <p>
          You can also complain to your data protection authority. In Nigeria this is the Nigeria Data Protection
          Commission, and in Kenya it is the Office of the Data Protection Commissioner.
        </p>
      </LegalSection>

      <LegalSection title="9. Security">
        <p>
          We limit access to account functions to signed-in users and use Pi Network to confirm who you are. Order chat
          is not end-to-end encrypted. No service is completely secure, so contact us promptly if you notice activity you do
          not recognise. If a breach affects your information, we will notify you and the authorities where the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="10. Children">
        <p>
          onSwap is for people aged 18 and over. We do not knowingly collect information from children. If you
          believe a child has used onSwap, please contact us.
        </p>
      </LegalSection>

      <LegalSection title="11. Changes to this policy">
        <p>
          We will post updates here with a new effective date and give notice in the app of significant changes.
        </p>
      </LegalSection>

      <LegalSection title="12. Contact">
        <p>
          For privacy questions or requests, contact <SupportContact />. See also our{' '}
          <Link href="/terms" className="underline" style={{ color: 'var(--text-primary)' }}>Terms of Service</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
