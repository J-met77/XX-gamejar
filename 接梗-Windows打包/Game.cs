using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("接梗")]
[assembly: AssemblyProduct("接梗")]
[assembly: AssemblyDescription("日常速通群 · 互动故事")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Program
{
    internal static readonly Assembly Exe = Assembly.GetExecutingAssembly();
    internal static bool Testing;
    internal static int Result = 1;

    [STAThread]
    private static int Main(string[] args)
    {
        Testing = args.Length == 1 && args[0] == "--self-test";
        AppDomain.CurrentDomain.AssemblyResolve += delegate(object sender, ResolveEventArgs e)
        {
            string name = new AssemblyName(e.Name).Name;
            if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms") return null;
            return Assembly.Load(ReadBytes(name + ".dll"));
        };
        try
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Run();
        }
        catch (Exception ex) { ReportError(ex); }
        return Result;
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    private static void Run()
    {
        using (var game = new GameForm()) Application.Run(game);
    }

    internal static void Log(string line)
    {
        if (Testing) File.AppendAllText("self-test.log", line + Environment.NewLine, Encoding.UTF8);
    }

    internal static void ReportError(Exception ex)
    {
        Result = 1;
        if (Testing) Log(ex.ToString());
        else MessageBox.Show("游戏启动失败。请确认已安装 Microsoft Edge WebView2 运行时。\n\n" +
            ex.Message, "接梗", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }

    internal static byte[] ReadBytes(string name)
    {
        using (Stream input = Exe.GetManifestResourceStream(name))
        using (MemoryStream copy = new MemoryStream())
        {
            if (input == null) throw new FileNotFoundException(name);
            input.CopyTo(copy);
            return copy.ToArray();
        }
    }

    // WebView2 的本机加载器需要真实的文件路径。资源和托管程序集直接从 EXE 读取。
    internal static string LoaderPath(string root)
    {
        const string file = "WebView2Loader.dll";
        byte[] bytes = ReadBytes(file);
        using (var sha = SHA256.Create())
        {
            string hash = BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-", "");
            string path = Path.Combine(root, "Runtime", hash);
            Directory.CreateDirectory(path);
            string target = Path.Combine(path, file);
            if (!File.Exists(target))
            {
                string temp = Path.Combine(path, Guid.NewGuid().ToString("N") + ".tmp");
                File.WriteAllBytes(temp, bytes);
                try { File.Move(temp, target); }
                catch (IOException) { if (!File.Exists(target)) throw; }
                finally { File.Delete(temp); }
            }
            using (Stream stream = File.OpenRead(target))
                if (BitConverter.ToString(sha.ComputeHash(stream)).Replace("-", "") != hash)
                    throw new InvalidDataException("WebView2 加载器校验失败。");
            return path;
        }
    }
}

internal sealed class GameForm : Form
{
    private const string Origin = "https://jiegeng.invalid/";
    private readonly WebView2 view = new WebView2();
    private readonly Timer timeout = new Timer { Interval = 45000 };
    private int phase;

    internal GameForm()
    {
        Text = "接梗";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(24, 43, 48);
        StartPosition = FormStartPosition.CenterScreen;
        Rectangle area = Screen.PrimaryScreen.WorkingArea;
        ClientSize = new Size(Math.Min(1366, area.Width - 50), Math.Min(820, area.Height - 80));
        MinimumSize = new Size(640, 480);
        view.DefaultBackgroundColor = BackColor;
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        if (Program.Testing)
        {
            ShowInTaskbar = false;
            Opacity = 0;
            timeout.Tick += delegate { Fail(new TimeoutException("WebView2 test timed out")); };
            timeout.Start();
        }
        Shown += StartGame;
        FormClosed += delegate { timeout.Dispose(); };
    }

    private async void StartGame(object sender, EventArgs e)
    {
        try
        {
            string root = Program.Testing ? Path.Combine(Environment.CurrentDirectory, "CheckData") :
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "JieGeng");
            CoreWebView2Environment.SetLoaderDllFolderPath(Program.LoaderPath(root));
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(root, "WebView"));
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var core = view.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsWebMessageEnabled = Program.Testing;
            core.Settings.AreHostObjectsAllowed = false;
            core.NewWindowRequested += (s, a) => a.Handled = true;
            core.NavigationStarting += (s, a) => a.Cancel = !a.Uri.StartsWith(Origin, StringComparison.Ordinal);
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += Serve;
            core.NavigationCompleted += Loaded;
            if (Program.Testing) core.WebMessageReceived += CheckResult;
            core.Navigate(Origin + "explore.html");
        }
        catch (Exception ex) { Fail(ex); }
    }

    private void Serve(object sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        var uri = new Uri(e.Request.Uri);
        string path = Uri.UnescapeDataString(uri.AbsolutePath.Substring(1));
        Stream stream = e.Request.Uri.StartsWith(Origin, StringComparison.Ordinal)
            ? Program.Exe.GetManifestResourceStream("game/" + path) : null;
        var env = view.CoreWebView2.Environment;
        if (stream == null)
        {
            e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "");
            return;
        }
        string type;
        switch (Path.GetExtension(path).ToLowerInvariant())
        {
            case ".html": type = "text/html; charset=utf-8"; break;
            case ".js": type = "text/javascript; charset=utf-8"; break;
            case ".css": type = "text/css; charset=utf-8"; break;
            case ".jpg": type = "image/jpeg"; break;
            case ".gif": type = "image/gif"; break;
            case ".webp": type = "image/webp"; break;
            default: type = "image/png"; break;
        }
        e.Response = env.CreateWebResourceResponse(stream, 200, "OK", "Content-Type: " + type +
            "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
    }

    private async void Loaded(object sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (!e.IsSuccess) { Fail(new Exception(e.WebErrorStatus.ToString())); return; }
        if (!Program.Testing) { Program.Result = 0; return; }
        try
        {
            string test = Encoding.UTF8.GetString(Program.ReadBytes("check.js"));
            await view.ExecuteScriptAsync("(" + test + ")(" + phase + ")");
        }
        catch (Exception ex) { Fail(ex); }
    }

    private void CheckResult(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        string report = e.TryGetWebMessageAsString();
        Program.Log(report);
        BeginInvoke((Action)delegate {
            if (!report.StartsWith("PASS ")) { Close(); return; }
            if (++phase < 3) view.Reload();
            else { Program.Result = 0; Close(); }
        });
    }

    private void Fail(Exception ex)
    {
        if (IsDisposed) return;
        Program.ReportError(ex);
        Close();
    }
}
