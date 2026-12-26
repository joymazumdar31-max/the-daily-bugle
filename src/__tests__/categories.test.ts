import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  CATEGORY_GROUPS,
  getCategoriesByGroup,
  getCategoryBySlug
} from '@/config/categories';

describe('Editorial Categories Taxonomy', () => {
  it('defines all 25 required editorial categories with unique slugs', () => {
    expect(CATEGORIES).toHaveLength(25);
    const slugs = new Set(CATEGORIES.map((c) => c.slug));
    expect(slugs.size).toBe(25);
  });

  it('organizes all 25 categories across 5 logical groups without orphans', () => {
    expect(CATEGORY_GROUPS).toHaveLength(5);
    const totalGrouped = CATEGORY_GROUPS.reduce(
      (sum, group) => sum + getCategoriesByGroup(group.id).length,
      0
    );
    expect(totalGrouped).toBe(25);
  });

  it('resolves key required categories by slug', () => {
    expect(getCategoryBySlug('world')?.name).toBe('World / Global News');
    expect(getCategoryBySlug('india')?.name).toBe('India');
    expect(getCategoryBySlug('artificial-intelligence')?.name).toBe('Artificial Intelligence');
    expect(getCategoryBySlug('crime-justice')?.name).toBe('Crime & Justice');
    expect(getCategoryBySlug('cryptocurrency')?.name).toBe('Cryptocurrency');
    expect(getCategoryBySlug('non-existent')).toBeUndefined();
  });
});
