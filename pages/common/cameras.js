// Names of the cameras on the test bench, exactly as the app shows them on the camera card.
// Change them here when a different camera is connected; every camera test reads them from here.
// Sets output.CAMERA_1, output.CAMERA_2 and output.MULTI_CAMERA_WIFI. Use in a flow with:
//   - runScript: ../../pages/common/cameras.js        (path relative to the flow)
//   ... '${output.CAMERA_1}'
// For one run with other cameras, override without editing this file:
//   maestro test -e CAMERA_1_NAME="Target 1" -e CAMERA_2_NAME="Target 2" tests\02.camera
//
// There are TWO benches, and the flow's env CAMERAS says which one it is on:
//   CAMERAS unset  one camera on the HAWK Wi-Fi, which the app calls "Hawk" (seen 2026-11-09).
//   CAMERAS: '2'   two cameras on the Wi-Fi below, which the app calls "Camera 6" and "Camera 7"
//                  (seen 2026-11-13). The Qase cases call them Target 1 and Target 2.
var TWO_CAMERAS = (typeof CAMERAS !== 'undefined' && String(CAMERAS) === '2');

output.CAMERA_1 = (typeof CAMERA_1_NAME !== 'undefined' && String(CAMERA_1_NAME) !== '') ? String(CAMERA_1_NAME)
  : (TWO_CAMERAS ? 'Camera 6' : 'Hawk');
// Second camera: only for tests tagged needs-2-cameras.
output.CAMERA_2 = (typeof CAMERA_2_NAME !== 'undefined' && String(CAMERA_2_NAME) !== '') ? String(CAMERA_2_NAME) : 'Camera 7';
// Longshot Wi-Fi the two cameras are on. Tests tagged needs-2-cameras set env CAMERAS: '2', and
// ensureCameraWifi.yaml then joins this network (it must be saved on the phone). Override for one run:
//   maestro test -e MULTI_CAMERA_WIFI_NAME="other-network" ...
output.MULTI_CAMERA_WIFI = (typeof MULTI_CAMERA_WIFI_NAME !== 'undefined' && String(MULTI_CAMERA_WIFI_NAME) !== '') ? String(MULTI_CAMERA_WIFI_NAME) : 'MARKS-306540-7';
