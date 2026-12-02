# Longshot â€“ Maestro Android project (Windows friendly)

The app ID `com.targetvision.longshot` is already written inside every file,
so there is NO variable to set. It works in Maestro Studio and in Command Prompt.

## Start (5 minutes)
1. Start your emulator or plug in your phone (USB debugging ON), install Longshot.
2. Double-click `check_setup.bat`. You must see: a Maestro version, one device, and
   `package:com.targetvision.longshot`.
3. Run the first test (only opens the app):
   `run.bat tests\00_setup\00_app_launches.yaml`
   In Maestro Studio: open this folder, click that file, press Run.
4. Run the first real test: `run.bat tests\01.location\LONGSHOT-54_prompt_displayed.yaml`

## Commands
| What | Command |
|---|---|
| One test | `run.bat tests\01.location\LONGSHOT-54_prompt_displayed.yaml` |
| A folder | `run.bat tests\01.location` |
| Everything that needs no preparation | `run_all.bat` |
| By tag | `run_tag.bat smoke` / `run_tag.bat location` |

## Structure
- `pages/`  reusable steps (selectors live ONLY here)
- `tests/`  one file per Jira case, only calls pages
- Tags `needs-wifi-off`, `needs-camera`, `needs-longshot-wifi`... = prepare the device first
  (Wi-Fi off: `adb shell svc wifi disable`, back on: `adb shell svc wifi enable`).
  The camera must be on, but the phone joins the HAWK Wi-Fi by itself: `pages/common/ensureCameraWifi.yaml`
  runs from `openFirstCamera`, so every flow that opens the live feed gets it. Change the network name there.
- Tag `real-device` = the test switches between the saved Wi-Fi networks "BS23 - Guest" and the
  HAWK camera Wi-Fi in Android Settings itself (Samsung menus). Not run by `run_all.bat`.
- LONGSHOT-5 and LONGSHOT-22 turn Wi-Fi off themselves (airplane mode) and turn it back on at the end.
- LONGSHOT-25 and LONGSHOT-158 need TWO cameras on (like LONGSHOT-155); LONGSHOT-26 needs exactly ONE.
- Two-camera flows (tag `needs-2-cameras`, e.g. LONGSHOT-203) use the Longshot Wi-Fi `MARKS-306540-7`, not HAWK.
  They set env `CAMERAS: '2'` in their header, and `ensureCameraWifi` then joins MARKS-306540-7 whenever the
  Camera tab shows another network. The phone must have it saved (it does, as of 2026-11-13). The name lives in
  `pages/common/cameras.js` (`output.MULTI_CAMERA_WIFI`); override for one run with `-e MULTI_CAMERA_WIFI_NAME=...`.
  `run_full.bat` still skips `needs-2-cameras`. The two cameras themselves are called "Camera 6" and
  "Camera 7" (`pages/common/cameras.js`, seen 2026-11-13); on the HAWK bench there is one camera, "Hawk".

## Multi-camera tests
`tests/05.multi_camera/` covers the Qase suite "Multiple Camera Management" (`qase/Multiple_Camera_Management.csv`),
one flow per case, named MC-&lt;case number in that file&gt;. Run them with
`run_folder.bat tests\05.multi_camera` (one area: `run_folder.bat tests\05.multi_camera\04.rename`).
Both cameras must be on and the phone needs the saved Wi-Fi `MARKS-306540-7`; every flow sets `CAMERAS: '2'`
and joins that network by itself. `run_full.bat` and `run_all.bat` skip them (tag `needs-2-cameras`).
| Area | Cases |
|---|---|
| 01.detection | both cameras listed, on another Wi-Fi the warning shows and the last cameras stay listed as offline (grey dot, intended), no duplicates after 5 refreshes, list in landscape |
| 02.switching | open a camera from the list, switch and switch back, 10 switches in a row, pick the active one, background, relaunch |
| 03.active_indicator | which camera is marked active on the feed, in the panel, after switching and after the background |
| 04.rename | rename and save, cancel, empty / spaces-only / duplicate / 100-character / special-character names, other camera untouched, name after restart |
| 05.name_consistency | the new name on the tab, on the feed and panel, in Camera Settings, on the last camera card, after switching |
| 06.per_camera_settings | each camera keeps its own Frame Correction (44-46), Measurement Setup (47-50), shot markers, groups, card values and notes (51-54), Undo / Clear Markers stay on one camera (55-56), Blinker timeline (57-59), all of it through 5 switches, via the Camera tab and after the background (60-62) |

