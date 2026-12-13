import Foundation

enum GameEndpoint {
    static var host: String {
        guard let value = Bundle.main.object(forInfoDictionaryKey: "JieGengGameHost") as? String,
              !value.isEmpty else { preconditionFailure("JieGengGameHost is required") }
        return value.lowercased()
    }

    static var lobby: URL {
        var components = URLComponents()
        components.scheme = "https"
        components.host = host
        components.path = "/app"
        guard let url = components.url else { preconditionFailure("Invalid game host") }
        return url
    }

    static func allows(_ url: URL) -> Bool {
        guard let parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return false }
        return parts.scheme?.lowercased() == "https"
            && parts.host?.lowercased() == host
            && (parts.port == nil || parts.port == 443)
            && parts.user == nil && parts.password == nil
    }

    static func invitation(in text: String) -> URL? {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        let range = trimmed.range(of: #"https://[^\s]+"#, options: .regularExpression)
        let candidate = range.map { String(trimmed[$0]) } ?? trimmed
        guard let url = URL(string: candidate), allows(url),
              url.path.range(of: #"^/play/[a-f0-9]{48}$"#, options: .regularExpression) != nil,
              let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
              components.fragment == nil else { return nil }
        let items = components.queryItems ?? []
        if !items.isEmpty {
            guard items.count == 1, items[0].name == "room",
                  let code = items[0].value,
                  code.range(of: #"^[0-9]{6}$"#, options: .regularExpression) != nil else { return nil }
        }
        return url
    }
}
