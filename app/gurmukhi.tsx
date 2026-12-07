import { Redirect } from 'expo-router';

// The old Learn Gurmukhi address: it is now Alphabet and sounds inside Learn Gurmukhi / Punjabi.
export default function Gurmukhi() {
  return <Redirect href="/learn/letters" />;
}
