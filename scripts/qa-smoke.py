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
            page.locator('#boot-loader').wait_for(state='detached', timeout=25000)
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
            initial_loaded = page.evaluate(
                '() => window.__GAME__?.getDebugSnapshot?.()?.loadedInteriors ?? null'
            )
            if initial_loaded != []:
                raise AssertionError(f'Expected 0 interiors loaded at spawn, got {initial_loaded}')

            # Teleport to 10 Barclay Colonnade (landmark 1 + lazy-mounts 10 Barclay lobby behind revolving door)
            page.evaluate('() => window.__GAME__?.teleportForQa(0, 1.0, 11.4, Math.PI, 0.08, 4.6)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('1 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.loadedInteriors?.includes('10-barclay-lobby')",
                timeout=15000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'barclay-dusk'",
                timeout=8000,
            )

            page.wait_for_timeout(300)
            if screenshots_dir is not None:
                (screenshots_dir / '02-colonnade.png').write_bytes(page.screenshot())

            # Teleport to Four Seasons hinged doors to verify Pause/Resume prompt lifecycle
            page.evaluate('() => window.__GAME__?.teleportForQa(-26.0, 1.0, -8.2, 0, -0.04, 4.8)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('2 / 6 Landmarks')",
                timeout=8000,
            )
            interact_prompt = page.locator('.hud-interact-prompt')
            interact_prompt.wait_for(state='visible', timeout=8000)
            prompt_text = interact_prompt.inner_text()
            if 'Open Four Seasons Hotel Doors' not in prompt_text:
                raise AssertionError(f'Unexpected interact prompt text: {prompt_text!r}')

            # Pause hides interact prompt, Resume restores it
            page.keyboard.press('Escape')
            page.locator('#pause-title').wait_for(state='visible', timeout=8000)
            page.wait_for_function(
                "() => document.querySelectorAll('.hud-interact-prompt').length === 0",
                timeout=8000,
            )

            page.locator('button:has-text("Resume")').click()
            interact_prompt.wait_for(state='visible', timeout=8000)

            # Teleport into Public Plaza Park South Third (landmark 3)
            page.evaluate('() => window.__GAME__?.teleportForQa(-1.5, 1.0, -10.6, 0, 0.06, 5.2)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('3 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'park-sanctuary'",
                timeout=8000,
            )
            page.wait_for_timeout(250)
            if screenshots_dir is not None:
                (screenshots_dir / '03-plaza.png').write_bytes(page.screenshot())

            # Teleport to Woolworth Building 233 Broadway Grand Arch portal (landmark 4 + lazy-mounts Woolworth lobby)
            page.evaluate('() => window.__GAME__?.teleportForQa(49.5, 1.0, -23.6, 1.57, -0.14, 5.0)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('4 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'woolworth-gothic'",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.loadedInteriors?.includes('woolworth-lobby')",
                timeout=15000,
            )

            # Teleport across Broadway into City Hall Park Fountain Plaza (landmark 5)
            page.evaluate('() => window.__GAME__?.teleportForQa(95.0, 1.0, -34.0, -1.57, -0.10)')
            page.wait_for_function(
                "() => document.querySelector('.hud-badge')?.textContent?.includes('5 / 6 Landmarks')",
                timeout=8000,
            )
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.musicCue === 'park-sanctuary'",
                timeout=8000,
            )

            if screenshots_dir is not None:
                # Barclay St view framing flat-headed bronze storefronts, 5 Barclay portal & 2nd-floor Tudor arches
                page.evaluate('() => window.__GAME__?.teleportForQa(38.5, 1.0, 0.8, 0.10, -0.24)')
                page.wait_for_timeout(300)
                (screenshots_dir / '04-woolworth-arcade.png').write_bytes(page.screenshot())

                # Close-up upward view framing 4th-floor winged gargoyles, pier pinnacles & heraldic owls
                page.evaluate('() => window.__GAME__?.teleportForQa(37.4, 1.0, -4.5, 0, -0.58)')
                page.wait_for_timeout(300)
                (screenshots_dir / '05-woolworth-gargoyles.png').write_bytes(page.screenshot())

                # Unobstructed lower-Barclay sightline tilted skyward across Plaza toward full spire & buttresses
                page.evaluate('() => window.__GAME__?.teleportForQa(-25.0, 1.0, 1.0, -1.24, -0.68)')
                page.wait_for_timeout(300)
                (screenshots_dir / '06-woolworth-tower.png').write_bytes(page.screenshot())

                # Public Plaza Middle Third looking east at 30 Park Place limestone/ivy annex wall & Woolworth wings above
                page.evaluate('() => window.__GAME__?.teleportForQa(-3.5, 1.3, -24.0, -1.57, -0.42)')
                page.wait_for_timeout(300)
                (screenshots_dir / '07-plaza-woolworth-court.png').write_bytes(page.screenshot())

                # Plaza upward view framing both shorter copper-gabled wings, 4 court sky-ties & Broadway square tower
                page.evaluate('() => window.__GAME__?.teleportForQa(-3.5, 1.3, -24.0, -1.57, -0.68)')
                page.wait_for_timeout(300)
                (screenshots_dir / '08-woolworth-u-profile.png').write_bytes(page.screenshot())

                # Heroine front & rear 3/4 close-up portraits (framed for realistic 0.76x human scale)
                page.evaluate('() => window.__GAME__?.teleportForQa(0, 1.0, 7.2, 0.35, 0.16, 2.5)')
                page.wait_for_timeout(300)
                (screenshots_dir / '09-heroine-front.png').write_bytes(page.screenshot())

                page.evaluate('() => window.__GAME__?.teleportForQa(0, 1.0, 7.2, 2.75, 0.16, 2.5)')
                page.wait_for_timeout(300)
                (screenshots_dir / '10-heroine-back.png').write_bytes(page.screenshot())

                # Heroine sprinting in 3/4 profile framing bent knees, pumping elbows & trailing braid
                page.evaluate('() => window.__GAME__?.teleportForQa(-8.0, 1.0, 7.2, 0.25, 0.12, 2.4)')
                page.wait_for_timeout(200)
                page.keyboard.down('ShiftLeft')
                page.keyboard.down('KeyD')
                page.wait_for_timeout(450)
                (screenshots_dir / '30-heroine-sprint-stride.png').write_bytes(page.screenshot())
                page.keyboard.up('KeyD')
                page.keyboard.up('ShiftLeft')

                # Barclay St view framing 30 Park Place south parking garage alongside flat-headed Woolworth retail bays
                page.evaluate('() => window.__GAME__?.teleportForQa(18.0, 1.0, 1.5, 0.14, -0.16)')
                page.wait_for_timeout(300)
                (screenshots_dir / '11-plaza-garage-and-retail.png').write_bytes(page.screenshot())

                # Public Plaza Middle & North Thirds: curved benches, LED steps, West ADA ramp & cascading water table
                page.evaluate('() => window.__GAME__?.teleportForQa(1.0, 1.35, -22.5, 0.08, 0.06)')
                page.wait_for_timeout(300)
                (screenshots_dir / '12-plaza-middle-north.png').write_bytes(page.screenshot())

                # Broadway & Barclay looking ENE into City Hall Park gateway, fountain, City Hall, Park Row & Brooklyn Bridge
                page.evaluate('() => window.__GAME__?.teleportForQa(56.0, 1.2, 2.0, -1.35, -0.08)')
                page.wait_for_timeout(300)
                (screenshots_dir / '13-broadway-city-hall-park.png').write_bytes(page.screenshot())

                # City Hall Park looking NNE past Jacob Wrey Mould Fountain directly at New York City Hall portico & cupola
                page.evaluate('() => window.__GAME__?.teleportForQa(91.0, 1.3, -24.0, -0.58, -0.12, 5.2)')
                page.wait_for_timeout(300)
                (screenshots_dir / '14-city-hall-and-fountain.png').write_bytes(page.screenshot())

                # City Hall Park looking SE/E across Park Row framing 15/25/33/38 (Potter Bldg) & 41 Park Row
                page.evaluate('() => window.__GAME__?.teleportForQa(96.0, 1.4, -24.0, -2.16, -0.26)')
                page.wait_for_timeout(300)
                (screenshots_dir / '15-park-row-facades.png').write_bytes(page.screenshot())

                # City Hall Park looking east toward Park Row/Brooklyn Bridge ramp, anchorage, cables & Gothic tower
                page.evaluate('() => window.__GAME__?.teleportForQa(132.0, 1.4, -38.0, -1.18, -0.16, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '16-brooklyn-bridge-vista.png').write_bytes(page.screenshot())

                # Barclay Street West of Church St looking toward NYPD sawhorse barriers & cones
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 1.3, 0.5, 1.57, 0.04)')
                page.wait_for_timeout(300)
                (screenshots_dir / '17-barclay-west-barriers.png').write_bytes(page.screenshot())

                # Broadway North & Chambers St looking toward relocated north NYPD barriers
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 1.5, -172.0, 0.0, -0.08)')
                page.wait_for_timeout(300)
                (screenshots_dir / '18-broadway-barriers-north.png').write_bytes(page.screenshot())

                # Chambers St East looking toward Centre St & Municipal Building arch barriers
                page.evaluate('() => window.__GAME__?.teleportForQa(204.0, 2.0, -181.1, -1.35, -0.10)')
                page.wait_for_timeout(300)
                (screenshots_dir / '49-chambers-centre-barriers.png').write_bytes(page.screenshot())

                # Broadway South & Fulton St looking south toward barriers & Fulton Center
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 1.8, 86.0, 3.14159, -0.06)')
                page.wait_for_timeout(300)
                (screenshots_dir / '50-fulton-broadway-barriers.png').write_bytes(page.screenshot())

                # Church St & Park Place looking WNW at corner barriers
                page.evaluate('() => window.__GAME__?.teleportForQa(-46.0, 1.8, -43.7, 1.30, -0.06)')
                page.wait_for_timeout(300)
                (screenshots_dir / '51-park-place-church-barriers.png').write_bytes(page.screenshot())

                # Park Row & Centre St looking at Brooklyn Bridge ramp mouth & Centre St barriers
                page.evaluate('() => window.__GAME__?.teleportForQa(190.0, 2.2, -96.0, -1.25, -0.08)')
                page.wait_for_timeout(300)
                (screenshots_dir / '52-park-row-bridge-barriers.png').write_bytes(page.screenshot())

                # Park Place looking south into newly opened Public Plaza Park north steps
                page.evaluate('() => window.__GAME__?.teleportForQa(-1.5, 1.5, -42.5, 3.14159, 0.06)')
                page.wait_for_timeout(300)
                (screenshots_dir / '53-plaza-north-park-place-steps.png').write_bytes(page.screenshot())

                # Broadway & City Hall Park looking NNE toward Tweed Courthouse, 280 Broadway, 51 Chambers & Municipal Building
                page.evaluate('() => window.__GAME__?.teleportForQa(92.0, 1.4, -18.0, -0.39, -0.22)')
                page.wait_for_timeout(300)
                (screenshots_dir / '19-civic-center-skyline.png').write_bytes(page.screenshot())

                # Broadway North framing Park Place, Murray, Warren, Chambers west streetwall & 280/290 Broadway
                page.evaluate('() => window.__GAME__?.teleportForQa(62.0, 2.0, -32.0, 0.24, -0.20)')
                page.wait_for_timeout(300)
                (screenshots_dir / '20-broadway-murray-warren-chambers.png').write_bytes(page.screenshot())

                # City Hall / Civic Center vista framing Tweed, 31 Chambers, 26 Federal Plaza, Municipal Building & Brooklyn Bridge
                page.evaluate('() => window.__GAME__?.teleportForQa(114.0, 2.0, -52.0, -0.46, -0.22)')
                page.wait_for_timeout(300)
                (screenshots_dir / '21-municipal-federal-east-vista.png').write_bytes(page.screenshot())

                # Public Plaza Park South/Mid looking north across low-rise Park Place toward 33 Thomas & 56 Leonard
                page.evaluate('() => window.__GAME__?.teleportForQa(-1.5, 1.3, -14.5, 0.08, -0.20, 5.0)')
                page.wait_for_timeout(300)
                (screenshots_dir / '22-park-place-north-facades.png').write_bytes(page.screenshot())

                # Church St & Park Place looking NNW framing 27 Park Pl, 101 Warren, 30 Warren, 33 Thomas & 56 Leonard
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 2.0, -38.0, 0.22, -0.22, 5.2)')
                page.wait_for_timeout(300)
                (screenshots_dir / '23-church-st-warren-longlines-jenga.png').write_bytes(page.screenshot())

                # Elevated Church & Park Place vista framing 101 Warren St, 30 Warren, 33 Thomas & 56 Leonard
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 16.0, -44.0, 0.42, -0.14, 5.0)')
                page.wait_for_timeout(300)
                (screenshots_dir / '24-tribeca-north-skyline-panorama.png').write_bytes(page.screenshot())

                # Barclay Street looking NNW straight through Public Plaza Park toward low-rise Park Pl, 56 Leonard & 33 Thomas
                page.evaluate('() => window.__GAME__?.teleportForQa(0.0, 1.3, 1.5, 0.12, -0.22, 5.5)')
                page.wait_for_timeout(300)
                (screenshots_dir / '25-barclay-through-plaza-longlines-jenga.png').write_bytes(page.screenshot())

                # West Barclay looking SW across Church St framing 90 Church St U.S. Post Office pilasters, eagles & H-tower
                page.evaluate('() => window.__GAME__?.teleportForQa(-41.0, 1.6, -2.5, 1.88, -0.22, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '26-90-church-post-office.png').write_bytes(page.screenshot())

                # West Barclay looking NW across Church St framing 100 Church St curtain wall, stainless arcade & 14th-fl setback
                page.evaluate('() => window.__GAME__?.teleportForQa(-41.0, 1.6, 4.2, 1.24, -0.22, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '27-100-church-and-barclay-west.png').write_bytes(page.screenshot())

                # Broadway at Barclay looking south down the Canyon of Heroes
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 2.2, 6.0, 3.14159, -0.14, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '35-broadway-canyon-of-heroes.png').write_bytes(page.screenshot())

                # Broadway & Vesey looking SW at St. Paul's Chapel portico, churchyard, white steeple & 195 Broadway
                page.evaluate('() => window.__GAME__?.teleportForQa(56.0, 2.2, 48.0, 2.52, -0.14, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '36-st-pauls-chapel-broadway.png').write_bytes(page.screenshot())

                # Church St at Barclay looking south toward WTC Plaza, Oculus, PAC NYC, 3/4 WTC & 55 Church St
                page.evaluate('() => window.__GAME__?.teleportForQa(-58.0, 2.4, 8.0, 3.14159, -0.12, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '37-church-st-wtc-oculus-south.png').write_bytes(page.screenshot())

                # Church St & Fulton close-up framing soaring white Oculus wings, portal & 3/4 WTC
                page.evaluate('() => window.__GAME__?.teleportForQa(-58.0, 2.6, 94.0, 2.23, -0.16, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '38-wtc-plaza-oculus-closeup.png').write_bytes(page.screenshot())

                # Church St facing east at Four Seasons west facade & CUT by Wolfgang Puck (99 Church St)
                page.evaluate('() => window.__GAME__?.teleportForQa(-56.0, 2.0, -22.5, -1.57, -0.10, 4.8)')
                page.wait_for_timeout(300)
                (screenshots_dir / '39-cut-church-st-exterior.png').write_bytes(page.screenshot())

                # Broadway facing west at Woolworth Building 233 Broadway Grand Gothic Arch entrance
                page.evaluate('() => window.__GAME__?.teleportForQa(58.0, 2.0, -23.6, 1.57, -0.12, 4.8)')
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

                # Dedicated City Hall Park realism views for direct satellite comparison
                page.evaluate('() => window.__GAME__?.teleportForQa(132.0, 215.0, 37.0, 0.0, 1.1, 5.0)')
                page.wait_for_timeout(300)
                (screenshots_dir / '56-city-hall-park-aerial-topdown.png').write_bytes(page.screenshot())

                page.evaluate('() => window.__GAME__?.teleportForQa(75.6, 1.4, 20.0, -0.45, -0.06, 4.8)')
                page.wait_for_timeout(250)
                (screenshots_dir / '57-city-hall-south-tip-teardrop.png').write_bytes(page.screenshot())

                page.evaluate('() => window.__GAME__?.teleportForQa(104.0, 1.4, -129.5, -1.52, -0.08, 4.8)')
                page.wait_for_timeout(250)
                (screenshots_dir / '58-city-hall-greenway-tweed.png').write_bytes(page.screenshot())

                page.evaluate('() => window.__GAME__?.teleportForQa(176.0, 1.6, -128.0, -1.95, -0.08, 4.8)')
                page.wait_for_timeout(250)
                (screenshots_dir / '59-city-hall-east-transit-plaza.png').write_bytes(page.screenshot())

            # Verify seamless lazy-loaded entries & exits WITHOUT scene reload:
            # - 10 Barclay & Woolworth: walk straight through spinning revolving doors
            # - Four Seasons (+ CUT) & St. Peter's: press E to swing hinged double doors open, then walk straight in
            seamless_routes = [
                (
                    '10-barclay-lobby',
                    'revolving',
                    None,
                    (0, 1.0, 12.2, 3.14159, 0.06, 4.0),
                    (0, 1.0, 20.5, 3.14159, 0.08, 4.2),
                    '31-10-barclay-lobby.png',
                ),
                (
                    'woolworth-lobby',
                    'revolving',
                    None,
                    (49.2, 1.0, -23.6, 1.5708, -0.06, 4.2),
                    (40.5, 1.0, -23.6, 1.5708, -0.08, 4.4),
                    '32-woolworth-lobby.png',
                ),
                (
                    'four-seasons-lobby',
                    'hinged',
                    'Open Four Seasons Hotel Doors',
                    (-26.0, 1.0, -8.3, 0, 0.06, 4.2),
                    (-26.0, 1.0, -16.2, 0, 0.04, 4.0),
                    '33-four-seasons-lobby.png',
                ),
                (
                    'st-peters-interior',
                    'hinged',
                    "Open St. Peter's Church Doors",
                    (-32.5, 1.9, 14.0, 3.14159, 0.06, 4.2),
                    (-32.5, 1.9, 21.8, 3.14159, 0.04, 4.2),
                    '34-st-peters-church-interior.png',
                ),
                (
                    'woolworth-parking-garage',
                    'barrier',
                    None,
                    (11.2, 1.0, -7.8, 0.0, 0.06, 4.4),
                    (17.4, -3.05, -22.1, -1.5708, -0.05, 4.4),
                    '46-woolworth-garage-p1.png',
                ),
            ]
            for target_id, door_kind, open_prompt, ext_tp, interior_shot_tp, shot_name in seamless_routes:
                ex, ey, ez, eyaw, epitch, edist = ext_tp
                page.evaluate(
                    f'() => window.__GAME__?.teleportForQa({ex}, {ey}, {ez}, {eyaw}, {epitch}, {edist})'
                )
                page.wait_for_function(
                    f"() => window.__GAME__?.getDebugSnapshot?.()?.loadedInteriors?.includes({target_id!r})",
                    timeout=15000,
                )
                if door_kind == 'hinged' and open_prompt is not None:
                    page.wait_for_function(
                        f"() => document.querySelector('.hud-interact-prompt')?.textContent?.includes({open_prompt!r})",
                        timeout=10000,
                    )
                    page.keyboard.press('KeyE')
                    # Wait for doors to swing open before walking in
                    page.wait_for_timeout(850)
                elif door_kind == 'barrier':
                    # Wait for proximity-lifting boom gate arm to swing up
                    page.wait_for_timeout(650)
                    if screenshots_dir is not None:
                        (screenshots_dir / '45-woolworth-garage-entrance.png').write_bytes(
                            page.screenshot()
                        )
                else:
                    page.wait_for_timeout(150)

                page.keyboard.down('KeyW')
                try:
                    page.wait_for_function(
                        f"() => window.__GAME__?.getDebugSnapshot?.()?.levelId === {target_id!r}",
                        timeout=14000,
                    )
                except Exception as exc:
                    diag = page.evaluate(
                        """() => ({
                            levelId: window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null,
                            loadedInteriors: window.__GAME__?.getDebugSnapshot?.()?.loadedInteriors ?? null,
                            stats: window.__GAME__?.getQaStats?.() ?? null,
                            prompt: document.querySelector('.hud-interact-prompt')?.textContent ?? null,
                        })"""
                    )
                    raise AssertionError(
                        f'Failed to walk seamlessly into {target_id} ({door_kind}): diag={diag}'
                    ) from exc
                finally:
                    page.keyboard.up('KeyW')

                page.wait_for_timeout(450)
                interior_stats = page.evaluate('() => window.__GAME__?.getQaStats?.() ?? null')
                if not interior_stats or interior_stats['physicsBodies'] <= 10:
                    raise AssertionError(
                        f'Unexpected stats in interior {target_id}: {interior_stats}'
                    )
                if screenshots_dir is not None:
                    sx, sy, sz, syaw, spitch, sdist = interior_shot_tp
                    page.evaluate(
                        f'() => window.__GAME__?.teleportForQa({sx}, {sy}, {sz}, {syaw}, {spitch}, {sdist})'
                    )
                    page.wait_for_timeout(400)
                    (screenshots_dir / shot_name).write_bytes(page.screenshot())
                    if target_id == '10-barclay-lobby':
                        # World coordinates inside seamlessly mounted 10 Barclay Lobby:
                        # mount pos [0, 0.175, 26.25], rot [0, PI, 0], scale [1, 0.96, 1]
                        # local (-X) maps to world (+X); hallway runs local x = -6.8..-18.0 -> world x = +6.8..+18.0
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(5.5, 1.0, 34.35, -1.5708, 0.04, 3.6)'
                        )
                        page.wait_for_timeout(400)
                        hall_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if hall_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby at hallway entrance, got {hall_level_id}'
                            )
                        (screenshots_dir / '31b-10-barclay-elevator-hallway.png').write_bytes(
                            page.screenshot()
                        )
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(14.0, 1.0, 34.35, -1.5708, 0.04, 3.6)'
                        )
                        page.wait_for_timeout(300)
                        deep_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if deep_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby deep in elevator hall, got {deep_level_id}'
                            )
                        # Low-rise north wall bank (3 elevators, floors 1-30) looking north inside main elevator hall
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(12.4, 1.0, 34.4, 0.0, -0.04, 2.2)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '31f-10-barclay-lowrise-bank.png').write_bytes(
                            page.screenshot()
                        )
                        # Perpendicular high-rise offshoot (worldX=10.0..14.8, worldZ=36.9..47.3)
                        # Looking south from middle low-rise elevator through bronze archway into high-rise offshoot
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(12.4, 1.0, 36.2, 3.14159, 0.02, 2.4)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '31g-10-barclay-highrise-offshoot.png').write_bytes(
                            page.screenshot()
                        )
                        # Inside offshoot looking east straight at bench & 10 Barclay in Old Manhattan mural
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(12.8, 1.0, 41.3, -1.5708, -0.06, 2.2)'
                        )
                        page.wait_for_timeout(400)
                        mural_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if mural_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby inside high-rise offshoot, got {mural_level_id}'
                            )
                        (screenshots_dir / '31h-10-barclay-old-manhattan-mural.png').write_bytes(
                            page.screenshot()
                        )
                        # Inside offshoot looking west at the 3 high-rise elevators (floors 31-58)
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(12.0, 1.0, 41.3, 1.5708, -0.06, 2.2)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '31i-10-barclay-highrise-elevators.png').write_bytes(
                            page.screenshot()
                        )
                        # East doorway of lower elevator lobby looking up the slight incline ramp toward package room
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(15.6, 1.0, 34.35, -1.5708, -0.04, 3.0)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '31j-10-barclay-service-ramp.png').write_bytes(
                            page.screenshot()
                        )
                        # Package room & service entrance lobby (packages desk, shelves, boxes, service door)
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(27.2, 1.65, 35.1, -0.45, -0.04, 2.5)'
                        )
                        page.wait_for_timeout(400)
                        pkg_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if pkg_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby in package room, got {pkg_level_id}'
                            )
                        (screenshots_dir / '31k-10-barclay-package-room.png').write_bytes(
                            page.screenshot()
                        )
                        # Looking south inside package room at dry cleaning & valet office booth
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(28.6, 1.65, 35.5, 3.14159, -0.04, 2.3)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '31l-10-barclay-dry-cleaner.png').write_bytes(
                            page.screenshot()
                        )
                        # Rear hallway connecting east into the Barclay Tower Garage (Vesey St)
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(31.8, 1.65, 34.75, -1.5708, -0.04, 2.8)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '31m-10-barclay-rear-hallway-garage.png').write_bytes(
                            page.screenshot()
                        )
                        # Inside Barclay Tower Garage (Vesey St): parked cars, stalls, columns & roll-up gate
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(41.8, 1.65, 35.8, 3.14159, -0.05, 4.0)'
                        )
                        page.wait_for_timeout(400)
                        garage_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if garage_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby inside Vesey St garage, got {garage_level_id}'
                            )
                        (screenshots_dir / '31n-10-barclay-vesey-garage.png').write_bytes(
                            page.screenshot()
                        )
                        # Exterior view on Vesey St looking north at the Barclay Tower Garage portal
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(41.8, 1.0, 54.0, 0.0, 0.08, 4.8)'
                        )
                        page.wait_for_timeout(400)
                        (screenshots_dir / '31o-vesey-st-garage-exterior.png').write_bytes(
                            page.screenshot()
                        )
                        # Left seating wing (world +X) looking out through huge east colonnade windows
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(8.8, 1.0, 24.05, 0.15, -0.04, 3.6)'
                        )
                        page.wait_for_timeout(400)
                        lw_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if lw_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby in left seating wing, got {lw_level_id}'
                            )
                        (screenshots_dir / '31c-10-barclay-left-wing-windows.png').write_bytes(
                            page.screenshot()
                        )
                        # Right seating wing (world -X) looking out through huge west colonnade windows
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(-8.8, 1.0, 24.05, -0.15, -0.04, 3.6)'
                        )
                        page.wait_for_timeout(400)
                        rw_level_id = page.evaluate(
                            '() => window.__GAME__?.getDebugSnapshot?.()?.levelId ?? null'
                        )
                        if rw_level_id != '10-barclay-lobby':
                            raise AssertionError(
                                f'Expected 10-barclay-lobby in right seating wing, got {rw_level_id}'
                            )
                        (screenshots_dir / '31d-10-barclay-right-wing-windows.png').write_bytes(
                            page.screenshot()
                        )
                        # Outside-looking-in colonnade view of the huge double-height windows & lit seating wing
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(7.5, 1.0, 11.4, 3.14159, -0.08, 3.6)'
                        )
                        page.wait_for_timeout(400)
                        (screenshots_dir / '31e-10-barclay-colonnade-windows.png').write_bytes(
                            page.screenshot()
                        )
                    elif target_id == 'four-seasons-lobby':
                        # World coordinates inside seamlessly mounted CUT West Wing:
                        # mount pos [-26.0, 0.16, -23.2], scale [0.88, 0.96, 0.96]
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(-39.5, 1.0, -25.8, 0.18, -0.04, 4.0)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '41-cut-steakhouse-bar-interior.png').write_bytes(
                            page.screenshot()
                        )
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(-40.8, 1.0, -18.2, 3.14159, -0.06, 2.4)'
                        )
                        page.wait_for_timeout(350)
                        (screenshots_dir / '42-cut-bar-neon-closeup.png').write_bytes(
                            page.screenshot()
                        )
                    elif target_id == 'woolworth-parking-garage':
                        # P2 EV charging & executive deck (mount [27.4, 0, -23.6], P2 floor y = -8.40)
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(23.5, -7.25, -23.4, 1.5708, -0.05, 4.6)'
                        )
                        page.wait_for_timeout(400)
                        (screenshots_dir / '47-woolworth-garage-p2-ev.png').write_bytes(
                            page.screenshot()
                        )
                        # P3 deep sub-basement & 1913 Woolworth caisson vault (P3 floor y = -12.60)
                        page.evaluate(
                            '() => window.__GAME__?.teleportForQa(33.5, -11.45, -24.6, -1.5708, -0.04, 4.8)'
                        )
                        page.wait_for_timeout(400)
                        (screenshots_dir / '48-woolworth-garage-p3-vault.png').write_bytes(
                            page.screenshot()
                        )

            # Return far away to City Hall Park and confirm ALL interiors unload cleanly
            page.evaluate('() => window.__GAME__?.teleportForQa(95.0, 1.0, -34.0, -1.57, -0.10)')
            page.wait_for_function(
                "() => window.__GAME__?.getDebugSnapshot?.()?.levelId === 'barclay-exterior' && "
                "(window.__GAME__?.getDebugSnapshot?.()?.loadedInteriors?.length ?? -1) === 0",
                timeout=15000,
            )
            page.wait_for_timeout(200)

            # Crate pick-up, overhead carry, and throw verification at standalone delivery_crate_4
            page.evaluate('() => window.__GAME__?.teleportForQa(-19.5, 1.0, 5.9, -0.55, 0.08, 3.8)')
            page.wait_for_timeout(350)
            crate_prompt = page.locator('.hud-interact-prompt')
            crate_prompt.wait_for(state='visible', timeout=8000)
            crate_prompt_text = crate_prompt.inner_text()
            if 'Pick Up Crate' not in crate_prompt_text:
                raise AssertionError(f'Expected Pick Up Crate prompt, got {crate_prompt_text!r}')

            page.keyboard.press('e')
            page.wait_for_function(
                "() => window.__GAME__?.getQaPropState?.()?.heldPropId !== null",
                timeout=8000,
            )
            page.wait_for_timeout(400)
            held_state = page.evaluate('() => window.__GAME__?.getQaPropState?.() ?? null')
            held_player = page.evaluate('() => window.__GAME__?.getQaStats?.()?.playerPosition ?? null')
            if not held_state or not held_player or not held_state['heldPropId']:
                raise AssertionError(f'Expected held crate state, got {held_state} {held_player}')
            held_id = held_state['heldPropId']
            held_prop = next((p for p in held_state['props'] if p['id'] == held_id), None)
            if not held_prop or held_prop['position']['y'] <= held_player['y'] + 0.9:
                raise AssertionError(f'Held crate not positioned overhead: prop={held_prop} player={held_player}')
            throw_prompt_text = crate_prompt.inner_text()
            if 'Throw Crate' not in throw_prompt_text:
                raise AssertionError(f'Expected Throw Crate prompt, got {throw_prompt_text!r}')

            if screenshots_dir is not None:
                (screenshots_dir / '54-heroine-holding-crate.png').write_bytes(page.screenshot())

            # Walk briefly into open Barclay Street (NE along camera yaw -0.55) so she faces the road, then throw
            page.keyboard.down('w')
            page.wait_for_timeout(320)
            page.keyboard.up('w')
            page.wait_for_timeout(60)
            pre_throw_state = page.evaluate('() => window.__GAME__?.getQaPropState?.() ?? null')
            pre_throw_prop = (
                next((p for p in pre_throw_state['props'] if p['id'] == held_id), None)
                if pre_throw_state
                else None
            )
            if not pre_throw_prop:
                raise AssertionError(f'Missing crate {held_id} before throw: {pre_throw_state}')

            page.keyboard.press('e')
            page.wait_for_function(
                "() => window.__GAME__?.getQaPropState?.()?.heldPropId === null",
                timeout=8000,
            )
            page.wait_for_timeout(160)
            if screenshots_dir is not None:
                (screenshots_dir / '55-crate-thrown-arc.png').write_bytes(page.screenshot())

            page.wait_for_timeout(850)
            post_throw_state = page.evaluate('() => window.__GAME__?.getQaPropState?.() ?? null')
            post_throw_prop = (
                next((p for p in post_throw_state['props'] if p['id'] == held_id), None)
                if post_throw_state
                else None
            )
            if not post_throw_prop or post_throw_state['heldPropId'] is not None:
                raise AssertionError(f'Crate still held or missing after throw: {post_throw_state}')
            throw_dist = (
                (post_throw_prop['position']['x'] - pre_throw_prop['position']['x']) ** 2
                + (post_throw_prop['position']['z'] - pre_throw_prop['position']['z']) ** 2
            ) ** 0.5
            if throw_dist <= 3.0:
                raise AssertionError(
                    f'Thrown crate did not travel >3.0m (dist={throw_dist:.2f}m): '
                    f'{pre_throw_prop["position"]} -> {post_throw_prop["position"]}'
                )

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
