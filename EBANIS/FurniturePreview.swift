import SwiftUI

/// Vista frontale 2D del mobile, in scala.
struct FurniturePreview: View {
    let project: FurnitureProject
    @State private var showFronts = true

    var body: some View {
        ZStack(alignment: .topTrailing) {
            Canvas { ctx, size in
                let pad: CGFloat = 24
                let scale = min((size.width - pad * 2) / project.width,
                                (size.height - pad * 2) / project.height)
                let w = project.width * scale, h = project.height * scale
                let origin = CGPoint(x: (size.width - w) / 2, y: (size.height - h) / 2)
                let body = CGRect(origin: origin, size: CGSize(width: w, height: h))
                let (r, g, b) = project.material.rgb
                let wood = Color(red: r, green: g, blue: b)
                let line = Color(red: r * 0.55, green: g * 0.55, blue: b * 0.55)
                let t: CGFloat = max(3, 1.8 * scale) // spessore pannello ~18mm

                ctx.fill(Path(body), with: .color(wood))
                ctx.stroke(Path(body), with: .color(line), lineWidth: 1.5)

                let inner = body.insetBy(dx: t, dy: t)
                ctx.fill(Path(inner), with: .color(wood.opacity(0.55)))

                // Cassetti nella parte bassa
                let drawerH = project.drawers > 0 ? min(inner.height * 0.5, CGFloat(project.drawers) * 18 * scale) : 0
                let drawerZone = CGRect(x: inner.minX, y: inner.maxY - drawerH, width: inner.width, height: drawerH)
                let upper = CGRect(x: inner.minX, y: inner.minY, width: inner.width, height: inner.height - drawerH)

                // Ripiani
                if project.shelves > 0 {
                    let step = upper.height / CGFloat(project.shelves + 1)
                    for i in 1...project.shelves {
                        let y = upper.minY + step * CGFloat(i)
                        ctx.fill(Path(CGRect(x: upper.minX, y: y - t / 2, width: upper.width, height: t)), with: .color(wood))
                    }
                }

                if showFronts {
                    // Ante
                    if project.doors > 0 {
                        let dw = upper.width / CGFloat(project.doors)
                        for i in 0..<project.doors {
                            let rect = CGRect(x: upper.minX + dw * CGFloat(i), y: upper.minY, width: dw, height: upper.height).insetBy(dx: 1, dy: 1)
                            ctx.fill(Path(rect), with: .color(wood))
                            ctx.stroke(Path(rect), with: .color(line), lineWidth: 1)
                            let hx = i % 2 == 0 ? rect.maxX - 8 : rect.minX + 6
                            ctx.fill(Path(roundedRect: CGRect(x: hx, y: rect.midY - 14, width: 3, height: 28), cornerRadius: 1.5), with: .color(.gray))
                        }
                    }
                    // Cassetti
                    if project.drawers > 0 {
                        let dh = drawerZone.height / CGFloat(project.drawers)
                        for i in 0..<project.drawers {
                            let rect = CGRect(x: drawerZone.minX, y: drawerZone.minY + dh * CGFloat(i), width: drawerZone.width, height: dh).insetBy(dx: 1, dy: 1)
                            ctx.fill(Path(rect), with: .color(wood))
                            ctx.stroke(Path(rect), with: .color(line), lineWidth: 1)
                            ctx.fill(Path(roundedRect: CGRect(x: rect.midX - 14, y: rect.midY - 1.5, width: 28, height: 3), cornerRadius: 1.5), with: .color(.gray))
                        }
                    }
                }

                // Quote
                let font = Font.caption2
                ctx.draw(Text("\(Int(project.width)) cm").font(font), at: CGPoint(x: body.midX, y: body.minY - 10))
                ctx.draw(Text("\(Int(project.height)) cm").font(font), at: CGPoint(x: body.maxX + 4, y: body.midY), anchor: .leading)
            }
            .background(Color(.secondarySystemBackground))

            Button {
                withAnimation { showFronts.toggle() }
            } label: {
                Image(systemName: showFronts ? "eye" : "eye.slash")
                    .padding(8)
                    .background(.ultraThinMaterial, in: Circle())
            }
            .padding(8)
            .accessibilityLabel(showFronts ? "Nascondi frontali" : "Mostra frontali")
        }
    }
}
