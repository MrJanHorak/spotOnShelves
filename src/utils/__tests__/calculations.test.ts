import {
  calculateLoadCapacity,
  calculateMaterials,
  calculateWallItemPlacement,
  generateHardwareRecommendation,
} from '../calculations';
import { describe, test, expect } from 'vitest';
import type { MaterialCalcOptions, WallItem } from '../../types';

describe('calculateMaterials', () => {
  test('calculates basic counts for floating shelves on drywall', () => {
    const shelves = [
      { id: 's1', width: 36, depth: 8 },
      { id: 's2', width: 24, depth: 6 },
    ];

    const result = calculateMaterials(shelves, 'drywall', 'floating');

    expect(result.brackets).toBe(4); // 2 + 2
    expect(result.screws).toBe(8); // 4 * 2
    expect(result.anchors).toBe(4); // 4 * 1
    expect(result.perShelf).toHaveLength(2);
  });

  test('useStuds option removes anchors', () => {
    const shelves = [{ id: 's1', width: 48, depth: 8 }];
    const options: MaterialCalcOptions = { useStuds: true };
    const result = calculateMaterials(shelves, 'drywall', 'bracketed', {
      ...options,
    });
    expect(result.anchors).toBe(0);
  });
});

describe('calculateLoadCapacity', () => {
  test('applies 30% spacing reduction when bracket spacing exceeds 48 inches', () => {
    const wideSpacing = calculateLoadCapacity(
      'drywall',
      'l-bracket',
      2,
      false,
      40,
    );
    const veryWideSpacing = calculateLoadCapacity(
      'drywall',
      'l-bracket',
      2,
      false,
      50,
    );

    expect(veryWideSpacing.notes).toContain(
      'Very wide bracket spacing (>48") reduces capacity by 30%',
    );
    expect(wideSpacing.maxWeight).toBe(63);
    expect(veryWideSpacing.maxWeight).toBe(52);
  });
});

describe('calculateWallItemPlacement', () => {
  test('uses selected wall material for hardware recommendations', () => {
    const result = calculateWallItemPlacement(
      { width: 120, height: 96 },
      [
        {
          id: 'mirror-1',
          type: 'mirror',
          width: 30,
          height: 40,
          weight: 20,
        },
      ],
      [],
      'center',
      'custom',
      57,
      true,
      6,
      undefined,
      undefined,
      false,
      'concrete',
    );

    const recommendation = result.hardwareRecommendations?.[0];
    expect(recommendation?.anchorType).toBe('Masonry anchors or concrete screws');
    expect(recommendation?.notes).toContain(
      'Concrete: use a hammer drill and masonry bit',
    );
  });

  test('marks recommendations as estimated when item weight is omitted', () => {
    const result = calculateWallItemPlacement(
      { width: 120, height: 96 },
      [
        {
          id: 'poster-1',
          type: 'poster',
          width: 24,
          height: 36,
        },
      ],
      [],
      'center',
      'custom',
      57,
      true,
      6,
    );

    const recommendation = result.hardwareRecommendations?.[0];
    expect(recommendation?.isEstimatedWeight).toBe(true);
  });

  test('picture-rail items skip wall anchors regardless of wall material', () => {
    const result = calculateWallItemPlacement(
      { width: 120, height: 96 },
      [
        {
          id: 'art-1',
          type: 'artpiece',
          width: 20,
          height: 24,
          weight: 10,
          hangingMethod: 'picture-rail',
        },
      ],
      [],
      'center',
      'custom',
      57,
      true,
      6,
      undefined,
      undefined,
      false,
      'concrete',
    );

    const recommendation = result.hardwareRecommendations?.[0];
    expect(recommendation?.anchorType).toMatch(/no wall anchor/i);
    expect(recommendation?.screwSize).toBe('N/A (no drilling)');
    expect(result.instructions.join(' ')).toMatch(/picture rail/i);
  });
});

