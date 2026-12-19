// swift-tools-version: 6.2
import PackageDescription

// Mica for iOS: the design system as SwiftUI. The web library is the rest of this repository;
// this package is only what is under ios/.
let package = Package(
    name: "Mica",
    platforms: [.iOS(.v26)],
    products: [
        .library(name: "Mica", targets: ["Mica"]),
    ],
    targets: [
        .target(
            name: "Mica",
            path: "ios/Sources/Mica",
            resources: [.process("Resources")],
            swiftSettings: [.swiftLanguageMode(.v6)]
        ),
        .testTarget(
            name: "MicaTests",
            dependencies: ["Mica"],
            path: "ios/Tests/MicaTests",
            swiftSettings: [.swiftLanguageMode(.v6)]
        ),
    ]
)
