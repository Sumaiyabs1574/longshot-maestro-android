# Qase rename preview: selfie camera -> Shooter View, camera feed -> Target View

Read-only preview, nothing in Qase is changed yet. Plural "camera feeds" (both panels) is NOT renamed: listed under "Needs your wording".

## Suites
- Suite 58: "Selfie Camera Split" -> "Shooter View Split"
- Suite 6: "Camera Feed Display" -> "Target View Display"
- Suite 5: "Camera feed" -> "Target View"
## LONGSHOT-30 Display Live Target View
- **title**: Display Live Camera Feed  
  -> Display Live Target View
- **description**: Verify that the live camera feed is displayed correctly when a connected camera is accessed  
  -> Verify that the live Target View is displayed correctly when a connected camera is accessed
- **preconditions**: * Camera device is powered on. * Camera is successfully paired/connected to the system * user can access camera feed through connected camera  
  -> * Camera device is powered on. * Camera is successfully paired/connected to the system * user can access Target View through connected camera
- **postconditions**: * Camera feed is displayed. * System is ready for marker placement or other actions.  
  -> * Target View is displayed. * System is ready for marker placement or other actions.

## LONGSHOT-31 Real-Time Feed Latency
- **description**: Verify that the camera feed updates in real time with minimal latency.  
  -> Verify that the Target View updates in real time with minimal latency.
- **preconditions**: * Camera is connected. * User is on Camera feed  
  -> * Camera is connected. * User is on Target View
- **postconditions**: Camera feed is stable and updated in real time.  
  -> Target View is stable and updated in real time.

## LONGSHOT-34 Place Marker on Target View
- **title**: Place Marker on Camera Feed  
  -> Place Marker on Target View
- **description**: Verify that the user can place a marker on the live camera feed by tapping the screen  
  -> Verify that the user can place a marker on the live Target View by tapping the screen
- **preconditions**: * Camera feed is live and visible. * Marker tool is available.  
  -> * Target View is live and visible. * Marker tool is available.
- **step 1 action**: Tap anywhere on the live camera feed.  
  -> Tap anywhere on the live Target View.

## LONGSHOT-35 Access Marker Control Panel
- **preconditions**: At least one marker is placed. Marker icon is visible on the Camera feed screen  
  -> At least one marker is placed. Marker icon is visible on the Target View screen

## LONGSHOT-41 Undo Last Marker
- **preconditions**: * At least two markers are placed on the camera feed. * Marker panel is accessible.  
  -> * At least two markers are placed on the Target View. * Marker panel is accessible.
- **step 1 expected_result**: The most recently placed marker disappears from the camera feed.  
  -> The most recently placed marker disappears from the Target View.

## LONGSHOT-42 Undo Button Disabled When No Markers Exist
- **preconditions**: No markers are placed on the camera feed.  
  -> No markers are placed on the Target View.

## LONGSHOT-43 Clear All Marker
- **step 2 expected_result**: All markers are removed from the camera feed immediately.  
  -> All markers are removed from the Target View immediately.
- **step 3 action**: Verify camera feed remains live.  
  -> Verify Target View remains live.
- **step 3 expected_result**: Camera feed continues without interruption.  
  -> Target View continues without interruption.

## LONGSHOT-45 Remove Individual Marker via Tap-and-Press
- **postconditions**: Individual markers can be removed without affecting the live camera feed.  
  -> Individual markers can be removed without affecting the live Target View.

## LONGSHOT-46 Blinker Shot Activation
- **preconditions**: * At least one shot exists * Camera feed is live.  
  -> * At least one shot exists * Target View is live.
- **step 3 action**: Verify live camera feed remains active.  
  -> Verify live Target View remains active.
- **step 3 expected_result**: Camera feed continues without interruption.  
  -> Target View continues without interruption.

## LONGSHOT-47 Open Blinker Shot Customization Panel
- **preconditions**: * Camera feed is live. * At least one shot exists.  
  -> * Target View is live. * At least one shot exists.

## LONGSHOT-51 Minimize Customization Panel
- **step 3 action**: Verify camera feed remains active.  
  -> Verify Target View remains active.

