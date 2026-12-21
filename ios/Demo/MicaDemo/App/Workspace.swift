import SwiftUI

struct WorkspaceProject: Identifiable, Codable {
    enum Status: String, Codable, CaseIterable { case active = "Active", review = "Review", done = "Done" }
    var id = UUID()
    var name = ""
    var team = "Design"
    var lead = "Alex Morgan"
    var due = Date.now
    var status = Status.active
    var milestones: [Milestone] = []
    var progress: Double { milestones.isEmpty ? 0 : Double(completed) / Double(milestones.count) }
    var completed: Int { milestones.filter(\.done).count }

    struct Milestone: Identifiable, Codable {
        var id = UUID()
        var name: String
        var done: Bool
    }
}

struct WorkspaceNote: Identifiable, Codable {
    var id = UUID()
    var projectID: UUID
    var title: String
    var text: String
    var author = "Alex"
    var pinned = false
}

@MainActor @Observable final class Workspace {
    private struct Snapshot: Codable {
        var projects: [WorkspaceProject]
        var notes: [WorkspaceNote]
    }
    private let defaults: UserDefaults
    private let key = "fieldwork.workspace.v1"
    private(set) var projects: [WorkspaceProject]
    private(set) var notes: [WorkspaceNote]

    init() {
        let defaults = ProcessInfo.processInfo.arguments.contains("-workspace-test")
            ? UserDefaults(suiteName: "MicaWorkspaceTests") ?? .standard : .standard
        self.defaults = defaults
        if let data = defaults.data(forKey: key), let saved = try? JSONDecoder().decode(Snapshot.self, from: data) {
            projects = saved.projects
            notes = saved.notes
        } else {
            let sample = Self.seed()
            projects = sample.projects
            notes = sample.notes
        }
    }

    func save(_ project: WorkspaceProject) {
        if let index = projects.firstIndex(where: { $0.id == project.id }) { projects[index] = project }
        else { projects.insert(project, at: 0) }
        persist()
    }

    func save(_ note: WorkspaceNote) {
        if let index = notes.firstIndex(where: { $0.id == note.id }) { notes[index] = note }
        else { notes.insert(note, at: 0) }
        persist()
    }

    private func persist() {
        if let data = try? JSONEncoder().encode(Snapshot(projects: projects, notes: notes)) {
            defaults.set(data, forKey: key)
        }
    }

    private static func seed() -> Snapshot {
        func project(_ name: String, _ team: String, _ lead: String, _ status: WorkspaceProject.Status, _ days: Int, done: Int, tasks: [String]) -> WorkspaceProject {
            let due = Calendar.current.date(byAdding: .day, value: days, to: .now) ?? .now
            return WorkspaceProject(name: name, team: team, lead: lead, due: due, status: status,
                                    milestones: tasks.enumerated().map { .init(name: $0.element, done: $0.offset < done) })
        }
        let brand = project("Brand refresh", "Design", "Alex Morgan", .active, 4, done: 2, tasks: ["Palette", "Typography", "Logo"])
        let onboarding = project("Customer onboarding", "Product", "Sam Rivera", .review, 9, done: 1, tasks: ["Interview customers", "Map first-run steps", "Review prototype"])
        let spring = project("Spring collection", "Marketing", "Jordan Lee", .active, 18, done: 2, tasks: ["Kickoff", "Product photography", "Review lookbook", "Launch campaign"])
        let report = project("Annual report", "Finance", "Alex Morgan", .active, 24, done: 1, tasks: ["Collect figures", "Review budget", "Send to leadership"])
        let audit = project("Website audit", "Engineering", "Jordan Lee", .done, -4, done: 2, tasks: ["Review accessibility", "Publish findings"])
        return Snapshot(projects: [brand, onboarding, spring, report, audit], notes: [
            .init(projectID: brand.id, title: "Keep the warmer palette", text: "The warmer palette tested well with the studio. Bring both accent options to Thursday’s review.", author: "Sam", pinned: true),
            .init(projectID: brand.id, title: "New typography direction", text: "Try a tighter headline scale on the landing page and keep body text unchanged."),
            .init(projectID: spring.id, title: "Kickoff agenda", text: "Confirm the shoot location and assign owners for the lookbook and launch email.", author: "Jordan"),
            .init(projectID: onboarding.id, title: "Interview questions", text: "Ask new customers what they expected to see after creating their first workspace.", author: "Sam"),
            .init(projectID: report.id, title: "Budget follow-ups", text: "Finance has the revised vendor totals. Check travel estimates before the next review.")
        ])
    }
}