- The cameras are renamed in the **Camera Settings** sheet (gear on the Camera tab): a pencil per row turns it
  into a name field with a green tick and an X. Rows are tapped by position (`pages/multiCamera/rowPoint.js`),
  measured with exactly two cameras listed. Every rename flow puts the bench names back at the end and repairs
  them at the start (`resetCameraNames`), so a flow that stopped half way cannot break the next one.
- Tag `visual-check` = the flow proves what it can and leaves a screenshot for the rest. The "CAMERAS n/n" panel
  on the live feed shows no text to Maestro (`pages/feedDisplay/openCameraPanel.yaml`), so which camera is listed
  or marked there can only be judged by eye, in `reports\...\output\<flow>\...*_check*.png`.
- Per-camera settings (`06.per_camera_settings`): Target 1 / Target 2 = the first / second bench camera. Each
  flow opens the first camera by name and switches with the CAMERAS panel by position (`switchCamera.yaml`,
  `TO: first | second`).
  "Resume Previous Session?" shows only when a camera is opened **from the Camera tab** and a previous session
  exists. With no session the feed opens as it is, and a switch in the CAMERAS panel never shows it (confirmed by QA,
  2026-11-16). So panel switches answer nothing and each camera just keeps its own values. A flow's first opening
  answers **Dismiss**, so an earlier flow's session cannot leak in. Later openings from the Camera tab (MC-61) pass
  `SESSION: 'keep'` (**Resume**): Dismiss there ends today's session and wipes the first camera's work.
  `pages/multiCamera/answerResumePrompt.yaml` saves a screenshot of every prompt it answers.
  What is read and how:
  - Frame Correction: the Straighten / Vertical perspective values on the tool buttons are remembered per camera
    (`setCameraCorrection.yaml`, keys `T1` / `T2`) and compared later (`assertCameraCorrection.yaml`); "no correction"
    = both rulers at 0 (`assertNoCorrection.yaml`). The crop frame is a screenshot. One ruler step + on Target 1
    and - on Target 2 stands in for the Qase values +5 / -5 (rulers are dragged, values cannot be typed).
  - Measurement, markers, groups, notes: from the Shot Marker Card, which only shows with Measurement Active, so
    these flows set up measurement on a camera before placing its markers. The card header gives the shot count and
    the target distance ("3 / G1 100 YD", `assertCardDistance.yaml`); Target 1 uses 100 yd and Target 2 200 yd
    (`setupMeasurement.yaml` env `TARGET_DISTANCE`). An unchanged Group Size value (`assertCardValueSame.yaml`)
    stands for unchanged reference points and reference size.
  - Blinker: "shots" are Blinker snapshots, one per Blinker tap (markers are not snapshots). A camera with fewer
    than 2 snapshots does not blink on a tap, which proves each camera counts only its own. The timeline is a screenshot.
  - In MC-60/61 the correction is made in Start measurement's Frame Correction step
    (`setupMeasurementWithCorrection.yaml`), so measurement setup cannot drop it.
- Qase `automation` column in the CSV: `automated` (34 cases: the flow decides pass/fail by itself),
  `to-be-automated` (16 cases: 10-14, 18-24, 30, 39, 57, 58 - a flow exists, but the main check is the screenshot),
  `is-not-automated` (13 cases: no flow, see the next point).
- Not automated, and why: a third camera, or a camera powered on, powered off or power cycled during the test
  (cases 02, 04, 05, 08, 15, 36 - nobody can switch a camera at the right moment from a flow); switching,
  renaming, the active marker and per-camera settings in landscape or Split Screen (16, 17, 25, 37, 43, 63 - the
  panel and sheet positions above were measured in portrait).

