import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi } from 'vitest';
import { ItemsSection } from '../ItemsSection';
import type { ProjectSettings, WallItem } from '../../../types';

const baseSettings: ProjectSettings = {
  unit: 'inches',
  wallMaterial: 'drywall',
  mountingType: 'floating',
  alignment: 'center',
  noUtilityZonesConfirmed: true,
};

const baseWall = { width: 120, height: 96 };

function renderWithItem(item: WallItem, onUpdateItem = vi.fn()) {
  render(
    <ItemsSection
      shelves={[item]}
      wall={baseWall}
      settings={baseSettings}
      onAddItem={vi.fn()}
      onRemoveItem={vi.fn()}
      onDuplicateItem={vi.fn()}
      onUpdateItem={onUpdateItem}
      onSettingsChange={vi.fn()}
    />,
  );
  return onUpdateItem;
}

describe('ItemsSection — Hanging Method dropdown', () => {
  test('lists every non-TV hanging method, including the no/low-drill options', () => {
    const item: WallItem = {
      id: 'art-1',
      type: 'artpiece',
      width: 20,
      height: 24,
      hangingMethod: 'wire',
    };
    renderWithItem(item);

    const select = screen.getByRole('combobox', { name: 'Hanging Method' });
    const optionValues = Array.from(select.querySelectorAll('option')).map(
      (o) => o.getAttribute('value'),
    );

    expect(optionValues).toEqual([
      'wire',
      'sawtooth',
      'keyhole',
      'french-cleat',
      'd-ring',
      'bracket',
      'picture-rail',
      'adhesive-strip',
      'monkey-hook',
      'gallery-track',
    ]);
  });

  test('TV items get a restricted hanging method list (no picture-rail/adhesive/monkey-hook/gallery-track)', () => {
    const item: WallItem = {
      id: 'tv-1',
      type: 'tv',
      width: 48,
      height: 28,
      hangingMethod: 'bracket',
    };
    renderWithItem(item);

    const select = screen.getByRole('combobox', { name: 'Hanging Method' });
    const optionValues = Array.from(select.querySelectorAll('option')).map(
      (o) => o.getAttribute('value'),
    );

    expect(optionValues).toEqual(['bracket', 'french-cleat', 'keyhole']);
    expect(optionValues).not.toContain('picture-rail');
    expect(optionValues).not.toContain('adhesive-strip');
    expect(optionValues).not.toContain('monkey-hook');
    expect(optionValues).not.toContain('gallery-track');
  });

  test.each([
    ['picture-rail', 'Picture Rail (no drilling)'],
    ['adhesive-strip', 'Adhesive Strips (no holes)'],
    ['monkey-hook', 'Self-Piercing Hook (no pre-drill)'],
    ['gallery-track', 'Gallery Track System'],
  ])(
    'selecting "%s" calls onUpdateItem with the correct hangingMethod',
    async (value, label) => {
      const item: WallItem = {
        id: 'poster-1',
        type: 'poster',
        width: 18,
        height: 24,
        hangingMethod: 'wire',
      };
      const onUpdateItem = renderWithItem(item);
      const user = userEvent.setup();

      const select = screen.getByRole('combobox', { name: 'Hanging Method' });
      await user.selectOptions(select, screen.getByRole('option', { name: label }));

      expect(onUpdateItem).toHaveBeenCalledWith('poster-1', {
        hangingMethod: value,
      });
    },
  );
});
