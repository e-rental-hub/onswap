import { redirect } from 'next/navigation';

// Express is not ready yet, so old links go to the market
export default function ExpressPage() {
  redirect('/p2p');
}
