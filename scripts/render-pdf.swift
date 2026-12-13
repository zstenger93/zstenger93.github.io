import AppKit
import PDFKit
// Render a supplied PDF page without modifying its content.
let args = CommandLine.arguments
guard args.count >= 3, let pdf = PDFDocument(url: URL(fileURLWithPath: args[1])) else { fatalError("Supply an input PDF and output PNG") }
let index = (args.count > 3 ? Int(args[3]) ?? 1 : 1) - 1
guard let page = pdf.page(at: index) else { fatalError("PDF page does not exist") }
let bounds = page.bounds(for: .mediaBox), width = 1800
let height = Int(CGFloat(width) * bounds.height / bounds.width)
let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
context.setFillColor(NSColor.white.cgColor)
context.fill(CGRect(x: 0, y: 0, width: width, height: height))
context.scaleBy(x: CGFloat(width) / bounds.width, y: CGFloat(height) / bounds.height)
page.draw(with: .mediaBox, to: context)
let bitmap = NSBitmapImageRep(cgImage: context.makeImage()!)
try bitmap.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: args[2]))
