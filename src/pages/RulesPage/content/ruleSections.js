export function getRuleSections(t) {
  return [
    {
      title: t('rules_section_general'),
      rules: [
        {
          title: t('rules_respect_title'),
          description: t('rules_respect_text'),
        },
        {
          title: t('rules_fair_play_title'),
          description: t('rules_fair_play_text'),
        },
        {
          title: t('rules_no_griefing_title'),
          description: t('rules_no_griefing_text'),
        },
        {
          title: t('rules_engagement_title'),
          description: t('rules_engagement_text'),
        },
      ],
    },
    {
      title: t('rules_section_communication'),
      rules: [
        {
          title: t('rules_language_title'),
          description: t('rules_language_text'),
        },
        { title: t('rules_safety_title'), description: t('rules_safety_text') },
        {
          title: t('rules_feedback_title'),
          description: t('rules_feedback_text'),
        },
      ],
    },
    {
      title: t('rules_section_building'),
      rules: [
        {
          title: t('rules_freedom_title'),
          description: t('rules_freedom_text'),
        },
        {
          title: t('rules_disruption_title'),
          description: t('rules_disruption_text'),
        },
        {
          title: t('rules_projects_title'),
          description: t('rules_projects_text'),
        },
      ],
    },
    {
      title: t('rules_section_enforcement'),
      rules: [
        {
          title: t('rules_moderation_title'),
          description: t('rules_moderation_text'),
        },
        {
          title: t('rules_consequences_title'),
          description: t('rules_consequences_text'),
        },
      ],
    },
  ]
}