## LONGSHOT-53 Blinker Shot Independence
- **preconditions**: * Camera feed is live. * At least one shot and marker exist.  
  -> * Target View is live. * At least one shot and marker exist.
- **postconditions**: Blinker Shot works independently of other camera feed actions.  
  -> Blinker Shot works independently of other Target View actions.

## LONGSHOT-60 Capture Still Image from Live Target View
- **title**: Capture Still Image from Live Camera Feed  
  -> Capture Still Image from Live Target View
- **description**: Verify that the user can capture a still image from the live camera feed  
  -> Verify that the user can capture a still image from the live Target View
- **step 1 action**: Verify Capture Image button is visible on Camera Feed screen  
  -> Verify Capture Image button is visible on Target View screen
- **step 2 expected_result**: Camera feed indicating capture  
  -> Target View indicating capture
- **step 4 expected_result**: Live camera feed continues without interruption  
  -> Live Target View continues without interruption

## LONGSHOT-61 Record Video Using Long Press Capture Button
- **preconditions**: * Camera feed is live. * Screen recording permission is already granted. * Storage is available.  
  -> * Target View is live. * Screen recording permission is already granted. * Storage is available.

## LONGSHOT-62 Screen Recording Permission Prompt (First Use)
- **preconditions**: * App freshly installed or recording permission not granted. * Camera feed is live.  
  -> * App freshly installed or recording permission not granted. * Target View is live.

## LONGSHOT-63 Deny Screen Recording Permission
- **preconditions**: *  recording permission not granted. * Camera feed is live.  
  -> *  recording permission not granted. * Target View is live.

## LONGSHOT-64 Front Camera (Shooter View) Permission Prompt
- **title**: Front Camera (Selfie) Permission Prompt  
  -> Front Camera (Shooter View) Permission Prompt
- **preconditions**: * Front camera permission not granted. * Camera feed screen is visible.  
  -> * Front camera permission not granted. * Target View screen is visible.
- **step 1 action**: Tap Front Camera (Selfie) icon  
  -> Tap Front Camera (Shooter View) icon
- **step 3 expected_result**: Front camera overlay opens on live camera feed  
  -> Front camera overlay opens on live Target View

## LONGSHOT-65 Deny Front Camera Permission
- **preconditions**: * Front camera permission not granted. * Camera feed is live.  
  -> * Front camera permission not granted. * Target View is live.

## LONGSHOT-66 Storage Unavailable Handling
- **preconditions**: * Device storage is full or unavailable. * Camera feed is live.  
  -> * Device storage is full or unavailable. * Target View is live.

## LONGSHOT-67 Capture Actions Do Not Interrupt Live Feed
- **preconditions**: * Camera feed is live. * Required permissions granted.  
  -> * Target View is live. * Required permissions granted.
- **postconditions**: Camera feed remains stable throughout capture actions.  
  -> Target View remains stable throughout capture actions.

## LONGSHOT-79 User can stop the blinking effect by tapping the screen
- **step 3 expected_result**: - The blinking effect stops immediately. - A new shot marker is created. - The marker is placed at the exact location where the user tapped on the live feed. - The camera feed remains active  
  -> - The blinking effect stops immediately. - A new shot marker is created. - The marker is placed at the exact location where the user tapped on the live feed. - The Target View remains active

## LONGSHOT-99 Select Inches Unit for Group Size
- **step 4 action**: View sort marker card on Camera Feed  
  -> View sort marker card on Target View

## LONGSHOT-100 Select Centimeters Unit for Group Size
- **step 3 action**: Check Camera Feed  
  -> Check Target View

## LONGSHOT-101 Verify MOA unit selection for Group Size output
- **step 3 action**: View Camera Feed  
  -> View Target View

## LONGSHOT-102 Select MIL Unit for Group Size
- **step 3 action**: View Camera Feed  
  -> View Target View

## LONGSHOT-105 Verify disabling Group Size toggle hides measurement
- **step 2 action**: Observe Camera Feed  
  -> Observe Target View

