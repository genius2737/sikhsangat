import { useLocalSearchParams } from 'expo-router';
import { TutorPlayScreen } from '@/harmonium/tutor/screens';

export default function TutorPlayRoute() {
  const { level, practice } = useLocalSearchParams<{ level?: string; practice?: string }>();
  return <TutorPlayScreen levelId={String(level || '')} practice={practice === '1'} />;
}
