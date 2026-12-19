import CoreGraphics

// Written by ios/tools/generate.py from the Vellum project Mica. Don't edit it: change the
// design, export it, and run the script again.

/// A colour of the design, by its token. `MicaTheme` gives each a value.
public enum MicaColor: Int, CaseIterable, Sendable {
    /// `$color-primary-hover`
    case primaryHover
    /// `$color-primary-active`
    case primaryActive
    /// `$color-on-accent`
    case onAccent
    /// `$color-danger-surface`
    case dangerSurface
    /// `$color-danger-border`
    case dangerBorder
    /// `$color-danger`
    case danger
    /// `$color-on-danger`
    case onDanger
    /// `$color-danger-text`
    case dangerText
    /// `$color-success-surface`
    case successSurface
    /// `$color-success-border`
    case successBorder
    /// `$color-success`
    case success
    /// `$color-on-success`
    case onSuccess
    /// `$color-success-text`
    case successText
    /// `$color-warn-surface`
    case warnSurface
    /// `$color-warn-border`
    case warnBorder
    /// `$color-warn`
    case warn
    /// `$color-on-warn`
    case onWarn
    /// `$color-warn-text`
    case warnText
    /// `$neutral-1`
    case neutral1
    /// `$neutral-2`
    case neutral2
    /// `$neutral-3`
    case neutral3
    /// `$neutral-4`
    case neutral4
    /// `$neutral-5`
    case neutral5
    /// `$neutral-6`
    case neutral6
    /// `$neutral-7`
    case neutral7
    /// `$neutral-8`
    case neutral8
    /// `$neutral-9`
    case neutral9
    /// `$neutral-10`
    case neutral10
    /// `$neutral-11`
    case neutral11
    /// `$neutral-12`
    case neutral12
    /// `$accent-1`
    case accent1
    /// `$accent-2`
    case accent2
    /// `$accent-3`
    case accent3
    /// `$accent-4`
    case accent4
    /// `$accent-5`
    case accent5
    /// `$accent-6`
    case accent6
    /// `$accent-7`
    case accent7
    /// `$accent-8`
    case accent8
    /// `$accent-9`
    case accent9
    /// `$accent-10`
    case accent10
    /// `$accent-11`
    case accent11
    /// `$accent-12`
    case accent12
    /// `$color-surface`
    case surface
    /// `$color-surface-raised`
    case surfaceRaised
    /// `$color-surface-overlay`
    case surfaceOverlay
    /// `$color-text`
    case text
    /// `$color-text-muted`
    case textMuted
    /// `$color-border`
    case border
    /// `$color-border-strong`
    case borderStrong
    /// `$color-primary`
    case primary
    /// `$color-on-primary`
    case onPrimary
    /// `$color-accent`
    case accent
    /// `$focus-ring-color`
    case focusRing
    /// `$color-fill`
    case fill
    /// `$color-fill-hover`
    case fillHover
    /// `$color-fill-active`
    case fillActive
    /// `$color-fill-strong`
    case fillStrong
    /// `$color-danger-hover`
    case dangerHover
    /// `$color-danger-active`
    case dangerActive
    /// `$derived-danger-disabled`
    case derivedDangerDisabled
    /// `$derived-primary-disabled`
    case derivedPrimaryDisabled
    /// `$derived-progress-track`
    case derivedProgressTrack
    /// `$derived-option-disabled`
    case derivedOptionDisabled
    /// `$derived-overlay-row-hover`
    case derivedOverlayRowHover
    /// `$derived-popover-border`
    case derivedPopoverBorder
    /// `$derived-table-edge`
    case derivedTableEdge
    /// `$derived-switch-thumb`
    case derivedSwitchThumb
    /// `$ios-grouped`
    case grouped
    /// `$ios-cell`
    case cell
    /// `$ios-segment-thumb`
    case segmentThumb
    /// `$ios-switch-off`
    case switchOff
}