## LONGSHOT-106 Persistence of Group Size Output Configuration
- **step 4 action**: View Camera Feed  
  -> View Target View

## LONGSHOT-109 Verify W/H unit change updates displayed values dynamically
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View

## LONGSHOT-110 Verify only one W/H output unit can be active at a time
- **step 4 action**: Return to Camera Feed  
  -> Return to Target View

## LONGSHOT-111 Verify disabling W/H output hides measurements
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View
- **step 3 expected_result**: Camera Feed visible  
  -> Target View visible

## LONGSHOT-117 Verify changing Adjustment unit updates displayed values
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View
- **step 3 expected_result**: Camera Feed visible  
  -> Target View visible

## LONGSHOT-118 Disable Adjustment to Zero
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View
- **step 3 expected_result**: Camera Feed visible  
  -> Target View visible

## LONGSHOT-125 Enable Grid Overlay on Live Target View
- **title**: Enable Grid Overlay on Live Camera Feed  
  -> Enable Grid Overlay on Live Target View
- **description**: Ensure the grid overlay is displayed on the live camera feed after enabling the Grid Overlay toggle.  
  -> Ensure the grid overlay is displayed on the live Target View after enabling the Grid Overlay toggle.
- **preconditions**: * User logged in * Camera Feed active * Measurement toggle is ON  
  -> * User logged in * Target View active * Measurement toggle is ON
- **step 4 action**: Return to Camera Feed  
  -> Return to Target View
- **step 4 expected_result**: Live camera feed visible  
  -> Live Target View visible
- **step 5 action**: Observe camera feed  
  -> Observe Target View

## LONGSHOT-126 Verify grid overlay is removed when Grid Overlay is disabled
- **preconditions**: * Grid Overlay enabled * Grid visible on camera feed  
  -> * Grid Overlay enabled * Grid visible on Target View
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View
- **step 3 expected_result**: Camera feed continues live  
  -> Target View continues live

## LONGSHOT-127 Select Grid Unit Type – MOA
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View

## LONGSHOT-128 Select Grid Unit Type – MIL
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View

## LONGSHOT-129 Change Grid Density – 0.25 MOA
- **step 3 action**: Return to Camera Feed  
  -> Return to Target View

## LONGSHOT-131 Display card when Measurement and Group Size are enabled
- **preconditions**: * Live camera feed is active * Measurement functionality is disabled * At least one shot group exists  
  -> * Live Target View is active * Measurement functionality is disabled * At least one shot group exists
- **step 3 action**: Observe the camera feed  
  -> Observe the Target View
- **step 3 expected_result**: Group Shot Marker Card becomes visible on the active camera feed.  
  -> Group Shot Marker Card becomes visible on the active Target View.

## LONGSHOT-132 Display card when Measurement and Group Width/Height are enabled
- **preconditions**: * Live camera feed is active * Measurement functionality is disabled  
  -> * Live Target View is active * Measurement functionality is disabled

## LONGSHOT-133 Show card when Adjustment to Zero is enabled
- **preconditions**: * Measurement functionality is disabled * Live camera feed is active  
  -> * Measurement functionality is disabled * Live Target View is active
- **step 3 action**: Observe the camera feed  
  -> Observe the Target View

## LONGSHOT-135 Hide card when all measurements are disabled
- **step 4 action**: Observe the camera feed  
  -> Observe the Target View

## LONGSHOT-148 Remove card on Undo Shot Marker
- **step 2 action**: Observe camera feed  
  -> Observe Target View

## LONGSHOT-158 verify camera count at Target View camera drop down
- **title**: verify camera count at camera feed camera drop down  
  -> verify camera count at Target View camera drop down

## LONGSHOT-159 Walk the full setup wizard end-to-end and confirm measurement becomes Active.
- **step 9 action**: Observe the camera feed after submission.  
  -> Observe the Target View after submission.

## LONGSHOT-168 Validate that when the blinker starts, it inherits the current Target View zoom
- **title**: Validate that when the blinker starts, it inherits the current camera feed zoom  
  -> Validate that when the blinker starts, it inherits the current Target View zoom
