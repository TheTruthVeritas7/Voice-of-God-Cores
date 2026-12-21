import React from 'react';
import { TranslationDictionary } from '../data/translations';
import { KidsMode } from './KidsMode';

interface KidsModeViewProps {
  t: TranslationDictionary;
  onExitKidsMode: () => void;
}

export const KidsModeView: React.FC<KidsModeViewProps> = (props) => {
  return <KidsMode {...props} />;
};

export default KidsModeView;
