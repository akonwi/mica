import SwiftUI
import Testing
import UIKit
@testable import Mica

@Suite struct TokenTests {
    @Test func everyThemeHasEveryColour() {
        for palette in [MicaPalette.light, .dark, .slate, .grove, .rose] {
            #expect(palette.values.count == MicaColor.allCases.count)
        }
    }

    /// Hexes the design's own tools report for these tokens.
    @Test func coloursAreTheDesigns() {
        #expect(MicaPalette.light.values[MicaColor.text.rawValue] == 0x121212FF)
        #expect(MicaPalette.dark.values[MicaColor.text.rawValue] == 0xF2F2F2FF)
        #expect(MicaPalette.light.values[MicaColor.danger.rawValue] == 0xBA2B2EFF)
        #expect(MicaPalette.dark.values[MicaColor.cell.rawValue] == 0x1F1F1FFF)
        #expect(MicaPalette.dark.values[MicaColor.segmentThumb.rawValue] == 0x404040FF)
        #expect(MicaPalette.slate.values[MicaColor.primary.rawValue] == 0x375FB2FF)
        #expect(MicaPalette.grove.values[MicaColor.primaryHover.rawValue] == 0x2F8866FF)
        #expect(MicaPalette.rose.values[MicaColor.derivedPrimaryDisabled.rawValue] == 0xCC9AA0FF)
        #expect(MicaPalette.light.values[MicaColor.derivedPopoverBorder.rawValue] == 0x1212121F)
    }

    @Test @MainActor func standardThemeFollowsTheScheme() {
        let color = MicaTheme.standard.uiColor(.surface)
        var white: CGFloat = 0
        color.resolvedColor(with: UITraitCollection(userInterfaceStyle: .light)).getWhite(&white, alpha: nil)
        #expect(white > 0.99)
        color.resolvedColor(with: UITraitCollection(userInterfaceStyle: .dark)).getWhite(&white, alpha: nil)
        #expect(white < 0.1)
    }

    @Test func everyIconIsInTheBundle() {
        for icon in MicaIcon.all {
            #expect(UIImage(named: icon.name, in: .module, with: nil) != nil, "\(icon.name)")
        }
    }
}
