import { Fragment } from 'react';
import { Text, View } from 'react-native';

import { ScreenHeader } from '@/components/ScreenHeader';
import { ScreenTemplate } from '@/components/ScreenTemplate';
import { describeDateWithoutWeekday } from '@/domain/dateWording';
import { privacyStatement } from '@/domain/privacyStatement';
import type { IsoDate } from '@/domain/types';
import { t } from '@/i18n';
import { colors, radii, spacing, textStyles } from '@/theme';

// The statement's nine sections, in Figma's order: each title with its paragraph.
const sections = [
  ['privacyStatement.whoTitle', 'privacyStatement.whoBody'],
  ['privacyStatement.dataTitle', 'privacyStatement.dataBody'],
  ['privacyStatement.purposeTitle', 'privacyStatement.purposeBody'],
  ['privacyStatement.groundsTitle', 'privacyStatement.groundsBody'],
  ['privacyStatement.estimatesTitle', 'privacyStatement.estimatesBody'],
  ['privacyStatement.retentionTitle', 'privacyStatement.retentionBody'],
  ['privacyStatement.sharingTitle', 'privacyStatement.sharingBody'],
  ['privacyStatement.rightsTitle', 'privacyStatement.rightsBody'],
  ['privacyStatement.under16Title', 'privacyStatement.under16Body'],
] as const;

// Figma's dividers between the sections are 1 point high.
const dividerHeight = 1;

type Props = {
  // The user's local day: the version line's date shows its year only in a later year (Decision 22).
  today: IsoDate;
  onBack: () => void;
};

// Figma's "Onboarding - Privacy statement": version 1.0 of the statement, opened from the consent screen
// and from Privacy (Decision 31). Its section titles are headings, so screen readers can jump between
// them, and its paragraphs can be copied, for example the e-mail address.
export function PrivacyStatementScreen({ today, onBack }: Props) {
  const date = describeDateWithoutWeekday(privacyStatement.date, today);
  return (
    <ScreenTemplate header={<ScreenHeader title={t('privacyStatement.title')} onBack={onBack} />}>
      <View
        style={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.l,
          paddingBottom: spacing.xxl,
          gap: spacing.l,
        }}
      >
        <Text style={[textStyles.body, { color: colors.primary.black, textAlign: 'center' }]}>
          {t('privacyStatement.intro')}
        </Text>
        <View
          style={{
            backgroundColor: colors.primary.white,
            borderRadius: radii.m,
            padding: spacing.xl,
            gap: spacing.l,
          }}
        >
          {sections.map(([title, body], index) => (
            <Fragment key={title}>
              {index > 0 ? (
                <View style={{ height: dividerHeight, backgroundColor: colors.layout.divider }} />
              ) : null}
              {/* Figma's 6 between a title and its paragraph, rounded up on the spacing scale. */}
              <View style={{ gap: spacing.s }}>
                <Text role="heading" style={[textStyles.label, { color: colors.text.main }]}>
                  {t(title)}
                </Text>
                <Text selectable style={[textStyles.body, { color: colors.primary.black }]}>
                  {t(body)}
                </Text>
              </View>
            </Fragment>
          ))}
        </View>
        <Text style={[textStyles.caption, { color: colors.text.abstract, textAlign: 'center' }]}>
          {t('privacyStatement.version', { version: privacyStatement.version, date: date.words })}
        </Text>
      </View>
    </ScreenTemplate>
  );
}
