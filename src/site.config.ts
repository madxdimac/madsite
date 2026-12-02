// Site-wide settings that aren't content. The owner's name, links and skills
// live in the profile singleton: src/content/site/profile.yaml.
export const siteDescription = 'Data science, game development and D&D.';

export type Section = 'home' | 'pro' | 'personal' | 'games';

export const nav: { id: Section; label: string; href: string; icon: string }[] = [
  { id: 'pro', label: 'Professional', href: '/pro/', icon: 'tabler:briefcase' },
  { id: 'personal', label: 'Personal', href: '/personal/', icon: 'tabler:sparkles' },
  { id: 'games', label: 'Games', href: '/games/', icon: 'tabler:device-gamepad-2' },
];

// Game feedback form (PLAN.md §7.3). The form ID is public by design: it ends up
// in the page HTML. Change it here only.
export const feedback = {
  formspreeId: 'xbgoneew',
  get endpoint() {
    return `https://formspree.io/f/${this.formspreeId}`;
  },
};
