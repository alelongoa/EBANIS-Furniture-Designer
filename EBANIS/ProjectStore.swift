import Foundation

@MainActor
final class ProjectStore: ObservableObject {
    @Published var projects: [FurnitureProject] = [] {
        didSet { save() }
    }

    private let url = FileManager.default
        .urls(for: .documentDirectory, in: .userDomainMask)[0]
        .appendingPathComponent("projects.json")

    init() {
        if let data = try? Data(contentsOf: url),
           let decoded = try? JSONDecoder().decode([FurnitureProject].self, from: data) {
            projects = decoded
        }
    }

    func add() -> FurnitureProject {
        var p = FurnitureProject()
        p.name = "Progetto \(projects.count + 1)"
        projects.insert(p, at: 0)
        return p
    }

    func update(_ project: FurnitureProject) {
        guard let i = projects.firstIndex(where: { $0.id == project.id }) else { return }
        var p = project
        p.updatedAt = Date()
        projects[i] = p
    }

    func delete(at offsets: IndexSet) {
        projects.remove(atOffsets: offsets)
    }

    private func save() {
        if let data = try? JSONEncoder().encode(projects) {
            try? data.write(to: url, options: .atomic)
        }
    }
}