describe('generateHardwareRecommendation', () => {
  test('picture-rail: recommends a single hook and no anchor for light items', () => {
    const item: WallItem = {
      id: 'poster-2',
      type: 'poster',
      width: 18,
      height: 24,
      weight: 8,
      hangingMethod: 'picture-rail',
    };

    const rec = generateHardwareRecommendation(item, 'drywall');

    expect(rec.quantity).toBe(1);
    expect(rec.maxWeightCapacity).toBe(15);
    expect(rec.anchorType).toMatch(/no wall anchor/i);
    expect(rec.notes.some((n) => /no drilling/i.test(n))).toBe(true);
  });

  test('picture-rail: recommends two hooks for heavier items', () => {
    const item: WallItem = {
      id: 'mirror-2',
      type: 'mirror',
      width: 24,
      height: 36,
      weight: 28,
      hangingMethod: 'picture-rail',
    };

    const rec = generateHardwareRecommendation(item, 'plaster');

    expect(rec.quantity).toBe(2);
    expect(rec.maxWeightCapacity).toBe(33);
    // Wall material should have no bearing on picture-rail hardware
    expect(rec.notes.some((n) => /plaster/i.test(n))).toBe(false);
  });

  test('adhesive-strip: uses low weight tiers and warns above capacity', () => {
    const lightItem: WallItem = {
      id: 'poster-3',
      type: 'poster',
      width: 12,
      height: 16,
      weight: 4,
      hangingMethod: 'adhesive-strip',
    };
    const heavyItem: WallItem = {
      id: 'poster-4',
      type: 'poster',
      width: 20,
      height: 30,
      weight: 20,
      hangingMethod: 'adhesive-strip',
    };

    const lightRec = generateHardwareRecommendation(lightItem, 'drywall');
    const heavyRec = generateHardwareRecommendation(heavyItem, 'drywall');

    expect(lightRec.quantity).toBe(2);
    expect(lightRec.maxWeightCapacity).toBe(5);
    expect(lightRec.screwSize).toBe('N/A (no drilling)');
    expect(heavyRec.notes.some((n) => /too heavy for adhesive strips/i.test(n))).toBe(
      true,
    );
  });

  test('monkey-hook: flags incompatibility with masonry walls', () => {
    const item: WallItem = {
      id: 'art-2',
      type: 'artpiece',
      width: 16,
      height: 20,
      weight: 10,
      hangingMethod: 'monkey-hook',
    };

    const drywallRec = generateHardwareRecommendation(item, 'drywall');
    const concreteRec = generateHardwareRecommendation(item, 'concrete');

    expect(drywallRec.notes.some((n) => /will not penetrate/i.test(n))).toBe(
      false,
    );
    expect(concreteRec.notes.some((n) => /will not penetrate/i.test(n))).toBe(
      true,
    );
    expect(concreteRec.quantity).toBe(1);
  });

  test('gallery-track: scales hook rating with weight and flags one-time track install', () => {
    const lightItem: WallItem = {
      id: 'art-3',
      type: 'artpiece',
      width: 20,
      height: 24,
      weight: 15,
      hangingMethod: 'gallery-track',
    };
    const heavyItem: WallItem = {
      id: 'mirror-3',
      type: 'mirror',
      width: 30,
      height: 40,
      weight: 40,
      hangingMethod: 'gallery-track',
    };

    const lightRec = generateHardwareRecommendation(lightItem, 'drywall');
    const heavyRec = generateHardwareRecommendation(heavyItem, 'drywall');

    expect(lightRec.maxWeightCapacity).toBe(20);
    expect(lightRec.quantity).toBe(1);
    expect(heavyRec.maxWeightCapacity).toBe(44);
    expect(heavyRec.quantity).toBe(2);
    expect(
      lightRec.notes.some((n) => /track itself must be screwed into wall studs/i.test(n)),
    ).toBe(true);
  });
});

describe('ceiling-suspended mounting', () => {
  test('calculateLoadCapacity ignores wall material and stud toggle for ceiling-suspended', () => {
    const onDrywall = calculateLoadCapacity('drywall', 'ceiling-suspended', 2, false);
    const onConcrete = calculateLoadCapacity('concrete', 'ceiling-suspended', 2, false);
    const withStudsToggle = calculateLoadCapacity(
      'drywall',
      'ceiling-suspended',
      2,
      true,
    );

    expect(onDrywall.maxWeight).toBe(onConcrete.maxWeight);
    expect(onDrywall.maxWeight).toBe(withStudsToggle.maxWeight);
    expect(
      onDrywall.notes.some((n) => /do not apply/i.test(n)),
    ).toBe(true);
  });

  test('calculateMaterials skips wall anchors for ceiling-suspended shelves', () => {
    const shelves = [{ id: 's1', width: 36, depth: 8 }];
    const result = calculateMaterials(shelves, 'drywall', 'ceiling-suspended');

    expect(result.anchors).toBe(0);
    expect(result.anchorType).toMatch(/ceiling eye bolts/i);
  });
});