## Multi-Lens View tests
`tests/06.multi_lens_view/` covers the Qase suite "Multi-Lens View" (suite 88): LONG-1763 (Range View, the floating
preview, split view) and LONG-1764 (both phone views). One flow per case, named LONGSHOT-&lt;Qase id&gt;. Run them with
`run_folder.bat tests\06.multi_lens_view` (one area: `run_folder.bat tests\06.multi_lens_view\04.split_view`).
**Not run on the phone yet (written 2026-11-19 without it).** Every tap point comes from the Figma, not from the
phone: they all live in `pages/multiLens/mlPoint.js` (tag `needs-measure`). Measure them on the new build, fix the
values and the `TODO(measure)` notes, run the folder, then set the Qase cases from "to be automated" to "automated".
The regression run leaves the folder out until then (`regression.cfg`).
| Area | Cases |
|---|---|
| 01.camera_button | 670 opens Shooter View first, 671 last-used view kept after restart, 672 button follows the preview's saved place |
| 02.floating_preview | 673 default place and size, 674 landscape size, 675 tap shows the actions, 676 switch camera, 677 close, 679 permission denied |
| 03.resize_mode | 681 scrim and handles, 682 move but not over the toolbar, 683 size limits and 3:4, 684 place saved per orientation |
| 04.split_view | 685 no labels, 686 divider opens the Action Menu, 687 switch from the menu, 688 swap sides, 689 close, 690 whole picture with bars, 691/692 Target View features with Range View |
| 05.landscape | 693 Target View right and menu side, 694 rotating keeps split view |
| 06.styling_and_copy | 695/696 surfaces (by eye), 697 menu strings (English) |
| 07.both_phone_views | 699-713 (LONG-1764): Add Range/Shooter View, layouts, the x and its 2 s timer, close one view, menu, swap, close, unsupported phone, features, 10 minutes, background, strings |
- How the checks work: the Action Menu items are text, so the menu is the readable proof that split view is open and
  which phone view it shows ("Switch to Shooter View" = Range View is open; no Add/Switch item = both are open).
  The preview and the panes have no labels: `pages/multiLens/paneCompare.yaml` compares their pixels before and after
  (pixelcheck helper, `pixelcheck.bat`), and screenshots cover size, place and colours.
- Start point: `pages/multiLens/startTargetViewShooter.yaml` opens Target View and makes Shooter View the last-used
  view (the app keeps the last-used view across restarts). Flows that move the preview put it back in its default
  corner (`movePreviewBack.yaml`, also in `onFlowComplete`).
- Tags: `long-1763` / `long-1764`; `dual-camera-phone` (needs a phone that runs both cameras at once - they fail at
  "Add Range View" otherwise); `unsupported-phone` (LONGSHOT-709, run on a phone that can NOT, fails on one that can);
  `partial-manual` (690: Maestro has no pinch, so zoom and pan stay manual); `english-only` (697, 713: Maestro cannot
  change the phone language, so the other 9 languages stay manual).
- No flow, manual in Qase: 678 (pinch on the preview), 680 (iOS mirroring), 698 (a device without a front or rear camera).
- A real "first time" (670, 673, 674) needs a fresh install: clearing the app data on the camera Wi-Fi sends Longshot
  to Google Play (see Full flow tests), so the flows start from "last-used view = Shooter View" instead.
- Ticket vs Figma: the ticket puts the camera button at the side edge nearest the preview's saved place, the Figma
  notes keep it in the bottom left; the ticket says the x hides after 2 s, one Figma note says 3 s. The flows follow
  the ticket (672, 704).
- The old Split Screen pages (`pages/shooterView/`) now use this UI too, so `13.shooter_view_split`, FLOW-1/3/5,
  `run_split.bat` (`LAYOUT=split`) and LONGSHOT-64/65 go through the camera button and the divider menu. In Studio,
  env `PHONE_VIEW` = `range` (or `both`) runs the split areas with Range View (or both phone views) in the lower half.

