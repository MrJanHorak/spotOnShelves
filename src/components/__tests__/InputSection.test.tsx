import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi } from 'vitest';
import { InputSection } from '../InputSection';
import type { ProjectSettings } from '../../types';

const baseSettings: ProjectSettings = {
  unit: 'inches',
  wallMaterial: 'drywall',
  mountingType: 'floating',
  alignment: 'center',
  noUtilityZonesConfirmed: true,
};

const baseWall = { width: 120, height: 96 };

function renderInputSection(
  settings: ProjectSettings = baseSettings,
  onSettingsChange = vi.fn(),
) {
  render(
    <InputSection
      wall={baseWall}
      shelves={[]}
      obstructions={[]}
      settings={settings}
      onWallChange={vi.fn()}
      onShelvesChange={vi.fn()}
      onObstructionsChange={vi.fn()}
      onSettingsChange={onSettingsChange}
    />,
  );
  return onSettingsChange;
}

describe('InputSection — Mounting Type dropdown', () => {
  test('lists all four mounting types, including ceiling-suspended', () => {
    renderInputSection();

    const select = screen.getByRole('combobox', { name: 'Mounting Type' });
    const optionValues = Array.from(select.querySelectorAll('option')).map(
      (o) => o.getAttribute('value'),
    );

    expect(optionValues).toEqual([
      'floating',
      'bracketed',
      'l-bracket',
      'ceiling-suspended',
    ]);
  });

  test('selecting Ceiling Suspended updates settings.mountingType', async () => {
    const onSettingsChange = renderInputSection();
    const user = userEvent.setup();

    const select = screen.getByRole('combobox', { name: 'Mounting Type' });
    await user.selectOptions(
      select,
      screen.getByRole('option', { name: 'Ceiling Suspended (cable/rod)' }),
    );

    expect(onSettingsChange).toHaveBeenCalledWith(
      expect.objectContaining({ mountingType: 'ceiling-suspended' }),
    );
  });

  test('Wall Material dropdown still lists all four materials unaffected by mounting type', () => {
    renderInputSection({ ...baseSettings, mountingType: 'ceiling-suspended' });

    const select = screen.getByRole('combobox', { name: 'Wall Material' });
    const optionValues = Array.from(select.querySelectorAll('option')).map(
      (o) => o.getAttribute('value'),
    );

    expect(optionValues).toEqual(['drywall', 'plaster', 'concrete', 'brick']);
  });
});
