#!/usr/bin/env python3
"""
Fast, zero-quota headless Playwright + SwiftShader WebGL smoke & visual QA harness.
Verifies boot health, zero console/page/HTTP errors, WebGL frame output, HUD state,
landmark collection, interactable prompt lifecycle (E + Pause/Resume), and optional screenshots.
"""

from __future__ import annotations

import argparse
import shutil
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


def find_browser_executable() -> str | None:
    for candidate in ('google-chrome', 'chromium', 'chromium-browser'):
        path = shutil.which(candidate)
        if path:
            return path
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description='Headless Playwright WebGL QA smoke runner')
    parser.add_argument('--url', default='http://localhost:5173', help='Target app URL')
    parser.add_argument(
        '--screenshots-dir',
        default=None,
        help='Optional directory outside repo to save PNG verification frames',
    )
    parser.add_argument(
        '--boot-only',
        action='store_true',
        help='Only verify initial title screen load, WebGL frame, and zero runtime errors',
    )
    args = parser.parse_args()

    screenshots_dir: Path | None = Path(args.screenshots_dir) if args.screenshots_dir else None
    if screenshots_dir is not None:
        screenshots_dir.mkdir(parents=True, exist_ok=True)

    t0 = time.monotonic()
    errors: list[str] = []
    browser_exe = find_browser_executable()

    with sync_playwright() as pw:
        launch_kwargs: dict[str, object] = {
            'headless': True,
            'args': [
                '--use-gl=angle',
                '--use-angle=swiftshader',
                '--enable-unsafe-swiftshader',
                '--no-sandbox',
            ],
        }
        if browser_exe:
            launch_kwargs['executable_path'] = browser_exe

        browser = pw.chromium.launch(**launch_kwargs)
        page = browser.new_page(viewport={'width': 960, 'height': 540})

        page.on(
            'console',
            lambda msg: errors.append(f'console.{msg.type}: {msg.text}')
            if msg.type == 'error'
            else None,
        )
        page.on('pageerror', lambda exc: errors.append(f'pageerror: {exc}'))
        page.on(
            'response',
            lambda res: errors.append(f'http {res.status}: {res.url}')
            if res.status >= 400 and not res.url.endswith('/favicon.ico')
            else None,
        )

        try:
            page.goto(args.url, wait_until='domcontentloaded', timeout=20000)

            # Wait for boot loader dismissal and title CTA visibility
            page.locator('#boot-loader').wait_for(state='detached', timeout=15000)
            play_btn = page.locator('button:has-text("Explore Street")')
            play_btn.wait_for(state='visible', timeout=15000)
            page.wait_for_timeout(350)

            canvas_dims = page.evaluate(
                """() => {
                  const c = document.getElementById('game-canvas');
                  return c ? { width: c.width, height: c.height } : null;
                }"""
            )
            if not canvas_dims or canvas_dims['width'] <= 0 or canvas_dims['height'] <= 0:
                raise AssertionError(f'Invalid #game-canvas dimensions: {canvas_dims}')

            title_png = page.screenshot()
            if len(title_png) <= 8000:
                raise AssertionError(
                    f'Title screenshot looks blank/suspiciously small ({len(title_png)} bytes)'
                )
            if screenshots_dir is not None:
                (screenshots_dir / '01-title.png').write_bytes(title_png)

            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'title'",
                timeout=8000,
            )

            if args.boot_only:
                elapsed = time.monotonic() - t0
                print(
                    f'QA_SMOKE_OK mode=boot-only elapsed={elapsed:.2f}s '
                    f'errors={len(errors)} canvas={canvas_dims["width"]}x{canvas_dims["height"]}'
                )
                return 1 if errors else 0

            # Enter active gameplay
            play_btn.click()
            badge = page.locator('.hud-badge')
            badge.wait_for(state='visible', timeout=8000)
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('0 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'barclay-dusk'",
                timeout=8000,
            )

            stats = page.evaluate('() => window.__GAME__?.getQaStats?.() ?? null')
            if not stats or stats['physicsBodies'] <= 20 or stats['entityCount'] < 6:
                raise AssertionError(f'Unexpected initial scene stats: {stats}')

            # Teleport to 10 Barclay Colonnade (landmark 1 + lobby interactable)
            page.evaluate('() => window.__GAME__?.teleportForQa(0, 1.15, 11.4, Math.PI, 0.12)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('1 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'barclay-dusk'",
                timeout=8000,
            )
            interact_prompt = page.locator('.hud-interact-prompt')
            interact_prompt.wait_for(state='visible', timeout=8000)
            prompt_text = interact_prompt.inner_text()
            if 'Enter 10 Barclay Street Lobby' not in prompt_text:
                raise AssertionError(f'Unexpected interact prompt text: {prompt_text!r}')

            page.wait_for_timeout(250)
            if screenshots_dir is not None:
                (screenshots_dir / '02-colonnade.png').write_bytes(page.screenshot())

            # Pause hides interact prompt, Resume restores it (before KeyE transitions levels)
            page.keyboard.press('Escape')
            page.locator('#pause-title').wait_for(state='visible', timeout=8000)
            page.wait_for_function(
                "() => document.querySelectorAll('.hud-interact-prompt').length === 0",
                timeout=8000,
            )

            page.locator('button:has-text("Resume")').click()
            interact_prompt.wait_for(state='visible', timeout=8000)

            # Teleport into Public Plaza Park South Third (landmark 2)
            page.evaluate('() => window.__GAME__?.teleportForQa(-1.5, 1.15, -10.6, 0, 0.08)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('2 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'park-sanctuary'",
                timeout=8000,
            )
            page.wait_for_timeout(250)
            if screenshots_dir is not None:
                (screenshots_dir / '03-plaza.png').write_bytes(page.screenshot())

            # Teleport to Woolworth Building 233 Broadway Grand Arch portal (landmark 3 + woolworth interactable)
            page.evaluate('() => window.__GAME__?.teleportForQa(49.5, 1.15, -23.6, 1.57, -0.14)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('3 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'woolworth-gothic'",
                timeout=8000,
            )
            interact_prompt.wait_for(state='visible', timeout=8000)
            wool_prompt = interact_prompt.inner_text()
            if 'Woolworth Building Lobby' not in wool_prompt:
                raise AssertionError(f'Unexpected Woolworth prompt text: {wool_prompt!r}')

            # Teleport across Broadway into City Hall Park Fountain Plaza (landmark 4)
            page.evaluate('() => window.__GAME__?.teleportForQa(95.0, 1.15, -34.0, -1.57, -0.10)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('4 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'park-sanctuary'",
                timeout=8000,
            )

            if screenshots_dir is not None:
                # Barclay St view framing flat-headed bronze storefronts, 5 Barclay portal & 2nd-floor Tudor arches
                page.evaluate('() => window.__GAME__?.teleportForQa(38.5, 1.15, 0.8, 0.10, -0.24)')
                page.wait_for_timeout(300)
                (screenshots_dir / '04-woolworth-arcade.png').write_bytes(page.screenshot())

                # Close-up upward view framing 4th-floor winged gargoyles, pier pinnacles & heraldic owls
                page.evaluate('() => window.__GAME__?.teleportForQa(37.4, 1.15, -4.5, 0, -0.58)')
                page.wait_for_timeout(300)
                (screenshots_dir / '05-woolworth-gargoyles.png').write_bytes(page.screenshot())

                # Unobstructed lower-Barclay sightline tilted skyward across Plaza toward full spire & buttresses
                page.evaluate('() => window.__GAME__?.teleportForQa(-25.0, 1.15, 1.0, -1.24, -0.68)')
                page.wait_for_timeout(300)
                (screenshots_dir / '06-woolworth-tower.png').write_bytes(page.screenshot())

                # Public Plaza Middle Third looking east at 30 Park Place limestone/ivy annex wall & Woolworth wings above
                page.evaluate('() => window.__GAME__?.teleportForQa(-3.5, 1.5, -24.0, -1.57, -0.42)')
                page.wait_for_timeout(300)
                (screenshots_dir / '07-plaza-woolworth-court.png').write_bytes(page.screenshot())

                # Plaza upward view framing both shorter copper-gabled wings, 4 court sky-ties & Broadway square tower
                page.evaluate('() => window.__GAME__?.teleportForQa(-3.5, 1.5, -24.0, -1.57, -0.68)')
                page.wait_for_timeout(300)
                (screenshots_dir / '08-woolworth-u-profile.png').write_bytes(page.screenshot())

                # Heroine front & rear 3/4 close-up portraits on lantern-lit Barclay sidewalk
                page.evaluate('() => window.__GAME__?.teleportForQa(0, 1.15, 7.2, 0.35, 0.22, 3.2)')
                page.wait_for_timeout(300)
                (screenshots_dir / '09-heroine-front.png').write_bytes(page.screenshot())

                page.evaluate('() => window.__GAME__?.teleportForQa(0, 1.15, 7.2, 2.75, 0.22, 3.2)')
                page.wait_for_timeout(300)
                (screenshots_dir / '10-heroine-back.png').write_bytes(page.screenshot())

                # Heroine sprinting in 3/4 profile framing bent knees, pumping elbows & trailing braid
                page.evaluate('() => window.__GAME__?.teleportForQa(-8.0, 1.15, 7.2, 0.25, 0.14, 3.0)')
                page.wait_for_timeout(200)
                page.keyboard.down('ShiftLeft')
                page.keyboard.down('KeyD')
                page.wait_for_timeout(450)
                (screenshots_dir / '30-heroine-sprint-stride.png').write_bytes(page.screenshot())
                page.keyboard.up('KeyD')
                page.keyboard.up('ShiftLeft')

                # Barclay St view framing 30 Park Place south parking garage alongside flat-headed Woolworth retail bays
                page.evaluate('() => window.__GAME__?.teleportForQa(18.0, 1.15, 1.5, 0.14, -0.16)')
                page.wait_for_timeout(300)
                (screenshots_dir / '11-plaza-garage-and-retail.png').write_bytes(page.screenshot())

                # Public Plaza Middle & North Thirds: curved benches, LED steps, West ADA ramp & cascading water table
                page.evaluate('() => window.__GAME__?.teleportForQa(1.0, 1.55, -22.5, 0.08, 0.06)')
                page.wait_for_timeout(300)
                (screenshots_dir / '12-plaza-middle-north.png').write_bytes(page.screenshot())

                # Broadway & Barclay looking ENE into City Hall Park gateway, fountain, City Hall, Park Row & Brooklyn Bridge
                page.evaluate('() => window.__GAME__?.teleportForQa(56.0, 1.4, 2.0, -1.35, -0.08)')
                page.wait_for_timeout(300)
                (screenshots_dir / '13-broadway-city-hall-park.png').write_bytes(page.screenshot())

                # City Hall Park looking NNE past Jacob Wrey Mould Fountain directly at New York City Hall portico & cupola
                page.evaluate('() => window.__GAME__?.teleportForQa(91.0, 1.5, -24.0, -0.58, -0.12, 5.2)')
                page.wait_for_timeout(300)
                (screenshots_dir / '14-city-hall-and-fountain.png').write_bytes(page.screenshot())

                # City Hall Park looking SE/E across Park Row framing 15/25/33/38 (Potter Bldg) & 41 Park Row
                page.evaluate('() => window.__GAME__?.teleportForQa(96.0, 1.6, -24.0, -2.16, -0.26)')
                page.wait_for_timeout(300)
                (screenshots_dir / '15-park-row-facades.png').write_bytes(page.screenshot())

                # City Hall Park looking east toward Park Row/Brooklyn Bridge ramp, anchorage, cables & Gothic tower
                page.evaluate('() => window.__GAME__?.teleportForQa(132.0, 1.6, -38.0, -1.18, -0.16, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '16-brooklyn-bridge-vista.png').write_bytes(page.screenshot())

                # Barclay Street West end looking toward NYPD wooden police sawhorse barriers & cones
                page.evaluate('() => window.__GAME__?.teleportForQa(-34.0, 1.35, 0.5, 1.57, 0.04)')
                page.wait_for_timeout(300)
                (screenshots_dir / '17-barclay-west-barriers.png').write_bytes(page.screenshot())

                # Broadway North looking toward Park Place NYPD barriers and the Civic Center landmarks beyond
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 1.5, -24.0, -0.22, -0.22)')
                page.wait_for_timeout(300)
                (screenshots_dir / '18-broadway-barriers-north.png').write_bytes(page.screenshot())

                # Broadway & City Hall Park looking NNE toward Tweed Courthouse, 280 Broadway, 51 Chambers & Municipal Building
                page.evaluate('() => window.__GAME__?.teleportForQa(92.0, 1.6, -18.0, -0.39, -0.22)')
                page.wait_for_timeout(300)
                (screenshots_dir / '19-civic-center-skyline.png').write_bytes(page.screenshot())

                # Broadway North framing Park Place, Murray, Warren, Chambers west streetwall & 280/290 Broadway
                page.evaluate('() => window.__GAME__?.teleportForQa(62.0, 2.2, -32.0, 0.24, -0.20)')
                page.wait_for_timeout(300)
                (screenshots_dir / '20-broadway-murray-warren-chambers.png').write_bytes(page.screenshot())

                # City Hall / Civic Center vista framing Tweed, 31 Chambers, 26 Federal Plaza, Municipal Building & Brooklyn Bridge
                page.evaluate('() => window.__GAME__?.teleportForQa(114.0, 2.2, -52.0, -0.46, -0.22)')
                page.wait_for_timeout(300)
                (screenshots_dir / '21-municipal-federal-east-vista.png').write_bytes(page.screenshot())

                # Public Plaza Park South/Mid looking north across low-rise Park Place toward 33 Thomas & 56 Leonard
                page.evaluate('() => window.__GAME__?.teleportForQa(-1.5, 1.5, -14.5, 0.08, -0.20, 5.0)')
                page.wait_for_timeout(300)
                (screenshots_dir / '22-park-place-north-facades.png').write_bytes(page.screenshot())

                # Church St & Park Place looking NNW framing 27 Park Pl, 101 Warren, 30 Warren, 33 Thomas & 56 Leonard
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 2.2, -38.0, 0.22, -0.22, 5.2)')
                page.wait_for_timeout(300)
                (screenshots_dir / '23-church-st-warren-longlines-jenga.png').write_bytes(page.screenshot())

                # Elevated Church & Park Place vista framing 101 Warren St, 30 Warren, 33 Thomas & 56 Leonard
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 16.0, -44.0, 0.42, -0.14, 5.0)')
                page.wait_for_timeout(300)
                (screenshots_dir / '24-tribeca-north-skyline-panorama.png').write_bytes(page.screenshot())

                # Barclay Street looking NNW straight through Public Plaza Park toward low-rise Park Pl, 56 Leonard & 33 Thomas
                page.evaluate('() => window.__GAME__?.teleportForQa(0.0, 1.5, 1.5, 0.12, -0.22, 5.5)')
                page.wait_for_timeout(300)
                (screenshots_dir / '25-barclay-through-plaza-longlines-jenga.png').write_bytes(page.screenshot())

                # West Barclay looking SW across Church St framing 90 Church St U.S. Post Office pilasters, eagles & H-tower
                page.evaluate('() => window.__GAME__?.teleportForQa(-41.0, 1.8, -2.5, 1.88, -0.22, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '26-90-church-post-office.png').write_bytes(page.screenshot())

                # West Barclay looking NW across Church St framing 100 Church St curtain wall, stainless arcade & 14th-fl setback
                page.evaluate('() => window.__GAME__?.teleportForQa(-41.0, 1.8, 4.2, 1.24, -0.22, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '27-100-church-and-barclay-west.png').write_bytes(page.screenshot())

                # Broadway at Barclay looking south down the Canyon of Heroes
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 2.4, 6.0, 3.14159, -0.14, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '35-broadway-canyon-of-heroes.png').write_bytes(page.screenshot())

                # Broadway & Vesey looking SW at St. Paul's Chapel portico, churchyard, white steeple & 195 Broadway
                page.evaluate('() => window.__GAME__?.teleportForQa(56.0, 2.4, 48.0, 2.52, -0.14, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '36-st-pauls-chapel-broadway.png').write_bytes(page.screenshot())

                # Church St at Barclay looking south toward WTC Plaza, Oculus, PAC NYC, 3/4 WTC & 55 Church St
                page.evaluate('() => window.__GAME__?.teleportForQa(-58.0, 2.6, 8.0, 3.14159, -0.12, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '37-church-st-wtc-oculus-south.png').write_bytes(page.screenshot())

                # Church St & Fulton close-up framing soaring white Oculus wings, portal & 3/4 WTC
                page.evaluate('() => window.__GAME__?.teleportForQa(-58.0, 2.8, 94.0, 2.23, -0.16, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '38-wtc-plaza-oculus-closeup.png').write_bytes(page.screenshot())

                # Church St facing east at Four Seasons west facade & CUT by Wolfgang Puck (99 Church St)
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 2.2, -22.5, -1.57, -0.10, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '39-cut-church-st-exterior.png').write_bytes(page.screenshot())

                # Broadway facing west at Woolworth Building 233 Broadway Grand Gothic Arch entrance
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 2.4, -23.6, 1.57, -0.16, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '40-woolworth-broadway-entrance.png').write_bytes(page.screenshot())

                # High-altitude aerial map check over City Hall Park, Park Row, Municipal Bldg & Brooklyn Bridge
                page.evaluate('() => window.__GAME__?.teleportForQa(125.0, 290.0, -70.0, 0.0, 1.38, 5.0)')
                page.wait_for_timeout(350)
                (screenshots_dir / '43-civic-center-aerial-map.png').write_bytes(page.screenshot())

                # Elevated junction view framing Park Row & Centre St meeting Brooklyn Bridge ramp + cloverleaf loop south of Municipal Bldg
                page.evaluate('() => window.__GAME__?.teleportForQa(168.0, 32.0, -86.0, -1.35, 0.22, 5.0)')
                page.wait_for_timeout(150)
                (screenshots_dir / '44-brooklyn-bridge-park-row-ramp.png').write_bytes(page.screenshot())

            # Verify real Press-E entry + exit round-trips for all four interiors
            interior_routes = [
                (
                    '10-barclay-lobby',
                    'Enter 10 Barclay Street Lobby',
                    'Exit to Barclay Street',
                    (0, 1.15, 11.4, 3.14159, 0.12),
                    (0, 1.15, 9.4, 0, 0.1),
                    '31-10-barclay-lobby.png',
                ),
                (
                    'woolworth-lobby',
                    'Enter Woolworth Building Lobby',
                    'Exit to 233 Broadway',
                    (49.5, 1.15, -23.6, 1.57, -0.14),
                    (0, 1.15, 14.3, 0, 0.1),
                    '32-woolworth-lobby.png',
                ),
                (
                    'four-seasons-lobby',
                    'Enter Four Seasons Hotel Lobby',
                    'Exit to Barclay Street',
                    (-26.0, 1.15, -8.0, 0, -0.08),
                    (0, 1.15, 12.0, 0, 0.1),
                    '33-four-seasons-lobby.png',
                ),
                (
                    'st-peters-interior',
                    "Enter St. Peter's Church",
                    'Exit to Barclay Street',
                    (-32.5, 2.05, 14.0, 3.14159, 0.08),
                    (0, 1.15, 15.6, 0, 0.1),
                    '34-st-peters-church-interior.png',
                ),
            ]
            for target_id, expected_prompt, expected_exit, ext_tp, exit_tp, shot_name in interior_routes:
                ex, ey, ez, eyaw, epitch = ext_tp
                page.evaluate(
                    f'() => window.__GAME__?.teleportForQa({ex}, {ey}, {ez}, {eyaw}, {epitch})'
                )
                try:
                    page.wait_for_function(
                        f"() => document.querySelector('.hud-interact-prompt')?.textContent?.includes({expected_prompt!r})",
                        timeout=20000,
                    )
                except Exception as exc:
                    diag = page.evaluate(
                        """() => ({
                            levelId: window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null,
                            state: window.__GAME__?.getDebugSnapshot?.()?.state ?? null,
                            stats: window.__GAME__?.getQaStats?.() ?? null,
                            prompt: document.querySelector('.hud-interact-prompt')?.textContent ?? null,
                            errors: null,
                        })"""
                    )
                    raise AssertionError(
                        f'Timed out waiting for prompt {expected_prompt!r} (target={target_id}): diag={diag}'
                    ) from exc
                page.keyboard.press('KeyE')
                page.wait_for_function(
                    f"() => window.__GAME__?.getDebugSnapshot?.()?.levelId === '{target_id}'",
                    timeout=15000,
                )
                page.wait_for_timeout(350)
                interior_stats = page.evaluate('() => window.__GAME__?.getQaStats?.() ?? null')
                if not interior_stats or interior_stats['physicsBodies'] <= 10:
                    raise AssertionError(
                        f'Unexpected stats in interior {target_id}: {interior_stats}'
                    )
                if screenshots_dir is not None:
                    (screenshots_dir / shot_name).write_bytes(page.screenshot())
                    if target_id == 'four-seasons-lobby':
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(-19.5, 1.15, -3.5, 0.12, -0.06, 4.6)'
                        )
                        page.wait_for_timeout(300)
                        (screenshots_dir / '41-cut-steakhouse-bar-interior.png').write_bytes(
                            page.screenshot()
                        )
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(-21.5, 1.15, 4.2, 3.14159, -0.06, 3.8)'
                        )
                        page.wait_for_timeout(300)
                        (screenshots_dir / '42-cut-bar-neon-closeup.png').write_bytes(
                            page.screenshot()
                        )

                ix, iy, iz, iyaw, ipitch = exit_tp
                page.evaluate(
                    f'() => window.__GAME__?.teleportForQa({ix}, {iy}, {iz}, {iyaw}, {ipitch})'
                )
                page.wait_for_function(
                    f"() => document.querySelector('.hud-interact-prompt')?.textContent?.includes({expected_exit!r})",
                    timeout=20000,
                )
                page.keyboard.press('KeyE')
                page.wait_for_function(
                    "() => window.__GAME__?.getDebugSnapshot?.()?.levelId === 'barclay-exterior'",
                    timeout=25000,
                )
                page.wait_for_timeout(200)

            final_stats = page.evaluate('() => window.__GAME__?.getQaStats?.() ?? null')
            desktop_touch_count = page.locator('.mobile-touch-controls').count()
            if desktop_touch_count != 0:
                raise AssertionError(
                    f'Expected 0 .mobile-touch-controls on desktop, found {desktop_touch_count}'
                )
            page.close()

            # Mobile phone smoke check (separate touch context; zero HUD impact on desktop)
            mobile_ctx = browser.new_context(
                viewport={'width': 390, 'height': 844},
                is_mobile=True,
                has_touch=True,
                user_agent=(
                    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) '
                    'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 '
                    'Mobile/15E148 Safari/604.1'
                ),
            )
            try:
                mpage = mobile_ctx.new_page()
                mpage.on(
                    'console',
                    lambda msg: errors.append(f'mobile console.{msg.type}: {msg.text}')
                    if msg.type == 'error'
                    else None,
                )
                mpage.on('pageerror', lambda exc: errors.append(f'mobile pageerror: {exc}'))
                mpage.on(
                    'response',
                    lambda res: errors.append(f'mobile http {res.status}: {res.url}')
                    if res.status >= 400 and not res.url.endswith('/favicon.ico')
                    else None,
                )
                mpage.goto(args.url, wait_until='domcontentloaded', timeout=25000)
                mpage.locator('#boot-loader').wait_for(state='detached', timeout=25000)
                mplay_btn = mpage.locator('button:has-text("Explore Street")')
                mplay_btn.wait_for(state='visible', timeout=15000)

                legend_text = mpage.locator('.controls-legend').inner_text()
                if 'Left Stick' not in legend_text or 'Drag Screen' not in legend_text:
                    raise AssertionError(f'Unexpected mobile title legend: {legend_text!r}')

                mplay_btn.tap()
                mpage.locator('.mobile-touch-controls').wait_for(state='visible', timeout=8000)
                mpage.locator('.touch-joystick').wait_for(state='visible', timeout=8000)
                mpage.locator('.touch-btn--jump').wait_for(state='visible', timeout=8000)
                mpage.locator('.touch-btn--sprint').wait_for(state='visible', timeout=8000)

                start_pos = mpage.evaluate(
                    '() => window.__GAME__?.getQaStats?.()?.playerPosition ?? null'
                )
                ring_box = mpage.locator('.touch-joystick-ring').bounding_box()
                if not start_pos or not ring_box:
                    raise AssertionError(f'Missing mobile joystick/player: {start_pos} {ring_box}')

                cx = ring_box['x'] + ring_box['width'] * 0.5
                cy = ring_box['y'] + ring_box['height'] * 0.5
                cdp = mobile_ctx.new_cdp_session(mpage)
                cdp.send(
                    'Input.dispatchTouchEvent',
                    {'type': 'touchStart', 'touchPoints': [{'x': cx, 'y': cy}]},
                )
                cdp.send(
                    'Input.dispatchTouchEvent',
                    {'type': 'touchMove', 'touchPoints': [{'x': cx, 'y': cy - 38}]},
                )
                moved = False
                for _ in range(20):
                    mpage.wait_for_timeout(120)
                    curr_pos = mpage.evaluate(
                        '() => window.__GAME__?.getQaStats?.()?.playerPosition ?? null'
                    )
                    if curr_pos and (
                        abs(curr_pos['x'] - start_pos['x']) > 0.15
                        or abs(curr_pos['z'] - start_pos['z']) > 0.15
                    ):
                        moved = True
                        break
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                if not moved:
                    end_pos = mpage.evaluate(
                        '() => window.__GAME__?.getQaStats?.()?.playerPosition ?? null'
                    )
                    raise AssertionError(
                        f'Mobile virtual joystick drag did not move player: {start_pos} -> {end_pos}'
                    )

                if screenshots_dir is not None:
                    mpage.wait_for_timeout(200)
                    (screenshots_dir / '28-mobile-portrait-hud.png').write_bytes(
                        mpage.screenshot()
                    )
                    mpage.set_viewport_size({'width': 844, 'height': 390})
                    mpage.wait_for_timeout(250)
                    (screenshots_dir / '29-mobile-landscape-hud.png').write_bytes(
                        mpage.screenshot()
                    )
            finally:
                mobile_ctx.close()

            elapsed = time.monotonic() - t0
            shots_msg = (
                f' screenshots={sorted(p.name for p in screenshots_dir.glob("*.png"))}'
                if screenshots_dir is not None
                else ''
            )
            print(
                f'QA_SMOKE_OK mode=full elapsed={elapsed:.2f}s errors={len(errors)} '
                f'physicsBodies={final_stats["physicsBodies"]} '
                f'landmarks={final_stats["beaconsCollected"]}/{final_stats["beaconsTotal"]} '
                f'desktopTouchHud={desktop_touch_count} mobileJoystick=ok'
                f'{shots_msg}'
            )
        finally:
            browser.close()

    if errors:
        for err in errors:
            print(f'ERROR: {err}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
