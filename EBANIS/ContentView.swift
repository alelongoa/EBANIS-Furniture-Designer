import SwiftUI

struct ContentView: View {
    @EnvironmentObject var store: ProjectStore
    @State private var path: [UUID] = []

    var body: some View {
        NavigationStack(path: $path) {
            Group {
                if store.projects.isEmpty {
                    ContentUnavailableView(
                        "Nessun progetto",
                        systemImage: "hammer",
                        description: Text("Tocca + per progettare il tuo primo mobile.")
                    )
                } else {
                    List {
                        ForEach(store.projects) { p in
                            NavigationLink(value: p.id) {
                                HStack(spacing: 12) {
                                    Image(systemName: p.type.icon)
                                        .font(.title2)
                                        .frame(width: 36)
                                        .foregroundStyle(.tint)
                                    VStack(alignment: .leading) {
                                        Text(p.name).font(.headline)
                                        Text("\(p.type.rawValue) · \(p.material.rawValue) · \(Int(p.width))×\(Int(p.height))×\(Int(p.depth)) cm")
                                            .font(.caption)
                                            .foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Text(p.totalCost, format: .currency(code: "EUR"))
                                        .font(.subheadline.monospacedDigit())
                                }
                            }
                        }
                        .onDelete(perform: store.delete)
                    }
                }
            }
            .navigationTitle("EBANIS")
            .navigationDestination(for: UUID.self) { id in
                if let p = store.projects.first(where: { $0.id == id }) {
                    DesignerView(project: p)
                }
            }
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        path.append(store.add().id)
                    } label: {
                        Image(systemName: "plus")
                    }
                }
            }
        }
    }
}
