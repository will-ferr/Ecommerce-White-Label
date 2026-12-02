import type { NavItem } from './context'

export interface NavSection {
  title?: string
  items: NavItem[]
}

/**
 * Groups the menu links in the order they were declared, leaving out the ones
 * the signed-in person has no permission to open.
 */
export function navSections(items: NavItem[], can: (permission: string) => boolean): NavSection[] {
  const sections: NavSection[] = []
  for (const item of items) {
    if (item.permission && !can(item.permission)) continue
    let section = sections.find((candidate) => candidate.title === item.group)
    if (!section) {
      section = { title: item.group, items: [] }
      sections.push(section)
    }
    section.items.push(item)
  }
  return sections
}
