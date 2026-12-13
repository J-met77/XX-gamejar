import UIKit
import WebKit

final class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    enum Mode {
        case online(URL)
        case rehearsal
    }

    private let mode: Mode
    private let webView: WKWebView
    private let spinner = UIActivityIndicatorView(style: .medium)
    private let notice = UILabel()
    private let retry = UIButton(type: .system)
    private var fileEntry: URL?
    private var startedRehearsal = false
    private lazy var share = UIBarButtonItem(
        barButtonSystemItem: .action, target: self, action: #selector(shareRoom)
    )

    init(mode: Mode) {
        self.mode = mode
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.applicationNameForUserAgent = "JieGengMobile/1.0"
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        self.webView = WKWebView(frame: .zero, configuration: configuration)
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { return nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        navigationItem.hidesBackButton = true
        navigationItem.leftBarButtonItem = UIBarButtonItem(
            title: "大厅", style: .plain, target: self, action: #selector(exitToHome)
        )

        switch mode {
        case .online:
            title = "《接梗》联机"
            share.accessibilityLabel = "分享当前房间邀请"
            navigationItem.rightBarButtonItem = share
        case .rehearsal:
            title = "《接梗》离线排练"
        }

        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.translatesAutoresizingMaskIntoConstraints = false
        spinner.translatesAutoresizingMaskIntoConstraints = false
        spinner.hidesWhenStopped = true
        notice.numberOfLines = 0
        notice.textAlignment = .center
        notice.font = .preferredFont(forTextStyle: .body)
        notice.adjustsFontForContentSizeCategory = true
        retry.setTitle("重试", for: .normal)
        retry.addTarget(self, action: #selector(loadGame), for: .touchUpInside)
        retry.heightAnchor.constraint(greaterThanOrEqualToConstant: 44).isActive = true

        let errorBox = UIStackView(arrangedSubviews: [notice, retry])
        errorBox.translatesAutoresizingMaskIntoConstraints = false
        errorBox.axis = .vertical
        errorBox.spacing = 12
        view.addSubview(webView)
        view.addSubview(spinner)
        view.addSubview(errorBox)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: safe.topAnchor),
            webView.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            spinner.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            spinner.centerYAnchor.constraint(equalTo: safe.centerYAnchor),
            errorBox.centerYAnchor.constraint(equalTo: safe.centerYAnchor),
            errorBox.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 28),
            errorBox.trailingAnchor.constraint(equalTo: safe.trailingAnchor, constant: -28),
        ])
        loadGame()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        navigationController?.interactivePopGestureRecognizer?.isEnabled = false
        if UIApplication.shared.applicationState == .active {
            UIApplication.shared.isIdleTimerDisabled = true
        }
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        navigationController?.interactivePopGestureRecognizer?.isEnabled = true
        UIApplication.shared.isIdleTimerDisabled = false
    }

    @objc private func loadGame() {
        notice.isHidden = true
        retry.isHidden = true
        webView.isHidden = false
        spinner.startAnimating()
        switch mode {
        case .online(let url):
            webView.load(URLRequest(url: url))
        case .rehearsal:
            guard let entry = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") else {
                showError("本地排练资源未随应用安装。")
                return
            }
            startedRehearsal = false
            fileEntry = entry
            webView.loadFileURL(entry, allowingReadAccessTo: entry.deletingLastPathComponent())
        }
    }

    private func showError(_ message: String) {
        spinner.stopAnimating()
        webView.isHidden = true
        notice.text = message
        notice.isHidden = false
        retry.isHidden = false
    }

    @objc private func exitToHome() {
        let alert = UIAlertController(title: "返回大厅？",
            message: "如果你正在主持，请先从房间菜单移交主机。离开页面会退出当前视角。",
            preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "继续游戏", style: .cancel))
        alert.addAction(UIAlertAction(title: "返回大厅", style: .destructive) { [weak self] _ in
            self?.navigationController?.popViewController(animated: true)
        })
        present(alert, animated: true)
    }

    @objc private func shareRoom() {
        guard let current = webView.url, GameEndpoint.allows(current) else { return }
        let javascript = """
        (() => {
            if (typeof room === 'undefined' || !room || !seat || !room.sharePath) return null;
            return location.origin + room.sharePath + '?room=' + seat.code;
        })()
        """
        webView.evaluateJavaScript(javascript) { [weak self] value, _ in
            guard let self, let current = self.webView.url, GameEndpoint.allows(current) else { return }
            guard let text = value as? String, let invitation = GameEndpoint.invitation(in: text) else {
                self.showNotice("请先创建房间或加入好友房间，再分享邀请。")
                return
            }
            let shareSheet = UIActivityViewController(activityItems: [invitation], applicationActivities: nil)
            shareSheet.popoverPresentationController?.barButtonItem = self.share
            self.present(shareSheet, animated: true)
        }
    }

    private func showNotice(_ message: String, completion: (() -> Void)? = nil) {
        guard viewIfLoaded?.window != nil, presentedViewController == nil else {
            completion?()
            return
        }
        let alert = UIAlertController(title: "接梗", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "确定", style: .default) { _ in completion?() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, navigationAction.targetFrame?.isMainFrame == true else {
            decisionHandler(.cancel)
            return
        }
        switch mode {
        case .online:
            decisionHandler(GameEndpoint.allows(url) ? .allow : .cancel)
        case .rehearsal:
            if url.scheme == "jiegeng", url.host == "menu" {
                decisionHandler(.cancel)
                exitToHome()
            } else {
                let local = url.isFileURL && fileEntry?.standardizedFileURL.path == url.standardizedFileURL.path
                decisionHandler(local ? .allow : .cancel)
            }
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        spinner.stopAnimating()
        if case .rehearsal = mode, !startedRehearsal {
            startedRehearsal = true
            webView.evaluateJavaScript("document.querySelector('[data-op=solo]')?.click()")
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        handleNavigationError(error)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        handleNavigationError(error)
    }

    private func handleNavigationError(_ error: Error) {
        let failure = error as NSError
        if failure.domain == NSURLErrorDomain && failure.code == NSURLErrorCancelled { return }
        showError("游戏页面加载失败，请检查网络后重试。")
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        showError("游戏页面已被系统回收。重新进入后，应用会尝试恢复当前座位。")
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        showNotice(message, completion: completionHandler)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard viewIfLoaded?.window != nil, presentedViewController == nil else {
            completionHandler(false)
            return
        }
        let alert = UIAlertController(title: "接梗", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "取消", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "确定", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}