extension MicaPalette {
    /// The design's `light` theme, as sRGB `0xRRGGBBAA`, in the order of `MicaColor`.
    static let light = MicaPalette([
        0x242424FF,  // color-primary-hover
        0x393939FF,  // color-primary-active
        0xF8FCFFFF,  // color-on-accent
        0xFFE4DFFF,  // color-danger-surface
        0xFD9C94FF,  // color-danger-border
        0xBA2B2EFF,  // color-danger
        0xFFF9F8FF,  // color-on-danger
        0x98181FFF,  // color-danger-text
        0xDAF8DFFF,  // color-success-surface
        0x81D092FF,  // color-success-border
        0x008325FF,  // color-success
        0xF7FEF8FF,  // color-on-success
        0x006915FF,  // color-success-text
        0xFFE6D5FF,  // color-warn-surface
        0xF8A377FF,  // color-warn-border
        0xFF8E41FF,  // color-warn
        0x21120AFF,  // color-on-warn
        0x8D2000FF,  // color-warn-text
        0xFFFFFFFF,  // neutral-1
        0xF6F6F6FF,  // neutral-2
        0xEFEFEFFF,  // neutral-3
        0xE8E8E8FF,  // neutral-4
        0xE1E1E1FF,  // neutral-5
        0xDBDBDBFF,  // neutral-6
        0xC4C4C4FF,  // neutral-7
        0xABABABFF,  // neutral-8
        0x717171FF,  // neutral-9
        0x636363FF,  // neutral-10
        0x525252FF,  // neutral-11
        0x121212FF,  // neutral-12
        0xF4FCFFFF,  // accent-1
        0xECF7FFFF,  // accent-2
        0xDCEFFFFF,  // accent-3
        0xCBE5FFFF,  // accent-4
        0xBADBFFFF,  // accent-5
        0xA6CDFFFF,  // accent-6
        0x8CB9FFFF,  // accent-7
        0x689DFFFF,  // accent-8
        0x2965E9FF,  // accent-9
        0x1A55D8FF,  // accent-10
        0x184CBFFF,  // accent-11
        0x031950FF,  // accent-12
        0xFFFFFFFF,  // color-surface
        0xF6F6F6FF,  // color-surface-raised
        0xFFFFFFFF,  // color-surface-overlay
        0x121212FF,  // color-text
        0x525252FF,  // color-text-muted
        0xDBDBDBFF,  // color-border
        0xABABABFF,  // color-border-strong
        0x121212FF,  // color-primary
        0xFFFFFFFF,  // color-on-primary
        0x2965E9FF,  // color-accent
        0x2965E9FF,  // focus-ring-color
        0xF6F6F6FF,  // color-fill
        0xEFEFEFFF,  // color-fill-hover
        0xE8E8E8FF,  // color-fill-active
        0xC4C4C4FF,  // color-fill-strong
        0xA42A2BFF,  // color-danger-hover
        0x8E2928FF,  // color-danger-active
        0xD59A95FF,  // derived-danger-disabled
        0x828282FF,  // derived-primary-disabled
        0x12121233,  // derived-progress-track
        0x12121280,  // derived-option-disabled
        0xE9E9E9FF,  // derived-overlay-row-hover
        0x1212121F,  // derived-popover-border
        0x12121224,  // derived-table-edge
        0xFFFFFFFF,  // derived-switch-thumb
        0xF6F6F6FF,  // ios-grouped
        0xFFFFFFFF,  // ios-cell
        0xFFFFFFFF,  // ios-segment-thumb
        0x717171FF,  // ios-switch-off
    ])
    /// The design's `dark` theme, as sRGB `0xRRGGBBAA`, in the order of `MicaColor`.
    static let dark = MicaPalette([
        0xD7D7D7FF,  // color-primary-hover
        0xBCBCBCFF,  // color-primary-active
        0x0D121BFF,  // color-on-accent
        0x401816FF,  // color-danger-surface
        0x982C2CFF,  // color-danger-border
        0xFA6863FF,  // color-danger
        0x1A0E0DFF,  // color-on-danger
        0xFF9088FF,  // color-danger-text
        0x092F15FF,  // color-success-surface
        0x006D26FF,  // color-success-border
        0x28BC5EFF,  // color-success
        0x0B140DFF,  // color-on-success
        0x65DA84FF,  // color-success-text
        0x3E1B07FF,  // color-warn-surface
        0x943600FF,  // color-warn-border
        0xFF8739FF,  // color-warn
        0x21120AFF,  // color-on-warn
        0xFF9A59FF,  // color-warn-text
        0x090909FF,  // neutral-1
        0x0F0F0FFF,  // neutral-2
        0x161616FF,  // neutral-3
        0x1D1D1DFF,  // neutral-4
        0x242424FF,  // neutral-5
        0x2E2E2EFF,  // neutral-6
        0x404040FF,  // neutral-7
        0x585858FF,  // neutral-8
        0x7A7A7AFF,  // neutral-9
        0x8C8C8CFF,  // neutral-10
        0xA1A1A1FF,  // neutral-11
        0xF2F2F2FF,  // neutral-12
        0x0C1422FF,  // accent-1
        0x121C31FF,  // accent-2
        0x12244AFF,  // accent-3
        0x122C64FF,  // accent-4
        0x14347BFF,  // accent-5
        0x173D92FF,  // accent-6
        0x214FB4FF,  // accent-7
        0x3A72E8FF,  // accent-8
        0x5596FFFF,  // accent-9
        0x64A6FFFF,  // accent-10
        0x7BB9FFFF,  // accent-11
        0xD5ECFFFF,  // accent-12
        0x090909FF,  // color-surface
        0x0F0F0FFF,  // color-surface-raised
        0x0F0F0FFF,  // color-surface-overlay
        0xF2F2F2FF,  // color-text
        0xA1A1A1FF,  // color-text-muted
        0x2E2E2EFF,  // color-border
        0x585858FF,  // color-border-strong
        0xF2F2F2FF,  // color-primary
        0x090909FF,  // color-on-primary
        0x5596FFFF,  // color-accent
        0x5596FFFF,  // focus-ring-color
        0x0F0F0FFF,  // color-fill
        0x161616FF,  // color-fill-hover
        0x1D1D1DFF,  // color-fill-active
        0x404040FF,  // color-fill-strong
        0xFC7B74FF,  // color-danger-hover
        0xFD8D85FF,  // color-danger-active
        0x7B4743FF,  // derived-danger-disabled
        0x757575FF,  // derived-primary-disabled
        0xF2F2F233,  // derived-progress-track
        0xF2F2F280,  // derived-option-disabled
        0x1E1E1EFF,  // derived-overlay-row-hover
        0xF2F2F21F,  // derived-popover-border
        0xF2F2F224,  // derived-table-edge
        0xF2F2F2FF,  // derived-switch-thumb
        0x0F0F0FFF,  // ios-grouped
        0x1F1F1FFF,  // ios-cell
        0x404040FF,  // ios-segment-thumb
        0x7A7A7AFF,  // ios-switch-off
    ])
    /// The design's `slate` theme, as sRGB `0xRRGGBBAA`, in the order of `MicaColor`.
    static let slate = MicaPalette([
        0x496FBBFF,  // color-primary-hover
        0x5C7FC3FF,  // color-primary-active
        0xF8FCFFFF,  // color-on-accent
        0xFFE4DFFF,  // color-danger-surface
        0xFD9C94FF,  // color-danger-border
        0xBA2B2EFF,  // color-danger
        0xFFF9F8FF,  // color-on-danger
        0x98181FFF,  // color-danger-text
        0xDAF8DFFF,  // color-success-surface
        0x81D092FF,  // color-success-border
        0x008325FF,  // color-success
        0xF7FEF8FF,  // color-on-success
        0x006915FF,  // color-success-text
        0xFFE6D5FF,  // color-warn-surface
        0xF8A377FF,  // color-warn-border
        0xFF8E41FF,  // color-warn
        0x21120AFF,  // color-on-warn
        0x8D2000FF,  // color-warn-text
        0xFCFFFFFF,  // neutral-1
        0xF3F6FCFF,  // neutral-2
        0xECEFF5FF,  // neutral-3
        0xE5E8EDFF,  // neutral-4
        0xDEE1E7FF,  // neutral-5
        0xD8DBE0FF,  // neutral-6
        0xC1C4C9FF,  // neutral-7
        0xA8ABB0FF,  // neutral-8
        0x6F7276FF,  // neutral-9
        0x616368FF,  // neutral-10
        0x505357FF,  // neutral-11
        0x101215FF,  // neutral-12
        0xF7FCFFFF,  // accent-1
        0xEFF7FFFF,  // accent-2
        0xE2EFFFFF,  // accent-3
        0xD4E5FFFF,  // accent-4
        0xC5DBFFFF,  // accent-5
        0xB3CEFFFF,  // accent-6
        0x9CBBF6FF,  // accent-7
        0x7CA1E8FF,  // accent-8
        0x446EC2FF,  // accent-9
        0x375FB2FF,  // accent-10
        0x31549DFF,  // accent-11
        0x0D1D40FF,  // accent-12
        0xFCFFFFFF,  // color-surface
        0xF3F6FCFF,  // color-surface-raised
        0xFCFFFFFF,  // color-surface-overlay
        0x101215FF,  // color-text
        0x505357FF,  // color-text-muted
        0xD8DBE0FF,  // color-border
        0xA8ABB0FF,  // color-border-strong
        0x375FB2FF,  // color-primary
        0xF8FCFFFF,  // color-on-primary
        0x446EC2FF,  // color-accent
        0x446EC2FF,  // focus-ring-color
        0xF3F6FCFF,  // color-fill
        0xECEFF5FF,  // color-fill-hover
        0xE5E8EDFF,  // color-fill-active
        0xC1C4C9FF,  // color-fill-strong
        0xA42A2BFF,  // color-danger-hover
        0x8E2928FF,  // color-danger-active
        0xD59A95FF,  // derived-danger-disabled
        0x95A9D0FF,  // derived-primary-disabled
        0x375FB233,  // derived-progress-track
        0x12121280,  // derived-option-disabled
        0xE9E9E9FF,  // derived-overlay-row-hover
        0x1212121F,  // derived-popover-border
        0x12121224,  // derived-table-edge
        0xFCFFFFFF,  // derived-switch-thumb
        0xF3F6FCFF,  // ios-grouped
        0xFCFFFFFF,  // ios-cell
        0xFCFFFFFF,  // ios-segment-thumb
        0x6F7276FF,  // ios-switch-off
    ])
    /// The design's `grove` theme, as sRGB `0xRRGGBBAA`, in the order of `MicaColor`.
    static let grove = MicaPalette([
        0x2F8866FF,  // color-primary-hover
        0x499576FF,  // color-primary-active
        0xF6FEFBFF,  // color-on-accent
        0xFFE4DFFF,  // color-danger-surface
        0xFD9C94FF,  // color-danger-border
        0xBA2B2EFF,  // color-danger
        0xFFF9F8FF,  // color-on-danger
        0x98181FFF,  // color-danger-text
        0xDAF8DFFF,  // color-success-surface
        0x81D092FF,  // color-success-border
        0x008325FF,  // color-success
        0xF7FEF8FF,  // color-on-success
        0x006915FF,  // color-success-text
        0xFFE6D5FF,  // color-warn-surface
        0xF8A377FF,  // color-warn-border
        0xFF8E41FF,  // color-warn
        0x21120AFF,  // color-on-warn
        0x8D2000FF,  // color-warn-text
        0xF5FFFDFF,  // neutral-1
        0xECFAF4FF,  // neutral-2
        0xE5F3EDFF,  // neutral-3
        0xDEECE6FF,  // neutral-4
        0xD8E5E0FF,  // neutral-5
        0xD1DED9FF,  // neutral-6
        0xBBC8C2FF,  // neutral-7
        0xA1AEA9FF,  // neutral-8
        0x697570FF,  // neutral-9
        0x5B6662FF,  // neutral-10
        0x4A5651FF,  // neutral-11
        0x0A1410FF,  // neutral-12
        0xF3FFFAFF,  // accent-1
        0xEAFCF5FF,  // accent-2
        0xD9F7EBFF,  // accent-3
        0xC5F0E0FF,  // accent-4
        0xB2E9D4FF,  // accent-5
        0x9ADFC6FF,  // accent-6
        0x7BCEB2FF,  // accent-7
        0x4BB897FF,  // accent-8
        0x008A65FF,  // accent-9
        0x007B57FF,  // accent-10
        0x006D4DFF,  // accent-11
        0x00291AFF,  // accent-12
        0xF5FFFDFF,  // color-surface
        0xECFAF4FF,  // color-surface-raised
        0xF5FFFDFF,  // color-surface-overlay
        0x0A1410FF,  // color-text
        0x4A5651FF,  // color-text-muted
        0xD1DED9FF,  // color-border
        0xA1AEA9FF,  // color-border-strong
        0x007B57FF,  // color-primary
        0xF6FEFBFF,  // color-on-primary
        0x008A65FF,  // color-accent
        0x008A65FF,  // focus-ring-color
        0xECFAF4FF,  // color-fill
        0xE5F3EDFF,  // color-fill-hover
        0xDEECE6FF,  // color-fill-active
        0xBBC8C2FF,  // color-fill-strong
        0xA42A2BFF,  // color-danger-hover
        0x8E2928FF,  // color-danger-active
        0xD59A95FF,  // derived-danger-disabled
        0x8CB6A3FF,  // derived-primary-disabled
        0x007B5733,  // derived-progress-track
        0x12121280,  // derived-option-disabled
        0xE9E9E9FF,  // derived-overlay-row-hover
        0x1212121F,  // derived-popover-border
        0x12121224,  // derived-table-edge
        0xF5FFFDFF,  // derived-switch-thumb
        0xECFAF4FF,  // ios-grouped
        0xF5FFFDFF,  // ios-cell
        0xF5FFFDFF,  // ios-segment-thumb
        0x697570FF,  // ios-switch-off
    ])
    /// The design's `rose` theme, as sRGB `0xRRGGBBAA`, in the order of `MicaColor`.
    static let rose = MicaPalette([
        0xAD4E60FF,  // color-primary-hover
        0xB86171FF,  // color-primary-active
        0xFFF9FAFF,  // color-on-accent
        0xFFE4DFFF,  // color-danger-surface
        0xFD9C94FF,  // color-danger-border
        0xBA2B2EFF,  // color-danger
        0xFFF9F8FF,  // color-on-danger
        0x98181FFF,  // color-danger-text
        0xDAF8DFFF,  // color-success-surface
        0x81D092FF,  // color-success-border
        0x008325FF,  // color-success
        0xF7FEF8FF,  // color-on-success
        0x006915FF,  // color-success-text
        0xFFE6D5FF,  // color-warn-surface
        0xF8A377FF,  // color-warn-border
        0xFF8E41FF,  // color-warn
        0x21120AFF,  // color-on-warn
        0x8D2000FF,  // color-warn-text
        0xFFFDFEFF,  // neutral-1
        0xFBF4F5FF,  // neutral-2
        0xF4EDEEFF,  // neutral-3
        0xEDE6E6FF,  // neutral-4
        0xE6DFE0FF,  // neutral-5
        0xE0D9D9FF,  // neutral-6
        0xC9C2C3FF,  // neutral-7
        0xB0A9A9FF,  // neutral-8
        0x767070FF,  // neutral-9
        0x686162FF,  // neutral-10
        0x575151FF,  // neutral-11
        0x151011FF,  // neutral-12
        0xFFF8FAFF,  // accent-1
        0xFFF1F3FF,  // accent-2
        0xFFE5E9FF,  // accent-3
        0xFFD8DDFF,  // accent-4
        0xFFCAD1FF,  // accent-5
        0xFBB9C2FF,  // accent-6
        0xEEA2ADFF,  // accent-7
        0xDD8391FF,  // accent-8
        0xB3485FFF,  // accent-9
        0xA23951FF,  // accent-10
        0x903348FF,  // accent-11
        0x390D18FF,  // accent-12
        0xFFFDFEFF,  // color-surface
        0xFBF4F5FF,  // color-surface-raised
        0xFFFDFEFF,  // color-surface-overlay
        0x151011FF,  // color-text
        0x575151FF,  // color-text-muted
        0xE0D9D9FF,  // color-border
        0xB0A9A9FF,  // color-border-strong
        0xA23951FF,  // color-primary
        0xFFF9FAFF,  // color-on-primary
        0xB3485FFF,  // color-accent
        0xB3485FFF,  // focus-ring-color
        0xFBF4F5FF,  // color-fill
        0xF4EDEEFF,  // color-fill-hover
        0xEDE6E6FF,  // color-fill-active
        0xC9C2C3FF,  // color-fill-strong
        0xA42A2BFF,  // color-danger-hover
        0x8E2928FF,  // color-danger-active
        0xD59A95FF,  // derived-danger-disabled
        0xCC9AA0FF,  // derived-primary-disabled
        0xA2395133,  // derived-progress-track
        0x12121280,  // derived-option-disabled
        0xE9E9E9FF,  // derived-overlay-row-hover
        0x1212121F,  // derived-popover-border
        0x12121224,  // derived-table-edge
        0xFFFDFEFF,  // derived-switch-thumb
        0xFBF4F5FF,  // ios-grouped
        0xFFFDFEFF,  // ios-cell
        0xFFFDFEFF,  // ios-segment-thumb
        0x767070FF,  // ios-switch-off
    ])
}

