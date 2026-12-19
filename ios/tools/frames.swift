// Writes the frames of a film as PNGs: swift frames.swift FILM DIRECTORY [FROM [TO]] (seconds).
import AVFoundation
import AppKit

let arguments = CommandLine.arguments
guard arguments.count >= 3 else {
    print("usage: frames.swift FILM DIRECTORY [FROM [TO]]")
    exit(2)
}
let asset = AVURLAsset(url: URL(fileURLWithPath: arguments[1]))
let directory = URL(fileURLWithPath: arguments[2])
try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
let from = arguments.count > 3 ? Double(arguments[3]) ?? 0 : 0
let semaphore = DispatchSemaphore(value: 0)
Task {
    let track = try await asset.loadTracks(withMediaType: .video)[0]
    let duration = try await asset.load(.duration).seconds
    let to = arguments.count > 4 ? Double(arguments[4]) ?? duration : duration
    let reader = try AVAssetReader(asset: asset)
    reader.timeRange = CMTimeRange(start: CMTime(seconds: from, preferredTimescale: 600), end: CMTime(seconds: to, preferredTimescale: 600))
    let output = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
    reader.add(output)
    reader.startReading()
    let context = CIContext()
    var count = 0
    while let sample = output.copyNextSampleBuffer(), let buffer = CMSampleBufferGetImageBuffer(sample) {
        let time = CMSampleBufferGetPresentationTimeStamp(sample).seconds
        let image = CIImage(cvPixelBuffer: buffer)
        let name = String(format: "%04d-%.3f.png", count, time)
        try context.writePNGRepresentation(of: image, to: directory.appendingPathComponent(name), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
        count += 1
    }
    print("\(count) frames, \(String(format: "%.2f", from))–\(String(format: "%.2f", to)) s")
    semaphore.signal()
}
semaphore.wait()
