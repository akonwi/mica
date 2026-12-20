#!/bin/sh
# Builds the demo app and runs it in a simulator of its own, without showing a window.
#
#   ios/tools/sim.sh build                 build and install
#   ios/tools/sim.sh test                  the package's tests
#   ios/tools/sim.sh shot NAME [ARGS…]     launch with ARGS, save ios/out/NAME.png (3 pixels a point)
#   ios/tools/sim.sh drive NAME STEPS [ARGS…]  film a UI test working it, as ios/out/NAME.mov
#   ios/tools/sim.sh dark | light          the simulator's appearance
#   ios/tools/sim.sh stop                  shut the simulator down
#
# The device is "Mica Demo", an iPhone 18 Pro: 402×874 points, the size the design's screens are.
set -eu
cd "$(dirname "$0")/.."
DEVICE="Mica Demo"
BUNDLE=io.akonwi.mica.demo

udid() { xcrun simctl list devices | sed -n "s/^ *$DEVICE (\([0-9A-F-]*\)).*/\1/p" | head -1; }

boot() {
    id=$(udid)
    if [ -z "$id" ]; then
        id=$(xcrun simctl create "$DEVICE" com.apple.CoreSimulator.SimDeviceType.iPhone-18-Pro)
    fi
    xcrun simctl bootstatus "$id" -b >/dev/null
    xcrun simctl status_bar "$id" override --time "9:41" --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 >/dev/null 2>&1 || true
    echo "$id"
}

case "${1:-}" in
build)
    id=$(boot)
    xcodebuild -project Demo/MicaDemo.xcodeproj -scheme MicaDemo -destination "id=$id" -derivedDataPath Demo/build build 2>&1 \
        | grep -E "error:|warning: |BUILD (SUCCEEDED|FAILED)" | grep -v "appintents" | sort -u
    xcrun simctl install "$id" Demo/build/Build/Products/Debug-iphonesimulator/MicaDemo.app
    ;;
test)
    id=$(boot)
    (cd .. && xcodebuild test -scheme Mica -destination "id=$id" -derivedDataPath ios/Demo/build-pkg 2>&1) \
        | grep -E "error:|✘|Test run|\*\* TEST"
    ;;
shot)
    id=$(boot)
    name=$2
    shift 2
    mkdir -p out
    xcrun simctl terminate "$id" $BUNDLE >/dev/null 2>&1 || true
    xcrun simctl launch "$id" $BUNDLE "$@" >/dev/null
    sleep "${MICA_SETTLE:-4}"
    xcrun simctl io "$id" screenshot "out/$name.png" >/dev/null 2>&1
    echo "ios/out/$name.png"
    ;;
drive)
    # Films the app while a UI test works it. The steps are in the test's own words:
    #   ios/tools/sim.sh drive toggle "tap switch 0; wait 1.5" -gallery Toggle
    # The film has a frame only when the screen changes, and can miss the start of the
    # first animation after a long still: begin with a tap that doesn't matter.
    # ios/tools/frames.swift writes its frames as pictures.
    id=$(boot)
    name=$2
    steps=$3
    shift 3
    mkdir -p out
    rm -f "out/$name.mov"
    xcrun simctl io "$id" recordVideo --codec h264 --force "out/$name.mov" >/dev/null 2>&1 &
    film=$!
    TEST_RUNNER_MICA_DRIVE="$steps" TEST_RUNNER_MICA_ARGS="$*" TEST_RUNNER_MICA_OUT="$PWD/out" \
        xcodebuild test -project Demo/MicaDemo.xcodeproj -scheme MicaDemo -destination "id=$id" -derivedDataPath Demo/build \
        -only-testing:MicaDemoUITests -parallel-testing-enabled NO 2>&1 | grep -E "error:|failed|\*\* TEST" | sort -u || true
    kill -INT $film
    wait $film 2>/dev/null || true
    echo "ios/out/$name.mov"
    ;;
dark | light)
    xcrun simctl ui "$(boot)" appearance "$1"
    ;;
stop)
    id=$(udid)
    [ -n "$id" ] && xcrun simctl shutdown "$id" || true
    ;;
*)
    sed -n '2,11p' "$0"
    exit 2
    ;;
esac
