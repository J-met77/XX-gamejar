import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        let navigation = UINavigationController(rootViewController: HomeViewController())
        navigation.navigationBar.tintColor = .label
        window.rootViewController = navigation
        window.makeKeyAndVisible()
        self.window = window
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        let navigation = window?.rootViewController as? UINavigationController
        UIApplication.shared.isIdleTimerDisabled = navigation?.topViewController is GameViewController
    }

    func sceneWillResignActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = false
    }
}

final class HomeViewController: UIViewController {
    private static let green = UIColor(red: 0.08, green: 0.24, blue: 0.21, alpha: 1)

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "接梗"
        view.backgroundColor = .systemBackground
        let scroll = UIScrollView()
        scroll.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(scroll)

        let logo = UIImageView(image: UIImage(named: "GameMark"))
        logo.contentMode = .scaleAspectFit
        logo.heightAnchor.constraint(equalToConstant: 104).isActive = true
        logo.isAccessibilityElement = false

        let heading = UILabel()
        heading.text = "接梗 · 六人联机"
        heading.font = .preferredFont(forTextStyle: .largeTitle)
        heading.textAlignment = .center
        heading.adjustsFontForContentSizeCategory = true
        heading.numberOfLines = 0
        heading.accessibilityTraits.insert(.header)

        let subtitle = UILabel()
        subtitle.text = "安卓和 iPhone 同房。创建房间的人用自己的手机主持对局。"
        subtitle.font = .preferredFont(forTextStyle: .body)
        subtitle.adjustsFontForContentSizeCategory = true
        subtitle.textAlignment = .center
        subtitle.textColor = .secondaryLabel
        subtitle.numberOfLines = 0

        let actions = UIStackView(arrangedSubviews: [
            button("进入联机大厅", primary: true) { [weak self] in self?.open(.online(GameEndpoint.lobby)) },
            button("粘贴好友邀请") { [weak self] in self?.showInvitation() },
            button("离线排练") { [weak self] in self?.open(.rehearsal) },
        ])
        actions.axis = .vertical
        actions.spacing = 12
        let stack = UIStackView(arrangedSubviews: [logo, heading, subtitle, actions])
        stack.translatesAutoresizingMaskIntoConstraints = false
        stack.axis = .vertical
        stack.spacing = 20
        stack.setCustomSpacing(32, after: subtitle)
        scroll.addSubview(stack)

        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            scroll.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            scroll.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            scroll.topAnchor.constraint(equalTo: safe.topAnchor),
            scroll.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            stack.topAnchor.constraint(equalTo: scroll.contentLayoutGuide.topAnchor, constant: 42),
            stack.bottomAnchor.constraint(equalTo: scroll.contentLayoutGuide.bottomAnchor, constant: -36),
            stack.centerXAnchor.constraint(equalTo: scroll.frameLayoutGuide.centerXAnchor),
            stack.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor, multiplier: 0.88),
        ])
    }

    private func button(_ label: String, primary: Bool = false, tapped: @escaping () -> Void) -> UIButton {
        var configuration: UIButton.Configuration = primary ? .filled() : .gray()
        configuration.title = label
        configuration.cornerStyle = .large
        configuration.contentInsets = NSDirectionalEdgeInsets(top: 13, leading: 16, bottom: 13, trailing: 16)
        if primary { configuration.baseBackgroundColor = Self.green }
        let control = UIButton(configuration: configuration, primaryAction: UIAction { _ in tapped() })
        control.heightAnchor.constraint(greaterThanOrEqualToConstant: 48).isActive = true
        return control
    }

    private func open(_ mode: GameViewController.Mode) {
        navigationController?.pushViewController(GameViewController(mode: mode), animated: true)
    }

    private func showInvitation() {
        let alert = UIAlertController(title: "加入好友房间", message: "粘贴完整邀请。带房间码的邀请会自动填好房间码。", preferredStyle: .alert)
        alert.addTextField { field in
            field.placeholder = "粘贴《接梗》邀请"
            field.keyboardType = .URL
            field.autocorrectionType = .no
            field.autocapitalizationType = .none
            field.spellCheckingType = .no
        }
        alert.addAction(UIAlertAction(title: "取消", style: .cancel))
        alert.addAction(UIAlertAction(title: "进入", style: .default) { [weak self, weak alert] _ in
            guard let self else { return }
            let input = alert?.textFields?.first?.text ?? ""
            guard let url = GameEndpoint.invitation(in: input) else {
                let message = UIAlertController(title: "无法识别邀请", message: "请从好友的消息里复制完整的《接梗》邀请。", preferredStyle: .alert)
                message.addAction(UIAlertAction(title: "确定", style: .default))
                self.present(message, animated: true)
                return
            }
            self.open(.online(url))
        })
        present(alert, animated: true)
    }
}