- **preconditions**: - User is on the camera feed screen. - Camera feed is active.  
  -> - User is on the Target View screen. - Target View is active.
- **step 1 action**: Open the camera feed.  
  -> Open the Target View.
- **step 1 expected_result**: Camera feed loads successfully.  
  -> Target View loads successfully.
- **step 2 action**: Pinch to zoom the camera feed  
  -> Pinch to zoom the Target View
- **step 2 expected_result**: Camera feed reflects the selected zoom  
  -> Target View reflects the selected zoom
- **step 4 expected_result**: - Blinker stops successfully. - Final zoom and pan state remains applied on the camera feed.  
  -> - Blinker stops successfully. - Final zoom and pan state remains applied on the Target View.

## LONGSHOT-169 Verify Other Actions Are Restricted During Blinking
- **preconditions**: - User is on the camera feed screen. - Blinker effect is active.  
  -> - User is on the Target View screen. - Blinker effect is active.

## LONGSHOT-170 Screen Recording Permission Prompt (First Use)
- **preconditions**: * App freshly installed or recording permission not granted. * Camera feed is live.  
  -> * App freshly installed or recording permission not granted. * Target View is live.

## LONGSHOT-172 Verify Default Measurement Options and Calculation Data Display
- **preconditions**: - App is installed and launched. - Measurement setup is completed successfully. - Measurement status is **Active**. - User has access to the Measurement feature. - Live camera feed is visible.  
  -> - App is installed and launched. - Measurement setup is completed successfully. - Measurement status is **Active**. - User has access to the Measurement feature. - Live Target View is visible.

## LONGSHOT-186 Verify Shot Marker Numbering Can Be Set to "Per Group" and "Continuous"
- **preconditions**: - App is opened. - Camera feed is active. - Shot Marker Settings are accessible. - Multiple shot markers/groups can be created.  
  -> - App is opened. - Target View is active. - Shot Marker Settings are accessible. - Multiple shot markers/groups can be created.

## LONGSHOT-194 Verify Raw Snapshot Excludes UI Elements and Shot Markers
- **description**: Verify that snapshots captured during blinking contain only the raw camera feed and do not include UI elements or shot markers.  
  -> Verify that snapshots captured during blinking contain only the raw Target View and do not include UI elements or shot markers.
- **step 3 expected_result**: - Snapshot contains only the camera feed. - Shot markers, marker cards, buttons, toolbar, and other UI elements are not included  
  -> - Snapshot contains only the Target View. - Shot markers, marker cards, buttons, toolbar, and other UI elements are not included

## LONGSHOT-200 Verify Pan and Zoom During Blinking
- **description**: Verify that the user can zoom and pan the camera feed while blinking is active.  
  -> Verify that the user can zoom and pan the Target View while blinking is active.
- **step 2 expected_result**: Camera feed zooms smoothly.  
  -> Target View zooms smoothly.
- **step 3 action**: Pan the camera feed.  
  -> Pan the Target View.
- **step 3 expected_result**: Camera feed moves according to the gesture  
  -> Target View moves according to the gesture
- **step 4 expected_result**: Camera feed remains stable and responsive  
  -> Target View remains stable and responsive

## LONGSHOT-202 Verify Capture on Mark Option
- **step 2 action**: Place a shot marker on the camera feed.  
  -> Place a shot marker on the Target View.

## LONGSHOT-206 description
- **description**: TC: Measurement Setup Wizard - Complete End-to-End Flow  Preconditions:  1. User is on Camera Feed screen.  2. Live stream is visible.  3. Measurement status is Inactive.  Test Steps:  1. Tap the Measurement icon.  Expected:  - Measurement Setup Wizard opens.  - "Set Reference Point 1" instruction i  
  -> TC: Measurement Setup Wizard - Complete End-to-End Flow  Preconditions:  1. User is on Target View screen.  2. Live stream is visible.  3. Measurement status is Inactive.  Test Steps:  1. Tap the Measurement icon.  Expected:  - Measurement Setup Wizard opens.  - "Set Reference Point 1" instruction i