## More menu tests
`tests/07.more_menu/` covers the More tab (third icon of the bottom navigation), one flow per case, named
MORE-&lt;nn&gt;. Run them with `run_folder.bat tests\07.more_menu`. They need no camera and no special Wi-Fi.
| Area | Cases |
|---|---|
| 01.page | 01 every item in English, switches OFF by default; 02 More tab kept after background |
| 02.language | 03 sheet lists the 9 languages, English marked; 04 close with X; 05 close by tapping outside; 06 pick the current language; **07-14 change to Español (México), Español (España), Tiếng Việt, 简体中文, 한국어, Deutsch, Français, Italiano: every text converts**; 15 back to English; 16 language kept after restart; 17 Gallery and Camera tabs follow the language |
| 03.switches | 18-20 Export Measurement Data / Enable Camera Audio / Stream Stats ON and OFF (the others untouched; Camera Audio ON asks "Enable Camera Audio?": Cancel keeps it OFF, Confirm turns it ON, OFF asks nothing); 21 switches kept after restart |
| 04.legacy_media | 22 Import > Cancel; 23 Import > Confirm > "No Legacy Media" > Dismiss (tag `no-legacy-media`) |
| 05.links | 24 Longshot Advisor Portal (advisor.longshotcameras.com/app), 25 Request Translation (/features), 26 Report a Bug (/bugs/new), in Chrome, then back (tag `needs-internet`) |
- Language cases 07-14 (`pages/more/verifyLanguageChange.yaml`, env `LANG`) change the language from the More page,
  then check every More page text in that language AND that no English text is left, the Select Language sheet
  (title, the language marked), both legacy-media dialogs and the "Enable Camera Audio?" dialog ("Longshot
  Support" stays English in every language, taken as a name). Every flow puts the app back to English
  (`resetLanguage.yaml` in `onFlowComplete`).
- All texts of the 9 languages live in one table, `pages/more/strings.js` (codes `en esMX esES vi zh ko de fr it`),
  read from app 5.4.7 (112). A new translation or a new language only needs a change there.
- The five Preferences rows share ONE accessibility label ("Language\nEnglish\nExport Measurement Data..."), so
  each row text is checked as a whole line of that label. The switches, the Language row, the sheet's X and the
  bottom-navigation icons have no label of their own: they are tapped by position (SM-A135F), and the switch
  state and the selected language are pixel checks (`pixel-check`, needs `pixelcheck.bat` in Studio).
- MORE-17 fails on 5.4.7 (112): the Target Studio card on the Camera tab ("Pick from your gallery — measure shots
  without the camera." and START) stays in English in all 8 languages.

## Wi-Fi journey tests
`tests/00.wifi_journey/` has one flow per case. Each flow sets up its own Wi-Fi state, so it can run alone.
All of them need the real phone with the saved networks "BS23 - Guest" and the HAWK camera Wi-Fi.
Quit Maestro Studio first: `maestro test` cannot start while Studio is running (disconnecting is not enough).
`run_wifi_journey.bat` runs them all except case 14.
| Case | Checks |
|---|---|
| 01 | Non-Longshot Wi-Fi: status row, warning, generic card or last camera card |
| 02 | Camera Wi-Fi: status row, OPEN opens the live feed (taps SCAN first if it shows) |
| 03 | Wi-Fi off: message, GO TO SETTINGS, generic card or last camera card |
| 04 | OPEN SETTINGS (GO TO SETTINGS in the fresh state) opens Wi-Fi settings, warning still there after returning |
| 05 | Tapping the connected Wi-Fi name opens Wi-Fi settings |
| 06 | Last camera card follows the camera last connected to, generic card hidden |
| 07 | Camera Wi-Fi: no warning, no Wi-Fi off message, OPEN, last camera card |
| 08 | GO TO SETTINGS opens Wi-Fi settings, message still there after returning |
| 09 | HOW TO CONNECT opens the instructions, Back returns |
| 10 | Wi-Fi off while the app is open: message appears without a restart |
| 11 | Wi-Fi back on while the app is open: message goes away without a restart |
| 12 | Non-Longshot to camera Wi-Fi without a restart: warning goes away, OPEN appears |
| 13 | Camera to non-Longshot Wi-Fi without a restart: warning appears |
| 14 | Fresh install: generic card and warning. CLEARS THE APP'S DATA, tag `needs-clean-install` |
| 15 | Automatic scan: OPEN appears on camera Wi-Fi without tapping SCAN |

## Target View tests
- Folders are numbered in run order: `tests/00.wifi_journey`, `00_setup`, `01.location`, `02.camera`,
  `03.target_view`, `04.target_studio`.
- `tests/03.target_view/<nn.area>/` one flow per Qase case: 01.feed_display, 02.frame_correction,
  03.measurement_setup, 04.shot_marker, 04.shot_marker_card, 05.group_size, 06.group_wh,
  07.adjustment_to_zero, 08.grid_overlay, 09.undo, 10.live_capture, 11.gallery, 12.blinker, 13.shooter_view_split,
  14.full_flow (not Qase cases, see "Full flow tests" below).
- `tests/04.target_studio/<nn.suite>/` all 45 Target Studio cases (TC-TS-001..045), one flow each - see
  "Target Studio tests" below. Plus `tests/04.target_studio/12.target_view/<area>/`: all 186 Target View cases
  run on a Target Studio photo (generated, see "Target View cases in Target Studio").
- Renaming a folder is safe as long as a test stays at the same depth (its `../../../pages/...` paths
  depend only on depth).
- Shared start points ("login" steps) live in `pages/common/`:
  | Subflow | Leaves you at |
  |---|---|
  | `openTargetView` | live feed of Target 1 |
  | `openTargetViewWithShots` | live feed + 3 shot markers |
  | `openTargetViewWithMeasurement` | live feed, measurement wizard done, Measurement Active |
  | `openTargetViewWithMeasurementAndShots` | the above + 3 shots + Group Shot Marker Card |
  | `openFrameCorrection` | Frame Correction screen |
  | `openGallery` | Gallery tab |
  | `rotateToLandscape` / `rotateToPortrait` | device orientation (needs Maestro 1.39+) |
  | `sendToBackgroundAndReturn` | app backgrounded and brought back |
- Every Target View flow has the tag `target-view` plus its area tag (e.g. `shot-marker`), so
  `run_tag.bat target-view` or `run_tag.bat shot-marker` runs them. Extra tags:
  | Tag | Meaning |
  |---|---|
  | `needs-2-cameras` | two cameras on (Target 1 and Target 2) |
  | `smoke`, `p0`, `p1` | copied from Qase |
  | `visual-check` | takes screenshots of things only a person can judge (colour, size, blink, latency) â€” saved as `LONGSHOT-<id>_*.png` in the folder you run Maestro from |
  | `manual-step` | has a `# MANUAL:` step Maestro cannot do (pinch-zoom, unplug camera, full storage...) |
  | `no-qase-steps` | Qase case has only a title; the flow was written from the title â€” check it with QA |
  | `landscape` | rotates the phone and always rotates it back |
  | `clears-app-data` | clears Longshot's data first: deletes ALL its media and resets settings (LONGSHOT-78) |
- Frame Correction drags use small helper scripts (`pages/frameCorrection/*.js`) that hold the
  screen points of the rulers and crop handles. Fix the points there, not in the tests.
- Flows that switch a measurement option off or change a unit put the defaults back at the end
  (`pages/measurement/restoreMeasurementDefaults.yaml`).
- Qase copies of the same case are not separate flows: the flow carries the lowest ID and lists
  the copies in its header comment (`# Qase duplicates: ...`).

## Running the Target View areas in Split Screen
`run_split.bat` runs Frame Correction, Measurement setup, Shot marker, Shot marker card, Group Size,
Group W/H, Adjustment to Zero, Grid overlay, Undo, Live capture, Gallery and Blinker with the stream in
Split Screen (Shooter View). Pass a folder or flow to run only that: `run_split.bat tests\03.target_view\09.undo`.
In Studio: add the environment variable `LAYOUT` = `split` and run the folders.
- How it works: with env `LAYOUT=split`, `pages/cameraTab/openFirstCamera.yaml` opens Split Screen every time
  it opens a stream, and feed taps (`placeShotMarker`, `longPressOnFeed`, `deleteMarker`, `dragOnFeed`) move
  into the camera panel via `pages/common/feedPoint.js` (portrait feed point, y - 584 px). The toolbar, bottom
  bar, menu, marker panel, card, Frame Correction and Measurement Setup are where they are in portrait.
- The cases themselves are unchanged and still run normally without `LAYOUT`.
- Skipped in split: tag `landscape`, and tag `no-split` (LONGSHOT-64/65, front camera permission: Split Screen
  already uses the front camera). After adding a drag to a flow, re-run `node pages/targetView/gen_drag_on_feed.js`
  (it writes the split twin of each drag too).

## Target View cases in Target Studio (tests/04.target_studio/12.target_view)
Every Target View case (all 186, all 14 areas) also exists as a Target Studio copy in
`tests/04.target_studio/12.target_view/<area>/`, same file name. A copy runs the same steps on a Longshot photo
in the Target Studio workspace instead of on the live camera. Run all with `run_studio.bat`, or one area:
`run_studio.bat tests\04.target_studio\12.target_view\09.undo`. `run_folder.bat` and Maestro Studio work too.
- How it works: each copy sets env `FEED: 'studio'` in its header. With it, `pages/common/openTargetView.yaml` opens
  `pages/targetStudio/openStudioWorkspace.yaml` instead of the camera: Target Studio with a clean session, Images
  filter, the newest Longshot photo, CONTINUE. The workspace has the stream's toolbar, bottom bar and picture area
  at the same screen spots, so every later page works unchanged. The live start is `pages/common/openLiveTargetView.yaml`.
- The copies are GENERATED: do not edit them. Edit the original in `tests/03.target_view`, then run
  `node pages/targetStudio/gen_studio_feed_flows.js` (it rewrites the whole folder).
- Copies are named "LONGSHOT-n (Target Studio) ..." and tagged `target-studio`, `studio-feed` instead of `target-view`.
  The regression run already skips `04.target_studio`.
- Extra tags: `live-only` (7 cases open the live camera themselves: LONGSHOT-170, 63, 64, 65, 78, 440 and FLOW-2;
  their copies still run on the live camera), `studio-video` (the 24 copies that use the Blinker: 12.blinker and
  FLOW-5. In Target Studio the Blinker works on a video only and is disabled on a photo, so these copies set env
  `STUDIO_MEDIA: 'video'` and open the newest Longshot video; `tests/04.target_studio/13.workspace/STUDIO-10` checks
  that it stays disabled on a photo), `no-studio` (LONGSHOT-193 reopens the live camera from the Camera tab).
- The Longshot tab needs photos: with fewer than 3, the first flow captures 3 on the live camera.
- LONGSHOT-714 (stop recording while blinking, tag `long-1783`) fails on the live camera while Jira LONG-1783 is
  open. Its Target Studio copy cannot check it yet: the Blinker never starts there ("Blinker baseline not yet
  established" on every tap, LONG-1771).
- An original folder also runs in studio mode with env `FEED=studio`: `run_studio.bat tests\03.target_view\09.undo`.

## Full flow tests
The whole measurement workflow (`pages/common/runFullFlow.yaml`: measurement setup, 3 shots, Group Size
unit change, Undo, a second group in Blue) run under different conditions. Each checks the new image or
video is under "Today" in the right Gallery tab and opens the newest one, and puts settings, orientation and
Split Screen back (`pages/common/cleanUpFullFlow.yaml`, also in `onFlowComplete`). `run_tag.bat full-flow`
runs them. The FLOW cases do NOT clear the app data: on the camera Wi-Fi (no internet) the first launch
after a data clear is sent to Google Play and Longshot closes (seen 2026-11-06). CAPTURE-1 still clears it.
| Case | Condition |
|---|---|
| CAPTURE-1 (`10.live_capture`) | portrait, recording on |
| FLOW-1 | Split Screen (Shooter View), still capture at the end |
| FLOW-2 | landscape, still capture at the end |
| FLOW-3 | Split Screen, recording on |
| FLOW-4 | landscape, recording on |
- Tap points per layout live in `pages/common/layoutPoint.js` (env `LAYOUT`: portrait / landscape / split),
  plus the landscape tables in `measurement/menuPoints.js` and `shotMarker/markerPanelPoints.js`
  (all measured on SM-A135F, 2026-11-06). Pages that take `LAYOUT` default to portrait.
- Landscape differences: the bottom bar sits at y 91 %, and the MEASUREMENT menu has no X (a tap on the
  empty left margin closes it). Menu rows with an option switched OFF are not measured in landscape.
- Split Screen: toolbar, bottom bar and menu are as in portrait; the camera panel is the upper part.
  The panels have no labels, but since LONG-1763 a tap on the divider shows the Action Menu ("Switch to Range View" /
  "Swap sides" / "Close", was a long-press menu with "Close selfie"), which
  `pages/shooterView/assertSplitScreenOpen.yaml` uses to check Split Screen is open (divider point: TODO(measure)).

## Target Studio tests
- `tests/04.target_studio/<nn.suite>/` one flow per Qase case, grouped like Qase: 01.choosing,
  02.selection, 03.browse_preview, 04.phone_gallery, 05.phone_camera, 06.review, 07.selection_sync,
  08.resume, 10.continue, 11.edge_cases, 13.workspace. Copies of a case are listed in its header.
- Run: `run_folder.bat tests\04.target_studio` (still left out of the regression: `regression.cfg`).
- Start point: `pages/targetStudio/openChoosing.yaml` (restart -> Home -> START -> Choosing, a leftover
  session is answered with START NEW). Resume flows use `openTargetStudio.yaml` and keep the sheet.
- Target Studio is readable (unlike most camera screens): tabs and filters expose their selected state,
  "N of 8", "N selected", "Selection full...", Browse Preview's "i of n" and SELECT/DESELECT, and the
  Resume sheet ("N items · M shot markers", items in selection order) are all checked by text.
  Order and "only the selected items" are checked on the Resume sheet, because the workspace media list
  after CONTINUE has no labels.
- Test data is self-made: `ensureLongshotPhotos/Video/Favorite.yaml` capture or favourite Longshot media
  only when it is missing (needs the Hawk camera). Phone cases need 6+ photos in the phone gallery
  (tag `needs-phone-media`); TC-TS-002 needs an empty Longshot gallery (tag `needs-empty-gallery`).
- LONG-1744 redesign (app 5.4.6): tapping a thumbnail in the "Your selection" bar opens Review
  ("Your selection\n<name>", "i of N selected · <source>", REMOVE / CONTINUE), which moves through the
  selected items only, across both tabs. The Review cases (TC-TS-026..029, 045) use it. New cases without a
  Qase id yet are named `STUDIO-n` and tagged `long-1744`: tab badges, X / Android Back clearing (one item at
  once, two or more ask "Discard selection?"), Preview "Selection full", REMOVE in a phone item's Preview,
  whole video playback, CONTINUE from Review, "a session is saved only on reaching Streaming", and (STUDIO-10)
  Blinker disabled on a photo in the workspace. Their Qase import file is `qase/Target_Studio_LONG-1744.csv`.
- Tag `spec-mismatch`: the app differs from the Qase steps, and the flow stays strict so it reports it.
  No Target Studio flow has it now: the old mismatches were rewritten for LONG-1744 or retired (below).
- Retired: `retired/04.target_studio/` holds LONGSHOT-406 (filmstrip, TC-TS-017) and LONGSHOT-243 (reorder,
  TC-TS-035, Qase copies LONGSHOT-277/311/379/424). Neither feature is in the LONG-1744 design. They are
  outside `tests/`, so no run picks them up; move a flow back to `tests/` at the same path if the feature ships.

## What you must still fix (my guesses)
Search for `TODO(selector)` inside `pages\` and replace with your real test ids/text:
`findstr /s /n "TODO(selector) VERIFY" pages\*.yaml`
Start with `pages\common\setupMeasurement.yaml` and the pages it calls: almost every Target View
test goes through the measurement wizard or the live feed.
Example: `- tapOn: 'Scan Now'`  ->  `- tapOn: { id: 'scan_now_button' }`

## Not included
- iOS Local Network tests (iOS only)
- LONGSHOT-59 is automated, but Maestro grants the permission directly instead of tapping
  through Android Settings (those screens differ per brand). Check the Settings screens manually.
- LONGSHOT-206 and LONGSHOT-207: empty Qase placeholders titled "description".
