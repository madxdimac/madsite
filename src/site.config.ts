// Phase 1 placeholder site settings. In Phase 2 these move to the profile
// singleton (src/content/site/profile.yaml, see PLAN.md §4).
export const site = {
  name: 'Your Name',
  initials: 'yn',
  description: 'Data science, game development and D&D.',
  // Leave a link empty to hide it.
  links: {
    linkedin: '',
    github: '',
    itch: '',
  },
};

export type Section = 'home' | 'pro' | 'personal' | 'games';

export const nav: { id: Section; label: string; href: string; icon: string }[] = [
  { id: 'pro', label: 'Professional', href: '/pro/', icon: 'tabler:briefcase' },
  { id: 'personal', label: 'Personal', href: '/personal/', icon: 'tabler:sparkles' },
  { id: 'games', label: 'Games', href: '/games/', icon: 'tabler:device-gamepad-2' },
];
