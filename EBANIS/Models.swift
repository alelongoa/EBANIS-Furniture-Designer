import Foundation

enum FurnitureType: String, Codable, CaseIterable, Identifiable {
    case armadio = "Armadio"
    case libreria = "Libreria"
    case cassettiera = "Cassettiera"
    case mobileTV = "Mobile TV"
    case credenza = "Credenza"
    var id: String { rawValue }

    var icon: String {
        switch self {
        case .armadio: return "door.left.hand.closed"
        case .libreria: return "books.vertical"
        case .cassettiera: return "archivebox"
        case .mobileTV: return "tv"
        case .credenza: return "cabinet"
        }
    }
}

enum Material: String, Codable, CaseIterable, Identifiable {
    case rovere = "Rovere"
    case noce = "Noce"
    case ebano = "Ebano"
    case laccatoBianco = "Laccato bianco"
    case truciolare = "Truciolare"
    var id: String { rawValue }

    /// Prezzo indicativo al m² di pannello (€)
    var pricePerSquareMeter: Double {
        switch self {
        case .rovere: return 85
        case .noce: return 110
        case .ebano: return 220
        case .laccatoBianco: return 70
        case .truciolare: return 25
        }
    }

    /// Colore RGB per l'anteprima
    var rgb: (Double, Double, Double) {
        switch self {
        case .rovere: return (0.76, 0.60, 0.42)
        case .noce: return (0.45, 0.30, 0.18)
        case .ebano: return (0.16, 0.12, 0.10)
        case .laccatoBianco: return (0.95, 0.95, 0.93)
        case .truciolare: return (0.82, 0.74, 0.60)
        }
    }
}

struct FurnitureProject: Identifiable, Codable, Equatable {
    var id = UUID()
    var name: String = "Nuovo progetto"
    var type: FurnitureType = .armadio
    var material: Material = .rovere
    /// Dimensioni in cm
    var width: Double = 120
    var height: Double = 200
    var depth: Double = 60
    var shelves: Int = 3
    var doors: Int = 2
    var drawers: Int = 0
    var notes: String = ""
    var updatedAt = Date()

    /// Superficie totale dei pannelli in m² (fianchi, top/fondo, schiena, ripiani, ante, frontali cassetti)
    var panelArea: Double {
        let w = width / 100, h = height / 100, d = depth / 100
        let carcass = 2 * (h * d) + 2 * (w * d) + (w * h)
        let shelfArea = Double(shelves) * w * d
        let fronts = (doors > 0 || drawers > 0) ? w * h : 0
        let drawerBoxes = Double(drawers) * (2 * d + w) * 0.15
        return carcass + shelfArea + fronts + drawerBoxes
    }

    var hardwareCost: Double { Double(doors) * 18 + Double(drawers) * 25 }
    var materialCost: Double { panelArea * material.pricePerSquareMeter }
    var laborCost: Double { 80 + Double(shelves + doors + drawers) * 15 }
    var totalCost: Double { materialCost + hardwareCost + laborCost }
}
