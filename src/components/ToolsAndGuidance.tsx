import React from 'react';
import { Wrench, Shield, AlertTriangle, Info } from 'lucide-react';
import {
  MountingType,
  ProjectSettings,
  ShelfDimensions,
  WallItem,
  WallMaterial,
} from '../types';

interface ToolsAndGuidanceProps {
  settings: ProjectSettings;
  items?: (ShelfDimensions | WallItem)[];
}

export function ToolsAndGuidance({ settings, items = [] }: ToolsAndGuidanceProps) {
  const hasPictureRailItems = items.some(
    (item) => item.type !== 'shelf' && (item as WallItem).hangingMethod === 'picture-rail',
  );
  const hasAdhesiveStripItems = items.some(
    (item) => item.type !== 'shelf' && (item as WallItem).hangingMethod === 'adhesive-strip',
  );
  const hasMonkeyHookItems = items.some(
    (item) => item.type !== 'shelf' && (item as WallItem).hangingMethod === 'monkey-hook',
  );
  const hasGalleryTrackItems = items.some(
    (item) => item.type !== 'shelf' && (item as WallItem).hangingMethod === 'gallery-track',
  );
  const isCeilingSuspended = settings.mountingType === 'ceiling-suspended';
  const monkeyHookOnMasonry =
    hasMonkeyHookItems &&
    (settings.wallMaterial === 'concrete' || settings.wallMaterial === 'brick');
  const getToolsForWallMaterial = (material: string) => {
    const baseTools = ['Tape measure', 'Level', 'Pencil', 'Drill'];

    if (isCeilingSuspended) {
      return [
        'Tape measure',
        'Level',
        'Pencil',
        'Drill',
        'Ceiling stud finder (for joists)',
        'Eye bolts or hanger plates',
        'Steel cable or threaded rod',
        'Turnbuckles or cable clamps',
      ];
    }

    switch (material) {
      case 'drywall':
        return [...baseTools, 'Stud finder', 'Drywall anchors', 'Screws (2-3 inches)'];
      case 'plaster':
        return [...baseTools, 'Stud finder', 'Toggle bolts', 'Masonry bit'];
      case 'concrete':
        return [...baseTools, 'Hammer drill', 'Masonry bits', 'Concrete anchors', 'Safety glasses'];
      case 'brick':
        return [...baseTools, 'Hammer drill', 'Masonry bits', 'Brick anchors', 'Safety glasses', 'Dust mask'];
      default:
        return baseTools;
    }
  };

  const getMountingAdvice = (
    mountingType: MountingType,
    wallMaterial: WallMaterial,
  ) => {
    const advice: Record<MountingType, Record<WallMaterial, string>> = {
      floating: {
        drywall: 'Use heavy-duty drywall anchors or locate studs for secure mounting. Floating shelves need strong support.',
        plaster: 'Use toggle bolts or molly bolts. Plaster can crack, so pre-drill carefully.',
        concrete: 'Use concrete anchors and a hammer drill. Mark positions carefully as concrete is unforgiving.',
        brick: 'Drill into brick, not mortar. Use appropriate masonry anchors.'
      },
      bracketed: {
        drywall: 'Mount brackets into studs when possible. Use appropriate wall anchors for hollow areas.',
        plaster: 'Use toggle bolts for secure mounting. Test the wall thickness first.',
        concrete: 'Use hammer drill and concrete anchors. Ensure brackets are level.',
        brick: 'Drill pilot holes in brick, not mortar joints. Use masonry anchors.'
      },
      'l-bracket': {
        drywall: 'L-brackets distribute weight well. Mount at least one screw into a stud.',
        plaster: 'Use multiple attachment points with appropriate anchors.',
        concrete: 'Pre-drill holes and use concrete anchors rated for the shelf weight.',
        brick: 'Choose solid brick areas for mounting. Avoid mortar joints when possible.'
      },
      'ceiling-suspended': {
        drywall: 'Wall material shown here doesn\'t apply — this mounts to the ceiling. Locate ceiling joists and use eye bolts or hanger plates rated for the shelf weight.',
        plaster: 'Wall material shown here doesn\'t apply — this mounts to the ceiling. Locate ceiling joists and use eye bolts or hanger plates rated for the shelf weight.',
        concrete: 'Wall material shown here doesn\'t apply — this mounts to the ceiling. Locate ceiling joists and use eye bolts or hanger plates rated for the shelf weight.',
        brick: 'Wall material shown here doesn\'t apply — this mounts to the ceiling. Locate ceiling joists and use eye bolts or hanger plates rated for the shelf weight.'
      }
    };

    return (
      advice[mountingType][wallMaterial] ||
      'Follow manufacturer instructions for your specific shelf and wall type.'
    );
  };

  const getSafetyTips = (wallMaterial: string) => {
    const tips = [
      'Always wear safety glasses when drilling',
      'Check for electrical wires and plumbing behind walls',
        'Mark outlet, switch, and plumbing zones before final drilling marks',
        'Use appropriate personal protective equipment'
      ];

    if (wallMaterial === 'concrete' || wallMaterial === 'brick') {
      tips.push('Wear a dust mask when drilling masonry');
      tips.push('Use a hammer drill with appropriate bits');
    }

    tips.push('Ensure shelf weight capacity matches your intended use');
    tips.push('Test mounting security before loading shelves');

    return tips;
  };

  return (
    <div className="space-y-6">
      {/* Tools Required */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Wrench className="h-6 w-6 text-blue-600" />
          Required Tools
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {getToolsForWallMaterial(settings.wallMaterial).map((tool, index) => (
            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
              <span className="text-sm font-medium text-blue-900">{tool}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mounting Guidance */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Mounting Guidance</h2>
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-2">
              {settings.mountingType.charAt(0).toUpperCase() + settings.mountingType.slice(1).replace('-', ' ')}
              {!isCeilingSuspended && (
                <> on {settings.wallMaterial.charAt(0).toUpperCase() + settings.wallMaterial.slice(1)}</>
              )}
            </h3>
            <p className="text-green-800 text-sm">
              {getMountingAdvice(settings.mountingType, settings.wallMaterial)}
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-3">Stud Estimation & Verification Guide</h3>
            <div className="space-y-2 text-blue-800 text-sm">
              <p><strong>Step 1:</strong> Turn on your stud finder and calibrate it according to the manufacturer's instructions.</p>
              <p><strong>Step 2:</strong> Starting from the left side of your planned shelf area, slowly slide the stud finder horizontally.</p>
              <p><strong>Step 3:</strong> Mark the edges of each stud found. Studs are typically 16" or 24" apart.</p>
              <p><strong>Step 4:</strong> Verify stud locations by tapping the wall - hollow sounds indicate space between studs.</p>
              <p><strong>Step 5:</strong> Plan your shelf mounting to hit at least one stud per shelf if possible.</p>
            </div>
          </div>
        </div>
      </div>

      {/* No-Drill / Low-Drill / Off-Wall Hanging Methods Guidance */}
      {(hasPictureRailItems ||
        hasAdhesiveStripItems ||
        hasMonkeyHookItems ||
        hasGalleryTrackItems ||
        isCeilingSuspended) && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Info className="h-6 w-6 text-blue-600" />
            No-Drill, Low-Drill &amp; Off-Wall Hanging Methods
          </h2>
          <div className="space-y-4">
            {hasPictureRailItems && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-blue-900">Picture Rail</h3>
                <p className="text-blue-900 text-sm">
                  One or more items hang from a picture rail instead of the
                  wall. No drilling, anchors, or wall material guidance
                  applies — the rail (not the wall) bears the weight.
                </p>
                <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
                  <li>Hook the rail hook over the picture rail moulding, not the wall</li>
                  <li>Adjust the cord or chain length to set the item's final height</li>
                  <li>Use two hooks on wider or heavier items to keep them level</li>
                  <li>Common — and often required — in older buildings and rentals where wall drilling isn't allowed</li>
                  <li>Check the hook's rated capacity against the item's weight before hanging</li>
                </ul>
              </div>
            )}

            {hasAdhesiveStripItems && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-green-900">Adhesive Strips</h3>
                <p className="text-green-900 text-sm">
                  One or more items use adhesive strips. These have the
                  lowest weight capacity of any method here — good for light,
                  removable pieces, not for anything you'd trust to a nail.
                </p>
                <ul className="text-green-800 text-sm space-y-1 list-disc list-inside">
                  <li>Clean and dry the wall surface first for a proper bond</li>
                  <li>Press firmly for 30 seconds, then wait about an hour before hanging</li>
                  <li>Stick to roughly 16 lbs or less combined — go heavier and switch methods</li>
                  <li>Removes cleanly from most painted walls without patching</li>
                </ul>
              </div>
            )}

            {hasMonkeyHookItems && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-purple-900">Self-Piercing Hooks</h3>
                <p className="text-purple-900 text-sm">
                  One or more items use a self-piercing hook. The hook itself
                  punches through the wall surface, so there's no
                  pre-drilling and no separate anchor.
                </p>
                <ul className="text-purple-800 text-sm space-y-1 list-disc list-inside">
                  <li>Push straight in by hand, or tap gently with a mallet if needed</li>
                  <li>Rated capacity depends on hook size — small (~15 lbs) up to large (~50 lbs)</li>
                  <li>Made for hollow drywall or plaster — will not penetrate concrete or brick</li>
                </ul>
                {monkeyHookOnMasonry && (
                  <p className="text-purple-900 text-sm font-medium">
                    ⚠️ Your wall material is set to {settings.wallMaterial} —
                    self-piercing hooks won't work here. Switch to a drilled
                    masonry anchor for these items instead.
                  </p>
                )}
              </div>
            )}

            {hasGalleryTrackItems && (
              <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-rose-900">Gallery Track System</h3>
                <p className="text-rose-900 text-sm">
                  One or more items hang from a wall track using cable or rod
                  hooks. The track is a one-time install into studs — after
                  that, items clip on and slide freely with no new holes.
                </p>
                <ul className="text-rose-800 text-sm space-y-1 list-disc list-inside">
                  <li>Mount the track itself into studs before hanging anything</li>
                  <li>Reposition items along the track anytime without drilling</li>
                  <li>Adjust cable or rod length to set each item's height</li>
                  <li>Popular in galleries, offices, and rentals where walls need to stay damage-free between rehangs</li>
                </ul>
              </div>
            )}

            {isCeilingSuspended && (
              <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-cyan-900">Ceiling-Suspended Shelving</h3>
                <p className="text-cyan-900 text-sm">
                  This project's shelves are set to hang from the ceiling on
                  cable or rod rather than mount to the wall. Wall material
                  and wall-stud settings don't apply — the ceiling structure
                  carries the load instead.
                </p>
                <ul className="text-cyan-800 text-sm space-y-1 list-disc list-inside">
                  <li>Locate ceiling joists (typically 16"/24" on-center, same spacing as wall studs)</li>
                  <li>Use eye bolts or hanger plates rated for the shelf's expected weight</li>
                  <li>Turnbuckles let you fine-tune shelf level after hanging</li>
                  <li>Good for room dividers, floating display shelves, or avoiding wall anchors entirely</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Safety Tips */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Shield className="h-6 w-6 text-red-600" />
          Safety Guidelines
        </h2>
        <div className="space-y-3">
          {getSafetyTips(settings.wallMaterial).map((tip, index) => (
            <div key={index} className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700 text-sm">{tip}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Weight Capacity Guide */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Weight Capacity Guidelines</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="font-semibold text-amber-900 mb-2">Light Duty (5-15 lbs)</h3>
            <p className="text-amber-800 text-sm mb-2">Books, small decorations, lightweight items</p>
            <ul className="text-xs text-amber-700 space-y-1">
              <li>• Standard drywall anchors sufficient</li>
              <li>• Basic L-brackets work well</li>
              <li>• 1-2 mounting points needed</li>
            </ul>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-semibold text-orange-900 mb-2">Medium Duty (15-40 lbs)</h3>
            <p className="text-orange-800 text-sm mb-2">Heavy books, kitchen items, electronics</p>
            <ul className="text-xs text-orange-700 space-y-1">
              <li>• Heavy-duty anchors or stud mounting</li>
              <li>• Multiple mounting points</li>
              <li>• Consider bracket style shelving</li>
            </ul>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-900 mb-2">Heavy Duty (40+ lbs)</h3>
            <p className="text-red-800 text-sm mb-2">Large books, storage bins, heavy equipment</p>
            <ul className="text-xs text-red-700 space-y-1">
              <li>• Must mount into studs</li>
              <li>• Professional installation recommended</li>
              <li>• Use heavy-duty brackets only</li>
            </ul>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Testing Your Installation</h3>
            <ul className="text-xs text-gray-700 space-y-1">
              <li>• Gradually add weight after installation</li>
              <li>• Check for sagging or movement</li>
              <li>• Inspect mounting points regularly</li>
              <li>• Never exceed manufacturer specifications</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}