/// Distances: padding, gaps and margins.
public enum MicaSpace {
    /// `$space-2xs`
    public static let xxs: CGFloat = 4
    /// `$space-xs`
    public static let xs: CGFloat = 8
    /// `$space-sm`
    public static let sm: CGFloat = 12
    /// `$space-md`
    public static let md: CGFloat = 16
    /// `$space-lg`
    public static let lg: CGFloat = 24
    /// `$space-xl`
    public static let xl: CGFloat = 40
    /// `$space-2xl`
    public static let xxl: CGFloat = 64
}

/// Corner radii.
public enum MicaRadius {
    /// `$radius-sm`
    public static let sm: CGFloat = 4
    /// `$radius-md`
    public static let md: CGFloat = 6
    /// `$radius-lg`
    public static let lg: CGFloat = 12
    /// `$radius-full`
    public static let full: CGFloat = 9999
}

/// The height of a control at each size.
public enum MicaControlHeight {
    /// `$control-height-sm`
    public static let sm: CGFloat = 36
    /// `$control-height`
    public static let regular: CGFloat = 44
    /// `$control-height-lg`
    public static let lg: CGFloat = 50
    /// `$control-height-xl`
    public static let xl: CGFloat = 56
}

/// Text sizes at the default Dynamic Type size. `MicaText` is these as fonts that scale.
public enum MicaTextSize {
    /// `$text-2xs`
    public static let xxs: CGFloat = 11
    /// `$text-xs`
    public static let xs: CGFloat = 13
    /// `$text-sm`
    public static let sm: CGFloat = 15
    /// `$text-md`
    public static let md: CGFloat = 17
    /// `$text-lg`
    public static let lg: CGFloat = 20
    /// `$text-xl`
    public static let xl: CGFloat = 28
    /// `$ios-text-large-title`
    public static let largeTitle: CGFloat = 34
    /// `$ios-text-tab`
    public static let tab: CGFloat = 10
}

/// Sizes that belong to one component.
public enum MicaMetric {
    /// `$ios-row-height`
    public static let rowHeight: CGFloat = 52
    /// `$ios-sheet-radius`
    public static let sheetRadius: CGFloat = 54
}
