"""Serve only the packaged game on this computer or a private local network."""

import argparse
import ipaddress
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket


WEB = Path(__file__).resolve().with_name("web")
LAN_RANGES = tuple(map(ipaddress.ip_network, ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"]))


def is_lan(ip):
    return any(ipaddress.ip_address(ip) in network for network in LAN_RANGES)


class GameServer(ThreadingHTTPServer):
    def verify_request(self, request, address):
        return address[0] == "127.0.0.1" or is_lan(address[0])


class GameHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def list_directory(self, path):
        self.send_error(404)
        return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--lan", action="store_true")
    options = parser.parse_args()
    if not (WEB / "index.html").is_file():
        parser.error("请先完整解压成品，确保 web 文件夹与启动脚本放在一起。")
    host = "0.0.0.0" if options.lan else "127.0.0.1"
    with GameServer((host, options.port), GameHandler) as server:
        port = server.server_port
        print(f"电脑试玩  http://127.0.0.1:{port}/", flush=True)
        if options.lan:
            addresses = {item[4][0] for item in socket.getaddrinfo(
                socket.gethostname(), None, socket.AF_INET, socket.SOCK_STREAM
            )}
            for ip in sorted(filter(is_lan, addresses)):
                print(f"同一 Wi-Fi 的手机  http://{ip}:{port}/", flush=True)
            if not any(map(is_lan, addresses)):
                print("未找到局域网 IPv4 地址，请检查电脑的 Wi-Fi 或网线连接。", flush=True)
        print("保持这个窗口打开，关闭窗口即可停止试玩服务。", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
