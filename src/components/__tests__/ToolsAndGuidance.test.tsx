import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { ToolsAndGuidance } from '../ToolsAndGuidance';
import type { ProjectSettings, WallItem } from '../../types';

const baseSettings: ProjectSettings = {
  unit: 'inches',
  wallMaterial: 'drywall',
  mountingType: 'floating',
  alignment: 'center',
  noUtilityZonesConfirmed: true,
};

function itemWith(hangingMethod: WallItem['hangingMethod']): WallItem {
  return {
    id: `item-${hangingMethod}`,
    type: 'artpiece',
    width: 20,
    height: 24,
    weight: 10,
    hangingMethod,
  };
}

describe('ToolsAndGuidance — no-drill/low-drill guidance section', () => {
  test('shows no guidance card when no items use a no-drill/low-drill method', () => {
    render(<ToolsAndGuidance settings={baseSettings} items={[itemWith('wire')]} />);

    expect(
      screen.queryByText('No-Drill, Low-Drill & Off-Wall Hanging Methods'),
    ).not.toBeInTheDocument();
  });

  test('picture-rail item shows only the Picture Rail card', () => {
    render(
      <ToolsAndGuidance settings={baseSettings} items={[itemWith('picture-rail')]} />,
    );

    expect(
      screen.getByText('No-Drill, Low-Drill & Off-Wall Hanging Methods'),
    ).toBeInTheDocument();
    expect(screen.getByText('Picture Rail')).toBeInTheDocument();
    expect(screen.queryByText('Adhesive Strips')).not.toBeInTheDocument();
    expect(screen.queryByText('Self-Piercing Hooks')).not.toBeInTheDocument();
    expect(screen.queryByText('Gallery Track System')).not.toBeInTheDocument();
    expect(screen.queryByText('Ceiling-Suspended Shelving')).not.toBeInTheDocument();
  });

  test('adhesive-strip item shows only the Adhesive Strips card', () => {
    render(
      <ToolsAndGuidance settings={baseSettings} items={[itemWith('adhesive-strip')]} />,
    );

    expect(screen.getByText('Adhesive Strips')).toBeInTheDocument();
    expect(screen.queryByText('Picture Rail')).not.toBeInTheDocument();
  });

  test('gallery-track item shows only the Gallery Track System card', () => {
    render(
      <ToolsAndGuidance settings={baseSettings} items={[itemWith('gallery-track')]} />,
    );

    expect(screen.getByText('Gallery Track System')).toBeInTheDocument();
    expect(screen.queryByText('Picture Rail')).not.toBeInTheDocument();
  });

  test('monkey-hook item on drywall shows no masonry warning', () => {
    render(
      <ToolsAndGuidance
        settings={{ ...baseSettings, wallMaterial: 'drywall' }}
        items={[itemWith('monkey-hook')]}
      />,
    );

    expect(screen.getByText('Self-Piercing Hooks')).toBeInTheDocument();
    expect(screen.queryByText(/won't work here/i)).not.toBeInTheDocument();
  });

  test('monkey-hook item on concrete shows the masonry incompatibility warning', () => {
    render(
      <ToolsAndGuidance
        settings={{ ...baseSettings, wallMaterial: 'concrete' }}
        items={[itemWith('monkey-hook')]}
      />,
    );

    expect(screen.getByText('Self-Piercing Hooks')).toBeInTheDocument();
    expect(screen.getByText(/won't work here/i)).toBeInTheDocument();
  });

  test('monkey-hook item on brick also shows the masonry incompatibility warning', () => {
    render(
      <ToolsAndGuidance
        settings={{ ...baseSettings, wallMaterial: 'brick' }}
        items={[itemWith('monkey-hook')]}
      />,
    );

    expect(screen.getByText(/won't work here/i)).toBeInTheDocument();
  });

  test('ceiling-suspended mounting shows the Ceiling-Suspended card even with no wall items', () => {
    render(
      <ToolsAndGuidance
        settings={{ ...baseSettings, mountingType: 'ceiling-suspended' }}
        items={[]}
      />,
    );

    expect(
      screen.getByText('No-Drill, Low-Drill & Off-Wall Hanging Methods'),
    ).toBeInTheDocument();
    expect(screen.getByText('Ceiling-Suspended Shelving')).toBeInTheDocument();
  });

  test('multiple hanging methods in the same project show multiple cards together', () => {
    render(
      <ToolsAndGuidance
        settings={baseSettings}
        items={[itemWith('picture-rail'), itemWith('gallery-track'), itemWith('wire')]}
      />,
    );

    expect(screen.getByText('Picture Rail')).toBeInTheDocument();
    expect(screen.getByText('Gallery Track System')).toBeInTheDocument();
    expect(screen.queryByText('Adhesive Strips')).not.toBeInTheDocument();
  });
});