## LONGSHOT-207 Description
- **description**: ## Feature: Shot Marker Management  The Shot Marker feature allows users to place, customize, organize, and manage shot markers on the camera feed after a measurement has been successfully activated. Shot markers help users visually record and track shot locations directly on the target view.  ### S  
  -> ## Feature: Shot Marker Management  The Shot Marker feature allows users to place, customize, organize, and manage shot markers on the Target View after a measurement has been successfully activated. Shot markers help users visually record and track shot locations directly on the target view.  ### S

## LONGSHOT-435 Reposition Reference Points and Point of Aim During Measurement
- **step 15 action**: Observe the camera feed after submission.  
  -> Observe the Target View after submission.

## LONGSHOT-436 TC-SCS-001 — Open Split Screen From Shooter View
- **title**: TC-SCS-001 — Open Split Screen From Selfie View  
  -> TC-SCS-001 — Open Split Screen From Shooter View
- **preconditions**: 1. App launched. 2. Camera is connected and live feed is visible. 3. Required camera permission is already granted. 4. Selfie View is active.  
  -> 1. App launched. 2. Camera is connected and live feed is visible. 3. Required camera permission is already granted. 4. Shooter View is active.
- **step 1 action**: Open Selfie Camera.  
  -> Open Shooter View.
- **step 1 expected_result**: Selfie Camera opens.  
  -> Shooter View opens.

## LONGSHOT-437 TC-SCS-002 — Verify Live Feed In Both Panels
- **preconditions**: 1. App launched. 2. Camera is connected and live feed is visible. 3. Required camera permission is already granted. 4. Selfie View is active. 5. Split Screen mode is active.  
  -> 1. App launched. 2. Camera is connected and live feed is visible. 3. Required camera permission is already granted. 4. Shooter View is active. 5. Split Screen mode is active.

## LONGSHOT-438 TC-SCS-003 — Exit Split Screen
- **postconditions**: User returns to Selfie View.  
  -> User returns to Shooter View.
- **step 2 expected_result**: Selfie View is displayed.  
  -> Shooter View is displayed.

## LONGSHOT-439 TC-SCS-004 — Capture Image In Split Screen
- **preconditions**: 1. App launched. 2. Camera is connected and live feed is visible. 3. Required camera permission is already granted. 4. Selfie View is active. 5. Split Screen mode is active.  
  -> 1. App launched. 2. Camera is connected and live feed is visible. 3. Required camera permission is already granted. 4. Shooter View is active. 5. Split Screen mode is active.

## LONGSHOT-440 TC-SCS-005 — Camera Permission Denied
- **step 2 action**: Open Selfie Camera.  
  -> Open Shooter View.

## LONGSHOT-441 TC-SCS-006 — Rapid Toggle Split Screen
- **preconditions**: 1. Selfie View is active.  
  -> 1. Shooter View is active.

## LONGSHOT-442 TC-SCS-007 — Verify Split Screen During Device Rotation
- **preconditions**: - App launched. - Camera is connected and live feed is visible. - Required camera permission is already granted. - Selfie View is active. - Device auto-rotation is enabled.  
  -> - App launched. - Camera is connected and live feed is visible. - Required camera permission is already granted. - Shooter View is active. - Device auto-rotation is enabled.
- **step 1 action**: Open Selfie Camera.  
  -> Open Shooter View.

## LONGSHOT-623 Switch camera while Split Screen is open
- **step 1 action**: Open Split Screen (selfie view).  
  -> Open Split Screen (Shooter View).
- **step 1 expected_result**: The camera panel and the selfie panel are both shown.  
  -> The camera panel and the Shooter View panel are both shown.
- **step 2 expected_result**: The camera panel shows the live feed of Target 2; the selfie panel keeps working.  
  -> The camera panel shows the live feed of Target 2; the Shooter View panel keeps working.

## Needs your wording (left unchanged: plural "camera feeds", and quoted app messages)
- LONGSHOT-30 Display Live Camera Feed - quoted app text: “Camera feed interrupted”
- LONGSHOT-442 TC-SCS-007 — Verify Split Screen During Device Rotation
