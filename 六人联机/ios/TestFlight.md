# 《接梗》iOS 版和 TestFlight

解压后保留 `ios/` 与 `web/` 的同级关系，用 Xcode 打开 `ios/JieGeng.xcodeproj`。项目没有第三方原生依赖。开发目标系统为 iOS 16 及以上，提交 Apple 时使用符合 App Store Connect 要求的 Xcode 和 iOS SDK。

## 安装版怎么玩

- **进入联机大厅**打开现有云端入口。应用初次没有邀请凭据时，可粘贴之前收到的完整链接。
- **粘贴好友邀请**可以直接贴入系统分享的链接，也可以贴有文字的好友邀请。带房间码的链接会自动填好房间码。
- **离线排练**使用随安装包提供的剧本和资源，无需联网。排练包含剧透，适合组织者熟悉流程。
- 房间里的 iOS 系统分享按钮会生成当前房间邀请。安卓 APK、iOS 安装版和手机浏览器使用完全相同的房间接口。开房设备是起始主机，网络受限时游戏数据通过既有加密通道中继。

## 生成签名构建

1. 在具备 App Store Connect 权限的 Apple Developer 团队中登记 App。初始 Bundle ID 为 `cn.jiegeng.sixtrial.ios`，需要用团队确认可注册的标识。若需改标识，在 Xcode 的 Signing & Capabilities 里同步更新。
2. 在 Mac 上用合规的 Xcode 打开项目，选择 `JieGeng` 方案。为 Target 选择自己的 Team，使用自动签名。先用一台 iPhone 验证本地排练，再用 iPhone 和安卓互相开房、扫码加入，并检查开房人切后台前的主机移交。
3. 选通用 iOS 真机目标，执行 Product → Archive。Organizer 中选择 Distribute App 并上传 App Store Connect。用于亲友测试的构建要允许外部测试。上传新构建前递增 Build 号。
4. 在 TestFlight 填写测试说明和联系邮箱。内测人员应在应用内收到或粘贴有效的游戏邀请。提交 Beta App Review 时，在审核备注提供可用的游戏邀请，以及无需六人即可进入离线排练的路径。
5. 建立 TestFlight 组，选中构建后按界面提交外部测试审核。审核通过后，可在组内启用 TestFlight 安装链接并设人数上限，或输入获准邀请的好友邮箱。TestFlight 安装链接和游戏房间邀请是两种链接，加入具体的房间时仍需完整房间邀请。

苹果文档：[上传构建](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/) · [外部测试和邀请](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) · [最新 SDK 要求](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a/)。

App 内有 WebRTC 加密以及现有 TweetNaCl 加密中继。请在 App Store Connect 按实际情况回答该构建的出口合规问题。工程未预填加密豁免结论。TestFlight 构建单次有效期最长 90 天，到期前需要上传新构建。苹果文档：[出口合规](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance) · [TestFlight 概览](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/)。

## 当前交付

发布包是可以交给 Mac 的 Xcode 源码归档。要生成签名构建、提交审核和取得 TestFlight 链接，需要具备 Apple Developer 团队访问和 Mac 构建环境。无需把 Apple 登录密码、证书或 API 私钥写进项目。
