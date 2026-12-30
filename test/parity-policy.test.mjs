import assert from 'node:assert/strict';
import { test } from 'node:test';
import { locators, properties, themes } from './support/styles.mjs';

const changeReasons = {
  4: 'The base style gives links their own colour.',
  7: 'All tooltips use the raised surface.',
  12: 'Icon buttons use the kit button box.',
  14: 'A disabled button has no fill.',
  16: 'The summary element sets the text style.',
  17: 'The toast sets the text style.',
  18: 'The callout sets the tone colour.',
  19: 'The table sets the text style for cells.',
  20: 'Avatar buttons use the initials avatar font.',
  22: 'Recent searches in the inline panel follow the document flow.',
  23: 'The neutral tone uses a fill above the card in the dark themes.',
  26: 'Editable fields use a stronger edge against page and card surfaces.',
  27: 'The engines round this 1.x hsl() colour to different 8-bit values. The oklch() value renders the same in each.',
  28: 'The error edge is lifted in the dark themes, so that it reaches 3:1 on a card.',
  29: 'A picked option keeps the weight of the others, so a pick moves no other option.',
  30: 'On a phone a dialog is a sheet at the lower edge, as tall as its content, not a full screen.',
};

test('each parity exception names a measured property and records its reason', () => {
  const used = new Set();
  for (const { key, v2 } of locators) {
    for (const [property, change] of Object.entries(v2?.changes ?? {})) {
      const label = `${key}.changes.${property}`;
      assert.ok(properties.includes(property), `${label} must name a measured style`);
      assert.ok(Object.hasOwn(changeReasons, change.change), `${label} must name a recorded change`);
      used.add(String(change.change));
      for (const theme of Object.keys(themes)) assert.match(change[theme], /\S/, `${label} needs a value for ${theme}`);
    }
    for (const [property, reason] of Object.entries(v2?.skip ?? {})) {
      const label = `${key}.skip.${property}`;
      assert.ok(properties.includes(property), `${label} must name a measured style`);
      assert.match(reason, /\S/, `${label} needs a reason`);
    }
    for (const [property, reason] of Object.entries(v2?.geometrySkip ?? {})) {
      const label = `${key}.geometrySkip.${property}`;
      assert.ok(['x', 'y', 'width', 'height'].includes(property), `${label} must name a measured box value`);
      assert.match(reason, /\S/, `${label} needs a reason`);
    }
  }
  for (const [change, reason] of Object.entries(changeReasons)) {
    assert.match(reason, /\S/, `change ${change} needs a reason`);
    assert.ok(used.has(change), `change ${change} must be used by a parity exception`);
  }
});
