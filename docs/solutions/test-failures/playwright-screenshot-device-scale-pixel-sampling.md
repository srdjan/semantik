---
title: Pixel samples from a Playwright screenshot miss in the webkit project
date: 2026-11-30
category: test-failures
module: test/e2e platform probes
problem_type: test_failure
component: testing_framework
symptoms:
  - The meter probe failed the track check in WebKit only
  - "The track pixel read rgb(118, 73, 223), the fill colour, instead of rgb(236, 240, 243)"
root_cause: logic_error
resolution_type: test_fix
severity: medium
framework_version: playwright 1.65.1
tags: [playwright, screenshot, device-scale-factor, webkit, pixel-probe, meter]
---

# Pixel samples from a Playwright screenshot miss in the webkit project

## Problem

A pixel probe read a screenshot at CSS pixel coordinates. In the `webkit` project, the screenshot has two image pixels for each CSS pixel. The probe read the wrong place and reported a false engine failure.

## Symptoms

- The meter probe in `test/e2e/platform.spec.mjs` failed the track check in WebKit only. The track pixel read rgb(118, 73, 223), which is the fill colour. The track token is rgb(236, 240, 243). Chromium and Firefox passed.
- A false failure of this kind can change a product decision. Plan section 7.8 uses this probe to choose between `meter` and the `share` fallback.

## What Didn't Work

The first probe sampled the track at `Math.floor((box.width * 3) / 4)`, where `box` is the CSS bounding box of the meter. The meter is 200 CSS pixels wide with `value="50"`. In WebKit the PNG is 400 pixels wide, so x = 150 is at 37.5% of the image. That point is inside the fill, not the track.

## Solution

Sample at a fraction of the decoded image size, not at a CSS coordinate:

```js
const [r, g, b] = ctx.getImageData(
  Math.floor(img.width * fx), Math.floor(img.height / 2), 1, 1).data;
```

`pixelAt(page, png, fx)` in `test/e2e/platform.spec.mjs` does this. After the fix, the probe passes in all three engines with both `appearance: auto` and `appearance: none`.

## Why This Works

`playwright.config.mjs` uses the Playwright device descriptors. `devices['Desktop Chrome']` and `devices['Desktop Firefox']` have `deviceScaleFactor: 1`. `devices['Desktop Safari']` has `deviceScaleFactor: 2`. `locator.screenshot()` writes device pixels, so a WebKit PNG is twice the CSS size in each axis. A fraction of the image width is the same point in every engine.

## Prevention

- Before you read pixels from a screenshot, use one of two methods. Sample at fractions of the decoded image size, as `pixelAt` does. Or set `deviceScaleFactor: 1` in the context, as `test/e2e/baseline.spec.mjs` does.
- When only one engine fails a pixel probe, check the PNG size against the CSS box size first. Do not record an engine defect before this check.

## Related Issues

- `docs/reports/u0-platform.md`, section "Meter prototype".
