import SwiftUI

struct DesignerView: View {
    @EnvironmentObject var store: ProjectStore
    @State var project: FurnitureProject

    var body: some View {
        Form {
            Section {
                FurniturePreview(project: project)
                    .frame(height: 260)
                    .listRowInsets(EdgeInsets())
            }

            Section("Generale") {
                TextField("Nome", text: $project.name)
                Picker("Tipo", selection: $project.type) {
                    ForEach(FurnitureType.allCases) { Label($0.rawValue, systemImage: $0.icon).tag($0) }
                }
                Picker("Materiale", selection: $project.material) {
                    ForEach(Material.allCases) { Text($0.rawValue).tag($0) }
                }
            }

            Section("Dimensioni (cm)") {
                dimension("Larghezza", $project.width, 30...300)
                dimension("Altezza", $project.height, 30...280)
                dimension("Profondità", $project.depth, 20...90)
            }

            Section("Componenti") {
                Stepper("Ripiani: \(project.shelves)", value: $project.shelves, in: 0...12)
                Stepper("Ante: \(project.doors)", value: $project.doors, in: 0...6)
                Stepper("Cassetti: \(project.drawers)", value: $project.drawers, in: 0...8)
            }

            Section("Preventivo indicativo") {
                row("Pannelli", String(format: "%.2f m²", project.panelArea))
                row("Materiale", project.materialCost)
                row("Ferramenta", project.hardwareCost)
                row("Lavorazione", project.laborCost)
                row("Totale", project.totalCost).bold()
            }

            Section("Note") {
                TextField("Annotazioni", text: $project.notes, axis: .vertical)
                    .lineLimit(3...8)
            }
        }
        .navigationTitle(project.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ShareLink(item: summary) { Image(systemName: "square.and.arrow.up") }
        }
        .onChange(of: project) { _, new in store.update(new) }
    }

    private func dimension(_ label: String, _ value: Binding<Double>, _ range: ClosedRange<Double>) -> some View {
        VStack(alignment: .leading) {
            HStack {
                Text(label)
                Spacer()
                Text("\(Int(value.wrappedValue)) cm").monospacedDigit().foregroundStyle(.secondary)
            }
            Slider(value: value, in: range, step: 1)
        }
    }

    private func row(_ label: String, _ value: Double) -> some View {
        row(label, value.formatted(.currency(code: "EUR")))
    }

    private func row(_ label: String, _ value: String) -> some View {
        HStack { Text(label); Spacer(); Text(value).monospacedDigit() }
    }

    private var summary: String {
        """
        EBANIS – \(project.name)
        \(project.type.rawValue) in \(project.material.rawValue)
        Dimensioni: \(Int(project.width))×\(Int(project.height))×\(Int(project.depth)) cm
        Ripiani: \(project.shelves) · Ante: \(project.doors) · Cassetti: \(project.drawers)
        Totale indicativo: \(project.totalCost.formatted(.currency(code: "EUR")))
        \(project.notes)
        """
    }
}
